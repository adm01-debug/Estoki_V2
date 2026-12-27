-- INVENTARIO: iniciar o ciclo cria as contagens.
--
-- Iniciar so mudava a situacao. A tela do ciclo lista o que ha para contar, e nao havia nada: em 27/12/2026
-- um dos dois ciclos em andamento tinha zero contagens, e nenhuma tela as criava.
--
-- `iniciar_ciclo_inventario` muda a situacao e cria as contagens na mesma transacao: ou as duas, ou nenhuma.
--   * uma linha por endereco, produto e lote com saldo, com a quantidade que o sistema tem agora;
--   * endereco vazio tambem entra, com zero, para aparecer o que foi guardado no lugar errado. Nao entra na
--     curva nem na amostragem;
--   * zona e porta-palete do ciclo valem para todos os tipos. Curva A, B ou C: so os produtos dela.
--     Amostragem: sorteia 10% dos enderecos com saldo, no minimo 10;
--   * endereco bloqueado fica fora: ninguem pode conta-lo;
--   * nada a contar: recusa e o ciclo continua agendado.
-- Segundo clique, ou duas pessoas ao mesmo tempo: a linha do ciclo fica travada, e quem chega depois recebe
-- as mesmas contagens, sem criar outras. Ciclo ja aberto e sem contagem: a mesma funcao gera.
--
-- Roda como quem chama: a regra de acesso das tabelas vale (supervisor ou administrador, da unidade).
--
-- `aceitar_contagem_ciclica`: aceitar a diferenca gravava o ajuste como aprovado e nao mudava o saldo do
-- endereco. Passa a mudar o saldo do endereco e o do lote contado, pela diferenca encontrada na contagem: o que
-- entrou ou saiu depois de contar continua valendo. Endereco com dois lotes do produto deixa de ser recusado,
-- porque a contagem ja diz qual e. Em 27/12/2026 nenhuma contagem tinha sido aceita: nada a corrigir.
--
-- Nenhum ciclo, contagem ou saldo muda aqui. Idempotente. Volta: estado-anterior-estoki/volta-inventario.sql (coordenacao).
set local lock_timeout = '5s';

create or replace function public.iniciar_ciclo_inventario(p_ciclo_id uuid)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $fn$
declare
  v_ciclo    public.inventario_ciclos%rowtype;
  v_curva    text;
  -- 'PP-01', 'PP 1' e 'PP1' sao o mesmo porta-palete.
  c_nome     constant text := '[^A-Z0-9]';
  c_zeros    constant text := '(^|[^0-9])0+([0-9])';
  v_pp       text;
  v_geradas  integer := 0;
  v_total    integer;
  v_contadas integer;
begin
  select * into v_ciclo from public.inventario_ciclos c where c.id = p_ciclo_id for update;
  if not found then
    raise exception 'Ciclo não encontrado, ou a sua conta não pode iniciá-lo' using errcode = '42501';
  end if;
  if v_ciclo.status not in ('agendado', 'em_andamento') then
    raise exception 'Ciclo % não pode ser iniciado', v_ciclo.status using errcode = '22023';
  end if;

  select count(*) into v_total from public.inventario_contagens x where x.ciclo_id = v_ciclo.id;
  if v_ciclo.status = 'em_andamento' and v_total > 0 then
    return jsonb_build_object('contagens', v_total, 'geradas', 0);
  end if;

  v_curva := case v_ciclo.tipo when 'curva_a' then 'A' when 'curva_b' then 'B' when 'curva_c' then 'C' end;
  v_pp := nullif(regexp_replace(regexp_replace(upper(coalesce(v_ciclo.porta_palete_alvo, '')), c_nome, '', 'g'),
                                c_zeros, '\1\2', 'g'), '');

  with enderecos as (
    select p.id
      from public.posicoes_estoque p
     where p.tenant_id = v_ciclo.tenant_id
       and p.status <> 'bloqueado'
       and (nullif(btrim(v_ciclo.zona_alvo), '') is null or upper(btrim(p.zona)) = upper(btrim(v_ciclo.zona_alvo)))
       and (v_pp is null
            or regexp_replace(regexp_replace(upper(coalesce(p.porta_palete, '')), c_nome, '', 'g'),
                              c_zeros, '\1\2', 'g') = v_pp)
  ), saldos as (
    select e.posicao_id, e.produto_id, e.lote_id, sum(e.quantidade)::integer as quantidade
      from public.estoque_posicao e
      join enderecos a on a.id = e.posicao_id
      join public.produtos p on p.id = e.produto_id
     where e.quantidade > 0
       and (v_curva is null or p.curva_abc::text = v_curva)
     group by e.posicao_id, e.produto_id, e.lote_id
  ), sorteio as (
    select posicao_id
      from (select distinct posicao_id from saldos) s
     order by random()
     limit (select greatest(10, ceil(count(distinct posicao_id) * 0.10)::integer) from saldos)
  ), linhas as (
    select s.posicao_id, s.produto_id, s.lote_id, s.quantidade
      from saldos s
     where v_ciclo.tipo <> 'amostragem' or s.posicao_id in (select posicao_id from sorteio)
    union all
    select a.id, null, null, 0
      from enderecos a
     where v_curva is null and v_ciclo.tipo <> 'amostragem'
       and not exists (select 1 from saldos s where s.posicao_id = a.id)
  )
  insert into public.inventario_contagens
    (ciclo_id, posicao_id, produto_id, lote_id, quantidade_sistema, status, tenant_id)
  select v_ciclo.id, l.posicao_id, l.produto_id, l.lote_id, l.quantidade, 'pendente', v_ciclo.tenant_id
    from linhas l
   where not exists (
     select 1 from public.inventario_contagens x
      where x.ciclo_id = v_ciclo.id and x.posicao_id = l.posicao_id
        and x.produto_id is not distinct from l.produto_id
        and x.lote_id is not distinct from l.lote_id);
  get diagnostics v_geradas = row_count;

  select count(*), count(*) filter (where x.status <> 'pendente')
    into v_total, v_contadas
    from public.inventario_contagens x where x.ciclo_id = v_ciclo.id;
  if v_total = 0 then
    raise exception 'Nada para contar neste ciclo: confira a zona (%) e o porta-palete (%)',
      coalesce(nullif(v_ciclo.zona_alvo, ''), 'todas'), coalesce(nullif(v_ciclo.porta_palete_alvo, ''), 'todos')
      using errcode = 'P0002';
  end if;

  update public.inventario_ciclos
     set status = 'em_andamento',
         data_inicio = coalesce(data_inicio, now()),
         total_posicoes = v_total,
         posicoes_contadas = v_contadas,
         divergencias_encontradas = case when v_contadas = 0 then 0 else divergencias_encontradas end,
         acuracidade = case when v_contadas = 0 then null else acuracidade end
   where id = v_ciclo.id;

  return jsonb_build_object('contagens', v_total, 'geradas', v_geradas);
