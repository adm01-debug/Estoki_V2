-- AJUSTES DE ESTOQUE: aprovar muda o saldo do endereco.
--
-- Aprovar mudava so o total do lote, e so quando o pedido apontava um lote. O saldo do endereco, que e o que a
-- busca, a separacao e o mapa leem, ficava como estava, e a tela dizia "aprovado".
--
-- Agora aprovar aplica a diferenca pedida no endereco e no lote, juntos ou nada:
--   * pedido por endereco: muda a linha dele, e o lote dela;
--   * pedido por lote: muda o lote e o endereco onde ele esta. Em mais de um endereco, recusa e pede o endereco;
--   * vale a diferenca, nao a quantidade final: o que entrou ou saiu depois do pedido continua valendo;
--   * saldo que ficaria negativo e pedido sem lote nem endereco sao recusados, e o pedido continua pendente.
-- Uma vez so: aplica na passagem de pendente para aprovado. Recusar nao muda nada. Fica em
-- `rastreamento_historico` e em `audit_log`. Pedido novo so nasce pendente: aprovado de nascenca nao aplicava nada.
-- Decidido, o pedido nao muda de quantidade: o estorno devolveria outro numero.
--
-- Lote ja ajustado nao e reconferido com outra quantidade: a mesma falta seria descontada duas vezes (100 com ajuste
-- de menos 6 da 94; reconferir com 94 daria 88). Corrige-se com outro ajuste. A reconferencia que muda a quantidade
-- passa a ficar no historico do lote.
--
-- Nenhum ajuste antigo e aplicado. Os 2 aprovados em 12/08/2026 nao apontam lote nem endereco e ficam como estao.
-- Idempotente. Volta: estado-anterior-estoki/volta-ajustes.sql (coordenacao).
set local lock_timeout = '5s';

create or replace function public.aplicar_ajuste_estoque()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_dif    integer;
  v_linha  uuid;
  v_lote   uuid := new.lote_id;
  v_saldo  integer;
  v_n      integer;
  v_total  integer;
  v_nome   text;
begin
  -- Decidido, o pedido nao muda: o estorno devolveria outra quantidade.
  if (old.status <> 'pendente' or new.status <> 'pendente')
     and (new.produto_id, new.lote_id, new.posicao_id, new.quantidade_anterior, new.quantidade_nova)
         is distinct from (old.produto_id, old.lote_id, old.posicao_id, old.quantidade_anterior, old.quantidade_nova) then
    raise exception 'O pedido de ajuste não muda depois de decidido, nem na aprovação. Recuse e peça outro'
      using errcode = '22023';
  end if;
  if old.status = 'pendente' and new.status = 'aprovado' then
    v_dif := new.diferenca;
  elsif old.status = 'aprovado' and new.status in ('pendente', 'rejeitado') then
    v_dif := -new.diferenca;
  else
    return new;
  end if;

  if new.lote_id is null and new.posicao_id is null then
    -- Aprovado antigo sem lote nem endereco nunca mudou saldo: nao ha o que estornar.
    if old.status = 'aprovado' then
      return new;
    end if;
    raise exception 'Este ajuste não diz o lote nem o endereço. Recuse e peça de novo' using errcode = '22023';
  end if;

  -- O lote antes do endereco, como na conferencia e na movimentacao.
  if v_lote is not null then
    perform 1 from public.lotes l where l.id = v_lote for update;
  end if;
  perform 1 from public.estoque_posicao e
    where e.produto_id = new.produto_id and e.tenant_id = new.tenant_id
      and (new.posicao_id is null or e.posicao_id = new.posicao_id)
      and (v_lote is null or e.lote_id = v_lote)
      for update;
  -- Endereco com zero so conta se for o unico.
  select count(*) filter (where e.quantidade > 0), count(*) into v_n, v_total
    from public.estoque_posicao e
   where e.produto_id = new.produto_id and e.tenant_id = new.tenant_id
     and (new.posicao_id is null or e.posicao_id = new.posicao_id)
     and (v_lote is null or e.lote_id = v_lote);
  if v_n > 1 or (v_n = 0 and v_total > 1) then
    if new.posicao_id is null then
      raise exception 'O lote está em % endereços. Peça o ajuste pelo endereço', greatest(v_n, v_total)
        using errcode = '22023';
    end if;
    raise exception 'O endereço tem mais de um lote deste produto. Peça o ajuste pelo lote' using errcode = '22023';
  end if;
  select e.id, coalesce(v_lote, e.lote_id), e.quantidade into v_linha, v_lote, v_saldo
    from public.estoque_posicao e
   where e.produto_id = new.produto_id and e.tenant_id = new.tenant_id
     and (new.posicao_id is null or e.posicao_id = new.posicao_id)
     and (v_lote is null or e.lote_id = v_lote)
   order by e.quantidade desc
   limit 1;
  v_lote  := coalesce(v_lote, new.lote_id);
  v_saldo := coalesce(v_saldo, 0);

  if v_linha is not null or new.posicao_id is not null then
    if v_saldo + v_dif < 0 then
      raise exception 'O endereço tem % peças agora e o ajuste é de %. Conte de novo', v_saldo, v_dif
        using errcode = '23514';
    end if;
    if v_linha is null then
      insert into public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, tenant_id)
      values (new.posicao_id, new.produto_id, v_lote, v_dif, new.tenant_id);
    else
      update public.estoque_posicao set quantidade = v_saldo + v_dif, updated_at = now() where id = v_linha;
    end if;
  end if;

  if v_lote is not null then
    select l.quantidade_atual, l.numero_lote into v_total, v_nome from public.lotes l where l.id = v_lote for update;
    if v_total + v_dif < 0 then
      raise exception 'O lote % tem % peças no cadastro e o ajuste é de %. Acerte o lote antes', v_nome, v_total, v_dif
        using errcode = '23514';
    end if;
    update public.lotes set quantidade_atual = v_total + v_dif, updated_at = now() where id = v_lote;
  end if;

  insert into public.rastreamento_historico
    (tipo_evento, produto_id, lote_id, posicao_id, quantidade, descricao, operador_id, tenant_id, detalhes)
  values ('ajuste_estoque', new.produto_id, v_lote, new.posicao_id, abs(v_dif),
          format('Ajuste de estoque %s: %s un (%s)', case when v_dif = new.diferenca then 'aprovado' else 'estornado' end,
                 to_char(v_dif, 'FMSG999999990'), new.motivo),
          new.aprovado_por, new.tenant_id,
          jsonb_build_object('ajuste_id', new.id, 'diferenca', v_dif, 'saldo_antes', v_saldo));
  insert into public.audit_log (user_id, action, entity_type, entity_id, entity_label, old_values, new_values, tenant_id)
  values (new.aprovado_por, case when v_dif = new.diferenca then 'adjust' else 'adjust_estorno' end, 'estoque',
          coalesce(v_lote::text, new.produto_id::text),
          'Ajuste de estoque ' || case when v_dif = new.diferenca then 'aprovado: ' else 'estornado: ' end || new.motivo,
          jsonb_build_object('quantidade', v_saldo),
          jsonb_build_object('quantidade', v_saldo + v_dif, 'ajuste_id', new.id, 'posicao_id', new.posicao_id),
          new.tenant_id);
  return new;
