-- INVENTARIO: a hora da contagem e a do servidor, e a contagem sem lote tambem e protegida.
--
-- Aceitar uma contagem anterior a uma conferencia do lote descontaria a mesma falta duas vezes, e a 20270105220000 ja
-- pede para contar de novo. Dois casos escapavam:
--   * a hora da contagem vinha do aparelho. Relogio atrasado: a contagem nova parecia velha, e a pessoa ficava presa
--     em "conte de novo". Agora quem marca a hora e o banco, quando a quantidade e gravada;
--   * contagem gravada sem dizer o lote pulava a pergunta. Agora, se o endereco so tem um lote do produto, e ele.
--
-- Contagem ja gravada nao muda. Nenhum saldo muda aqui. Idempotente.
-- Volta: estado-anterior-estoki/volta-hora-do-servidor.sql (coordenacao).
set local lock_timeout = '5s';

create or replace function public.hora_da_contagem()
returns trigger
language plpgsql
set search_path = ''
as $fn$
begin
  if new.quantidade_contada is not null
     and (tg_op = 'INSERT' or (new.quantidade_contada, new.data_contagem) is distinct from (old.quantidade_contada, old.data_contagem)) then
    new.data_contagem := now();
  end if;
  if new.quantidade_recontada is not null
     and (tg_op = 'INSERT' or (new.quantidade_recontada, new.data_recontagem) is distinct from (old.quantidade_recontada, old.data_recontagem)) then
    new.data_recontagem := now();
  end if;
  return new;
end;
$fn$;
comment on function public.hora_da_contagem() is 'A hora da contagem e a do servidor, nao a do aparelho.';
revoke all on function public.hora_da_contagem() from public, anon, authenticated;

drop trigger if exists hora_da_contagem on public.inventario_contagens;
create trigger hora_da_contagem
  before insert or update on public.inventario_contagens
  for each row execute function public.hora_da_contagem();

-- Corpo da 20270105220000 com o lote do endereco e a folga de 10 segundos.
create or replace function public.aceitar_contagem_ciclica(p_contagem_id uuid, p_justificativa text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_uid       uuid := auth.uid();
  v_tenant    uuid := public.effective_tenant_id();
  v_c         public.inventario_contagens%rowtype;
  v_final     integer;
  v_diferenca integer;
  v_anterior  integer;
  v_quando    timestamptz;
  v_ajuste    uuid;
begin
  -- SECURITY DEFINER nao passa por RLS: papel e unidade sao conferidos aqui.
  if v_uid is null or v_tenant is null
     or not (public.has_role(v_uid, 'admin') or public.has_role(v_uid, 'supervisor')) then
    raise exception 'aceitar contagem exige admin ou supervisor' using errcode = '42501';
  end if;
  if p_justificativa is null or length(btrim(p_justificativa)) < 5 then
    raise exception 'justificativa obrigatoria (minimo 5 caracteres)' using errcode = '22023';
  end if;

  select * into v_c from public.inventario_contagens where id = p_contagem_id for update;
  if not found or v_c.tenant_id is distinct from v_tenant then
    raise exception 'contagem nao encontrada' using errcode = 'P0002';
  end if;
  if v_c.status <> 'divergencia' then
    raise exception 'so contagem em divergencia pode ser aceita' using errcode = '22023';
  end if;
  if coalesce(v_c.ajuste_realizado, false) then
    raise exception 'contagem ja ajustada' using errcode = '22023';
  end if;
  if v_c.produto_id is null then
    raise exception 'O sistema não tem produto neste endereço. Dê entrada do que foi achado e conte de novo'
      using errcode = '22023';
  end if;
  v_final := coalesce(v_c.quantidade_recontada, v_c.quantidade_contada);
  if v_final is null or v_final < 0 then
    raise exception 'contagem sem quantidade valida' using errcode = '22023';
  end if;
  v_diferenca := v_final - v_c.quantidade_sistema;
  -- Contagem gravada sem o lote: se o endereco so tem um deste produto, e ele.
  if v_c.lote_id is null then
    select (array_agg(distinct e.lote_id))[1] into v_c.lote_id
      from public.estoque_posicao e
     where e.posicao_id = v_c.posicao_id and e.produto_id = v_c.produto_id and e.quantidade > 0
    having count(distinct e.lote_id) = 1 and count(*) = 1;
  end if;
  -- Lote conferido, ou reconferido, depois desta contagem: a diferenca pode ja estar no saldo. As duas horas sao do
  -- servidor. Os 10 segundos cobrem a contagem que leu o saldo no meio da conferencia.
  -- A trava do lote vem antes da pergunta, para nao ler no meio de uma conferencia.
  perform 1 from public.lotes l where l.id = v_c.lote_id for update;
  v_quando := least(case when v_c.quantidade_recontada is null then v_c.data_contagem
                         else coalesce(v_c.data_recontagem, v_c.data_contagem) end, v_c.updated_at)
              - interval '10 seconds';
  if v_diferenca <> 0 and v_c.lote_id is not null and (
       exists (select 1 from public.lotes l
                where l.id = v_c.lote_id and l.data_conferencia > v_quando)
       or exists (select 1 from public.rastreamento_historico h
                   where h.lote_id = v_c.lote_id and h.detalhes ? 'reconferencia'
                     and h.created_at > v_quando)) then
    raise exception 'O lote foi conferido depois desta contagem. Conte de novo' using errcode = '22023';
  end if;

  select coalesce(sum(e.quantidade), 0)::integer into v_anterior
    from public.estoque_posicao e
   where e.posicao_id = v_c.posicao_id and e.produto_id = v_c.produto_id
     and (v_c.lote_id is null or e.lote_id = v_c.lote_id);

  if v_diferenca <> 0 then
    if v_anterior + v_diferenca < 0 then
      raise exception 'O endereço tem % peças agora e a diferença é de %. Conte de novo', v_anterior, v_diferenca
        using errcode = '23514';
    end if;
    -- Aprovar o ajuste e o que muda o saldo do endereco e o do lote.
    insert into public.ajustes_estoque
      (produto_id, posicao_id, lote_id, quantidade_anterior, quantidade_nova, motivo, observacoes,
       status, operador_id, tenant_id)
    values
      (v_c.produto_id, v_c.posicao_id, v_c.lote_id, v_anterior, v_anterior + v_diferenca,
       'inventario', btrim(p_justificativa), 'pendente', v_uid, v_tenant)
    returning id into v_ajuste;
    update public.ajustes_estoque
       set status = 'aprovado', aprovado_por = v_uid, data_aprovacao = now()
     where id = v_ajuste;
  end if;

  update public.inventario_contagens
     set ajuste_realizado = true,
         justificativa_ajuste = btrim(p_justificativa),
         ajustado_por = v_uid,
         data_ajuste = now()
   where id = p_contagem_id;

  return jsonb_build_object(
    'contagem_id', p_contagem_id,
    'ajuste_id', v_ajuste,
    'quantidade_anterior', v_anterior,
    'quantidade_nova', v_anterior + v_diferenca
  );
end;
$fn$;
revoke all on function public.aceitar_contagem_ciclica(uuid, text) from public, anon;
grant execute on function public.aceitar_contagem_ciclica(uuid, text) to authenticated, service_role;
