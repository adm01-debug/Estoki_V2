-- Prova da E265 (20270117000000): compra que NAO vem de pedido do Champions vira
-- lote previsto e a triagem volta ao Finance mesmo sem champions_pedido_id/item.
-- Medido em producao em 30/12/2026: 37 lotes, ZERO com ids do Champions e nenhum
-- triagem.ok -- ou seja, este caminho nunca rodou. Banco DESCARTAVEL.
-- Roda em base limpa (como as demais provas): limpar antes, senao o lote da 1a rodada
-- ja existe e o reenvio do caso 1 volta 0.
--   psql "$PGURL" -v ON_ERROR_STOP=1 \
--     -c "delete from public.outbox_entregas; delete from public.outbox;
--         delete from public.evento_publicacao_falha; delete from public.eventos_triagem;
--         delete from public.lotes where supply_pedido_compra_id like 'oc-e265%'
--            or id='44444444-4444-4444-4444-444444444446';" \
--     -f supabase/tests/sql/compra_sem_champions_e_triagem.sql
select set_config('request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","tenant_id":"11111111-1111-1111-1111-111111111111"}',
  false);

insert into auth.users (id, email) values
  ('22222222-2222-2222-2222-222222222222', 'e265@teste.local') on conflict (id) do nothing;
insert into public.profiles (id, email) values
  ('22222222-2222-2222-2222-222222222222', 'e265@teste.local') on conflict (id) do nothing;

-- 1. Sem item do Champions: nasce o lote, com o item do Supply no lugar -------------
create temp table n1 (n integer);
insert into n1 select public.lote_previsto_de_compra_emitida(
    '{"supply_pedido_compra_id":"oc-e265-1","singu_fornecedor_id":"sing-1"}'::jsonb,
    '{"numero":"OC-E265-1","fornecedor_nome":"Fornecedor X","itens":[
       {"sku":"OC-1","quantidade":10,"supply_pedido_item_id":"spi-1","previsao_chegada":"2027-01-10"}]}'::jsonb);
select ok(1, 'compra sem champions_item_id vira lote com supply_pedido_item_id',
  (select n from n1) = 1
  and (select l.champions_item_id is null and l.champions_pedido_id is null
              and l.supply_pedido_item_id = 'spi-1' and l.supply_pedido_compra_id = 'oc-e265-1'
              and l.status = 'aguardando'
         from public.lotes l where l.supply_pedido_compra_id = 'oc-e265-1'));

-- 2. Sem item do Champions e sem item do Supply: o lote se identifica pela posicao --
create temp table n2 (n integer);
insert into n2 select public.lote_previsto_de_compra_emitida(
    '{"supply_pedido_compra_id":"oc-e265-2","singu_fornecedor_id":"sing-1"}'::jsonb,
    '{"numero":"OC-E265-2","itens":[
       {"sku":"OC-1","quantidade":3,"previsao_chegada":"2027-01-11"}]}'::jsonb);
select ok(2, 'lote sem ids do Champions e sem item do Supply usa a posicao na OC',
  (select n from n2) = 1
  and (select l.numero_lote = 'OC-E265-2-1' and l.champions_item_id is null
              and l.supply_pedido_item_id is null
         from public.lotes l where l.supply_pedido_compra_id = 'oc-e265-2'));

-- 3. Item do Champions continua exigindo o pedido do Champions ---------------------
do $t$
begin
  begin
    perform public.lote_previsto_de_compra_emitida(
      '{"supply_pedido_compra_id":"oc-e265-3","singu_fornecedor_id":"sing-1"}'::jsonb,
      '{"numero":"OC-E265-3","itens":[{"sku":"OC-1","quantidade":3,"champions_item_id":"ci-9",
        "previsao_chegada":"2027-01-12"}]}'::jsonb);
    raise exception 'FALHOU [3] item do Champions sem champions_pedido_id foi aceito';
  exception when others then
    if position('sem champions_pedido_id' in SQLERRM) = 0 then raise; end if;
  end;
end
$t$;
select ok(3, 'item do Champions sem champions_pedido_id continua recusado', true);

-- 4. Reenvio da mesma OC nao duplica o lote ----------------------------------------
create temp table n4 (n integer);
insert into n4 select public.lote_previsto_de_compra_emitida(
    '{"supply_pedido_compra_id":"oc-e265-1","singu_fornecedor_id":"sing-1"}'::jsonb,
    '{"numero":"OC-E265-1","itens":[
       {"sku":"OC-1","quantidade":10,"supply_pedido_item_id":"spi-1","previsao_chegada":"2027-01-10"}]}'::jsonb);
select ok(4, 'reenvio da mesma OC nao cria lote novo',
  (select n from n4) = 0
  and (select count(*) from public.lotes where supply_pedido_compra_id = 'oc-e265-1') = 1);

-- 5. A triagem do lote sem Champions volta ao Finance, por lote --------------------
insert into public.eventos_triagem (id, produto_id, lote_id, operador_id, tenant_id, data_fim,
                                    quantidade_recebida, quantidade_aprovada, quantidade_liberada,
                                    quantidade_reprovada, resultado)
select '66666666-6666-6666-6666-666666666666', l.produto_id, l.id,
       '22222222-2222-2222-2222-222222222222', l.tenant_id, now(), 10, 10, 10, 0, 'aprovado'
  from public.lotes l where l.supply_pedido_compra_id = 'oc-e265-1';

select public.publicar_triagem_ok('66666666-6666-6666-6666-666666666666') is not null as publicou \gset
select ok(5, 'triagem.ok sai sem champions_pedido_id nem champions_item_id',
  (select count(*) = 1
      and bool_and(o.ids = '{"supply_pedido_compra_id":"oc-e265-1","singu_fornecedor_id":"sing-1"}'::jsonb)
      and bool_and(o.dados ->> 'resultado' = 'aprovado')
      and bool_and((select array_agg(e.destino order by e.destino) from public.outbox_entregas e
                     where e.evento_id = o.evento_id) = array['finance','supply'])
     from public.outbox o where o.tipo = 'triagem.ok')
  and not exists (select 1 from public.evento_publicacao_falha where tipo = 'triagem.ok'));

-- 6. Lote sem OC do Supply: nada publicado, falha registrada (nao inventa id) ------
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          quantidade_pedida, status, tenant_id)
values ('44444444-4444-4444-4444-444444444446', '33333333-3333-3333-3333-333333333333',
        'L-E265-SEM-OC', 5, 5, 5, 'conferido', '11111111-1111-1111-1111-111111111111')
  on conflict (id) do nothing;
insert into public.eventos_triagem (id, produto_id, lote_id, operador_id, tenant_id, data_fim,
                                    quantidade_recebida, quantidade_aprovada, quantidade_liberada,
                                    quantidade_reprovada, resultado)
values ('77777777-7777-7777-7777-777777777777', '33333333-3333-3333-3333-333333333333',
        '44444444-4444-4444-4444-444444444446', '22222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111', now(), 5, 5, 5, 0, 'aprovado');

create temp table r6 (id uuid);
insert into r6 select public.publicar_triagem_ok('77777777-7777-7777-7777-777777777777');
select ok(6, 'lote sem OC do Supply nao publica e registra sem_ids',
  (select id from r6) is null
  and (select count(*) = 1
          and bool_and(f.motivo = 'sem_ids:supply_pedido_compra_id')
         from public.evento_publicacao_falha f where f.tipo = 'triagem.ok')
  and (select count(*) from public.outbox where tipo = 'triagem.ok') = 1);

\echo 'PROVA DA E265: 6/6'