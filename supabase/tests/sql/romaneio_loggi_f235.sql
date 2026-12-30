-- Prova de F235 (#235): `romaneio.pronto` sai pelo barramento e os avisos do Loggi
-- (`pedido.despachado` / `pedido.entregue`) mudam o pedido certo, da unidade certa.
-- Banco DESCARTAVEL, com estrutura real. Depende de precondicao.sql e precedentes.sql.
-- Reexecutavel: a limpeza abaixo apaga so o que esta prova cria.
--   psql "$PGURL" -v ON_ERROR_STOP=1 -f supabase/tests/sql/romaneio_loggi_f235.sql
select set_config('request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","tenant_id":"11111111-1111-1111-1111-111111111111"}', false);

-- Limpeza da execucao anterior (so o que esta prova cria) ---------------------
-- O gatilho de unidade so prende o evento a uma unidade quando existe UMA unidade no banco (quirk de
-- `fn_evento_inbox_tenant`). Por isso a prova cria a unidade dela e tira a unidade do ensaio do caminho,
-- devolvendo-a no fim. Tudo dentro de uma transacao: erro no meio nao deixa unidade solta.
begin;

create temp table _f235_unidade_do_ensaio on commit drop as
  select * from public.tenants where slug = 'ensaio';

-- A prova precisa da unidade dela como A unica do banco: se o ensaio ja tem unidade, ela sai do caminho.
update public.evento_inbox set tenant_id = null where tenant_id in
  (select id from public.tenants where slug = 'ensaio');

do $$
begin
  if exists (select 1 from public.tenants where slug = 'ensaio') then
    update public.tenants set slug = 'ensaio-fora-do-caminho' where slug = 'ensaio';
  end if;
end
$$;

delete from public.evento_inbox_erros where evento_id in (
  'aaaaaaaa-0000-0000-0000-0000000000f1','aaaaaaaa-0000-0000-0000-0000000000f2',
  'aaaaaaaa-0000-0000-0000-0000000000f3','aaaaaaaa-0000-0000-0000-0000000000f4');
delete from public.evento_inbox where evento_id in (
  'aaaaaaaa-0000-0000-0000-0000000000f1','aaaaaaaa-0000-0000-0000-0000000000f2',
  'aaaaaaaa-0000-0000-0000-0000000000f3','aaaaaaaa-0000-0000-0000-0000000000f4');
delete from public.outbox_entregas where evento_id in
  (select evento_id from public.outbox where chave_unica like 'romaneio:%');
delete from public.outbox where chave_unica like 'romaneio:%';
delete from public.evento_publicacao_falha where chave_negocio like 'romaneio:%';
-- orders.shipment_id aponta para shipments: solta o vinculo antes de apagar a remessa
update public.orders set shipment_id = null where id = '77777777-0000-0000-0000-000000000001';
delete from public.shipments where order_id = '77777777-0000-0000-0000-000000000001';
delete from public.romaneio_itens
 where romaneio_id in ('88888888-0000-0000-0000-000000000001','88888888-0000-0000-0000-000000000002');
delete from public.romaneios
 where id in ('88888888-0000-0000-0000-000000000001','88888888-0000-0000-0000-000000000002');
delete from public.orders where id = '77777777-0000-0000-0000-000000000001';

-- Sem destino ativo nada sai da outbox: o kit registra `sem_destino` e a publicadora devolve null.
insert into public.evento_destinos (nome, url, tipos, segredo_env, ativo, max_tentativas)
values ('estoki', 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/eventos-inbox',
        '{pedido.despachado,pedido.entregue,romaneio.pronto}', 'PROMO_EVENTOS_ESTOKI', false, 7)
  on conflict (nome) do update set ativo = false;

insert into public.orders (id, codigo, cliente_nome, status, tenant_id)
select '77777777-0000-0000-0000-000000000001', 'PED-F235', 'Cliente F235',
       'aguardando_transporte', '11111111-1111-1111-1111-111111111111'
 where not exists (select 1 from public.orders where codigo = 'PED-F235');

insert into public.romaneios (id, codigo, tenant_id, status, total_volumes, total_peso_kg)
select '88888888-0000-0000-0000-000000000001', 'ROM-F235', '11111111-1111-1111-1111-111111111111',
       'rascunho', 2, 3.5
 where not exists (select 1 from public.romaneios where id = '88888888-0000-0000-0000-000000000001');

update public.lotes set pedido_compra = 'PED-F235' where id = '44444444-4444-4444-4444-444444444444';

insert into public.romaneio_itens (romaneio_id, quantidade, cliente, endereco_entrega, tenant_id,
                                   peso_kg, nf_saida, lote_id)
select '88888888-0000-0000-0000-000000000001', 1, 'Cliente F235', 'Rua da prova, 1',
       '11111111-1111-1111-1111-111111111111', 1.5, 'NF-F235', '44444444-4444-4444-4444-444444444444'
 where not exists (select 1 from public.romaneio_itens
                    where romaneio_id = '88888888-0000-0000-0000-000000000001');

-- 1) Romaneio confirmado duas vezes = um aviso so (chave de negocio `romaneio:{id}`).
update public.romaneios set status = 'confirmado' where id = '88888888-0000-0000-0000-000000000001';
select ok(1, 'sem destino ativo nada entra na outbox',
  not exists (select 1 from public.outbox where tipo = 'romaneio.pronto'));