end;
$fn$;

comment on function public.iniciar_ciclo_inventario(uuid) is
  'Inicia o ciclo e cria as contagens dos enderecos e produtos do escopo, uma vez so. Em ciclo aberto sem contagem, gera as que faltam.';
revoke all on function public.iniciar_ciclo_inventario(uuid) from public, anon;
grant execute on function public.iniciar_ciclo_inventario(uuid) to authenticated;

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
  v_linha     uuid;
  v_lote      uuid;
  v_linhas    integer;
  v_anterior  integer;
  v_saldo_lote integer;
  v_nome_lote text;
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

  -- O saldo contado: endereco, produto e lote. Contagem antiga sem lote vale para a unica linha do produto ali.
  perform 1 from public.estoque_posicao e
    where e.posicao_id = v_c.posicao_id and e.produto_id = v_c.produto_id for update;
  select e.id, e.lote_id, e.quantidade into v_linha, v_lote, v_anterior
    from public.estoque_posicao e
   where e.posicao_id = v_c.posicao_id and e.produto_id = v_c.produto_id
     and e.lote_id is not distinct from v_c.lote_id;
  if v_linha is null and v_c.lote_id is null then
    select count(*) into v_linhas from public.estoque_posicao e
     where e.posicao_id = v_c.posicao_id and e.produto_id = v_c.produto_id;
    if v_linhas > 1 then
      raise exception 'O endereço tem mais de um lote deste produto e a contagem não diz qual. Conte por lote'
        using errcode = '22023';
    end if;
    select e.id, e.lote_id, e.quantidade into v_linha, v_lote, v_anterior
      from public.estoque_posicao e
     where e.posicao_id = v_c.posicao_id and e.produto_id = v_c.produto_id;
  end if;
  v_lote := coalesce(v_lote, v_c.lote_id);
  v_anterior := coalesce(v_anterior, 0);

  if v_diferenca <> 0 then
    if v_anterior + v_diferenca < 0 then
      raise exception 'O endereço tem % peças agora e a diferença é de %. Conte de novo', v_anterior, v_diferenca
        using errcode = '23514';
    end if;
    if v_lote is not null then
      select l.quantidade_atual, l.numero_lote into v_saldo_lote, v_nome_lote
        from public.lotes l where l.id = v_lote for update;
      if v_saldo_lote + v_diferenca < 0 then
        raise exception 'O lote % tem % peças no cadastro, menos do que o endereço dele. Acerte o lote antes',
          v_nome_lote, v_saldo_lote using errcode = '23514';
      end if;
    end if;

    if v_linha is null then
      insert into public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, tenant_id)
      values (v_c.posicao_id, v_c.produto_id, v_c.lote_id, v_diferenca, v_tenant);
    else
      update public.estoque_posicao set quantidade = v_anterior + v_diferenca, updated_at = now() where id = v_linha;
    end if;

    -- Aprovar muda o saldo do lote, pelo gatilho que ja existe em `ajustes_estoque`.
    insert into public.ajustes_estoque
      (produto_id, posicao_id, lote_id, quantidade_anterior, quantidade_nova, motivo, observacoes,
       status, operador_id, tenant_id)
    values
      (v_c.produto_id, v_c.posicao_id, v_lote, v_anterior, v_anterior + v_diferenca,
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