end;
$fn$;
comment on function public.aplicar_ajuste_estoque() is
  'Ao aprovar um ajuste, aplica a diferenca no endereco e no lote, uma vez so. Recusar nao muda nada.';
revoke all on function public.aplicar_ajuste_estoque() from public, anon, authenticated;

-- Disparava so quando a situacao mudava, e a quantidade de um ajuste aprovado podia ser trocada antes do estorno.
drop trigger if exists trigger_aplicar_ajuste_estoque on public.ajustes_estoque;
create trigger trigger_aplicar_ajuste_estoque
  after update on public.ajustes_estoque
  for each row execute function public.aplicar_ajuste_estoque();

drop policy if exists "Qualquer operador autenticado pode criar pedido de ajuste" on public.ajustes_estoque;
create policy "Qualquer operador autenticado pode criar pedido de ajuste" on public.ajustes_estoque
  for insert to authenticated
  with check ((select auth.uid()) = operador_id and status = 'pendente' and aprovado_por is null);

create or replace function public.guarda_reconferencia_do_lote()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  -- Ajuste estornado soma zero e nao impede.
  if (select coalesce(sum((h.detalhes ->> 'diferenca')::integer), 0) from public.rastreamento_historico h
       where h.lote_id = new.id and h.tipo_evento = 'ajuste_estoque' and h.detalhes ? 'ajuste_id') <> 0 then
    raise exception 'O lote % já teve ajuste de estoque. Corrija com outro ajuste, sem conferir de novo', new.numero_lote
      using errcode = '23514';
  end if;
  insert into public.rastreamento_historico
    (tipo_evento, produto_id, lote_id, quantidade, descricao, operador_id, tenant_id, detalhes)
  values ('conferencia', new.produto_id, new.id, new.quantidade_lancada,
          format('Conferência corrigida: de %s para %s un', old.quantidade_lancada, new.quantidade_lancada),
          auth.uid(), new.tenant_id,
          jsonb_build_object('reconferencia', true, 'antes', old.quantidade_lancada, 'agora', new.quantidade_lancada));
  return new;
end;
$fn$;
comment on function public.guarda_reconferencia_do_lote() is
  'Recusa reconferir lote que ja teve ajuste e guarda no historico a conferencia corrigida.';
revoke all on function public.guarda_reconferencia_do_lote() from public, anon, authenticated;

drop trigger if exists guarda_reconferencia_do_lote on public.lotes;
create trigger guarda_reconferencia_do_lote
  before update of quantidade_lancada on public.lotes
  for each row
  when (old.quantidade_lancada is not null and new.quantidade_lancada is distinct from old.quantidade_lancada)
  execute function public.guarda_reconferencia_do_lote();