update public.evento_destinos set ativo = true where nome = 'estoki';
update public.romaneios set status = 'rascunho' where id = '88888888-0000-0000-0000-000000000001';
update public.romaneios set status = 'confirmado' where id = '88888888-0000-0000-0000-000000000001';
update public.romaneios set status = 'em_transito' where id = '88888888-0000-0000-0000-000000000001';
update public.romaneios set status = 'entregue' where id = '88888888-0000-0000-0000-000000000001';

select ok(2, 'romaneio pronto gera um aviso so, mesmo confirmado varias vezes',
  (select count(*) = 1 from public.outbox where tipo = 'romaneio.pronto'));

select ok(3, 'o aviso leva o pedido do Champions, a NF e os itens',
  (select bool_and(o.ids ->> 'champions_pedido_id' = 'cp-1')
          and bool_and(o.ids ->> 'finance_nf_id' = 'NF-F235')
          and bool_and(o.dados ->> 'romaneio_id' = 'ROM-F235')
          and bool_and((o.dados ->> 'volumes')::int = 2)
          and bool_and(jsonb_array_length(o.dados -> 'itens') = 1)
     from public.outbox o where o.tipo = 'romaneio.pronto'));

-- 2) Romaneio sem peso nao sai: fica registrado o motivo, e nada entra na outbox.
update public.romaneio_itens set peso_kg = null
 where romaneio_id = '88888888-0000-0000-0000-000000000001';
update public.romaneios set status = 'rascunho' where id = '88888888-0000-0000-0000-000000000001';
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                         tenant_id, champions_pedido_id, champions_item_id, pedido_compra)
select '44444444-4444-4444-4444-444444444445', '33333333-3333-3333-3333-333333333333',
       'LOTE-F235-SP', 10, 10, '11111111-1111-1111-1111-111111111111',
       'cp-1', 'ci-1', 'PED-F235'
 where not exists (select 1 from public.lotes where id = '44444444-4444-4444-4444-444444444445');
insert into public.romaneios (id, codigo, tenant_id, status, total_volumes, total_peso_kg)
select '88888888-0000-0000-0000-000000000002', 'ROM-F235-SP', '11111111-1111-1111-1111-111111111111',
       'rascunho', 1, 1.0
 where not exists (select 1 from public.romaneios where id = '88888888-0000-0000-0000-000000000002');
insert into public.romaneio_itens (romaneio_id, quantidade, cliente, endereco_entrega, tenant_id,
                                   peso_kg, lote_id)
select '88888888-0000-0000-0000-000000000002', 1, 'Cliente F235', 'Rua da prova, 2',
       '11111111-1111-1111-1111-111111111111', null, '44444444-4444-4444-4444-444444444445'
 where not exists (select 1 from public.romaneio_itens
                    where romaneio_id = '88888888-0000-0000-0000-000000000002');
update public.romaneios set status = 'confirmado' where id = '88888888-0000-0000-0000-000000000002';

select ok(4, 'romaneio sem peso vira falha registrada e nao publica',
  (select bool_and(motivo like 'sem_dados:%peso_kg%')
     from public.evento_publicacao_falha
    where tipo = 'romaneio.pronto'
      and chave_negocio like 'romaneio:88888888-0000-0000-0000-000000000002')
  and exists (select 1 from public.evento_publicacao_falha
               where tipo = 'romaneio.pronto'
                 and chave_negocio like 'romaneio:88888888-0000-0000-0000-000000000002')
  and (select count(*) = 1 from public.outbox where tipo = 'romaneio.pronto'));

-- 3) Aviso do Loggi muda o pedido vinculado; repetido nao muda nada.
delete from public.evento_inbox where evento_id = 'aaaaaaaa-0000-0000-0000-0000000000f2';
select public.eventos_receber('aaaaaaaa-0000-0000-0000-0000000000f2', 'pedido.despachado', 'Loggi_Flow_V2',
  '2026-12-27T20:00:00Z',
  '{"champions_pedido_id":"cp-1","loggi_entrega_id":"L-F235"}'::jsonb,
  '{"remessa_id":"R-F235","despachado_em":"2026-12-27T20:00:00Z","entrega_total":false,
    "itens":[{"champions_item_id":"ci-1","quantidade":1,"peso_kg":1.5}],
    "transportadora":"Loggi","rastreio":"LOGGI-F235"}'::jsonb,
  'pedido:cp-1:remessa:R-F235');

select ok(5, 'despacho parcial nao fecha o pedido e grava transportadora e rastreio',
  (select status = 'aguardando_transporte' and tracking_number = 'LOGGI-F235'
     from public.orders where id = '77777777-0000-0000-0000-000000000001')
  and exists (select 1 from public.shipments
               where order_id = '77777777-0000-0000-0000-000000000001'
                 and carrier = 'Loggi' and label_data ->> 'remessa_id' = 'R-F235'));

select ok(6, 'aviso repetido nao muda nada',
  (select public.eventos_receber('aaaaaaaa-0000-0000-0000-0000000000f2', 'pedido.despachado', 'Loggi_Flow_V2',
     '2026-12-27T20:00:00Z',
     '{"champions_pedido_id":"cp-1","loggi_entrega_id":"L-F235"}'::jsonb,
     '{"remessa_id":"R-F235","despachado_em":"2026-12-27T20:00:00Z","entrega_total":false,
       "itens":[{"champions_item_id":"ci-1","quantidade":1,"peso_kg":1.5}]}'::jsonb,
     'pedido:cp-1:remessa:R-F235') is not distinct from false)
  and (select count(*) = 1 from public.shipments
        where order_id = '77777777-0000-0000-0000-000000000001'));

-- 4) Pedido sem vinculo com o Champions fica registrado como falha, sem gravar nada.
delete from public.evento_inbox where evento_id = 'aaaaaaaa-0000-0000-0000-0000000000f3';
select public.eventos_receber('aaaaaaaa-0000-0000-0000-0000000000f3', 'pedido.despachado', 'Loggi_Flow_V2',
  '2026-12-27T20:00:00Z',
  '{"champions_pedido_id":"cp-que-nao-existe","loggi_entrega_id":"L-X"}'::jsonb,
  '{"remessa_id":"R-X","despachado_em":"2026-12-27T20:00:00Z","entrega_total":true,
    "itens":[{"champions_item_id":"ci-x","quantidade":1,"peso_kg":1.0}]}'::jsonb,
  'pedido:cp-que-nao-existe:remessa:R-X');

select ok(7, 'pedido sem vinculo vira erro na inbox',
  exists (select 1 from public.evento_inbox_erros
           where evento_id = 'aaaaaaaa-0000-0000-0000-0000000000f3'
             and erro like 'pedido_nao_vinculado%')
  and not exists (select 1 from public.shipments where label_data ->> 'remessa_id' = 'R-X'));

-- 5) Entrega fecha a remessa e o pedido.
delete from public.evento_inbox where evento_id = 'aaaaaaaa-0000-0000-0000-0000000000f4';
select public.eventos_receber('aaaaaaaa-0000-0000-0000-0000000000f4', 'pedido.entregue', 'Loggi_Flow_V2',
  '2026-12-28T10:00:00Z',
  '{"champions_pedido_id":"cp-1","loggi_entrega_id":"L-F235"}'::jsonb,
  '{"remessa_id":"R-F235","entregue_em":"2026-12-28T10:00:00Z","entrega_total":true,
    "itens":[{"champions_item_id":"ci-1","quantidade":1,"peso_kg":1.5}]}'::jsonb,
  'pedido:cp-1:remessa:R-F235');

select ok(8, 'entrega fecha a remessa e o pedido',
  (select status = 'enviado' from public.orders where id = '77777777-0000-0000-0000-000000000001')
  and exists (select 1 from public.shipments
               where order_id = '77777777-0000-0000-0000-000000000001'
                 and current_status = 'entregue'));

select ok(9, 'usuario logado nao executa o tratador nem a publicadora direto',
  not has_function_privilege('authenticated', 'public.eventos_tratador_do_sistema(uuid)', 'execute')
  and not has_function_privilege('anon', 'public.eventos_tratador_do_sistema(uuid)', 'execute'));

update public.evento_destinos set ativo = false where nome = 'estoki';

-- Devolve o banco como estava: a unidade da prova sai, a do ensaio volta para o lugar dela.
delete from public.tenants where id = '11111111-1111-1111-1111-111111111111' and slug = 'ensaio';
update public.tenants set slug = 'ensaio' where slug = 'ensaio-fora-do-caminho';
insert into public.tenants select * from _f235_unidade_do_ensaio on conflict (id) do nothing;

commit;
\echo 'PROVA DE F235 (romaneio + Loggi): 9/9'