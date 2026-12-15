-- Prova SQL do publicador `ocorrencia.aberta` (migration 20261222120000).
--
-- O operador abre a ocorrencia e o evento precisa sair na MESMA transacao, com
-- os ids da corrente, chave de negocio estavel, uma entrega para o supply e
-- nenhum erro engolido. Tudo num BEGIN/ROLLBACK.
--
-- Roda em Postgres descartavel DEPOIS de scripts/ci/pg-bootstrap.sql e do replay
-- de supabase/migrations/ (o passo `qa:migrations`):
--   psql "postgresql://postgres@/replay?host=<socket>&port=54329" \
--        -f supabase/tests/sql/ocorrencia_aberta.sql

\set ON_ERROR_STOP on
\pset pager off
begin;

-- Tenant + produto + lote previsto com os ids da corrente
insert into public.tenants (id, nome, slug, plano, ativo)
values ('11111111-1111-1111-1111-111111111111', 'Teste', 'teste-oc', 'free', true);

insert into public.produtos (id, sku, nome, tenant_id, ativo)
values ('22222222-2222-2222-2222-222222222222', 'SKU-OC', 'Produto OC', '11111111-1111-1111-1111-111111111111', true);

insert into public.lotes (id, produto_id, numero_lote, data_recebimento, quantidade_inicial, quantidade_atual, tenant_id,
                          supply_pedido_compra_id, champions_pedido_id, champions_item_id, singu_fornecedor_id)
values ('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'L-001', current_date, 0, 0,
        '11111111-1111-1111-1111-111111111111',
        '44444444-4444-4444-4444-444444444444', 'PED-CH-1', 'ITEM-CH-1', 'FORN-1');

-- Operador com sessão no mesmo tenant (o gatilho confere effective_tenant_id)
insert into auth.users (id, email, created_at, updated_at)
values ('55555555-5555-5555-5555-555555555555', 'operador@teste.local', now(), now());

select set_config('request.jwt.claims', '{"sub":"55555555-5555-5555-5555-555555555555","role":"authenticated","tenant_id":"11111111-1111-1111-1111-111111111111"}', true) \g /dev/null
insert into public.tenant_members (tenant_id, user_id, papel)
values ('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'admin');

\echo '--- 1. destino supply assina ocorrencia.aberta ---'
select nome, tipos, segredo_env, ativo from public.evento_destinos where nome = 'supply';

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"55555555-5555-5555-5555-555555555555","role":"authenticated","tenant_id":"11111111-1111-1111-1111-111111111111"}', true);

\echo '--- 2. operador abre a ocorrencia (INSERT com RLS) ---'
insert into public.ocorrencias_perda (id, codigo, tipo, lote_id, produto_id, quantidade, zona_detectada,
                                      reportado_por, status, valor_prejuizo)
values ('66666666-6666-6666-6666-666666666666', 'OC-TESTE', 'avaria', '33333333-3333-3333-3333-333333333333',
        '22222222-2222-2222-2222-222222222222', 7, 'triagem', '55555555-5555-5555-5555-555555555555', 'aberto', 120.50);
select 'ocorrencia criada' as passo, count(*) from public.ocorrencias_perda;

reset role;

\echo '--- 3. evento publicado na outbox ---'
select tipo, versao, origem, chave_unica, ids, dados from public.outbox where tipo = 'ocorrencia.aberta';

\echo '--- 4. entrega criada para o supply ---'
select e.destino, e.status from public.outbox_entregas e join public.outbox o using (evento_id) where o.tipo = 'ocorrencia.aberta';

\echo '--- 5. nenhuma falha de publicacao ---'
select count(*) as falhas from public.evento_publicacao_falha where tipo = 'ocorrencia.aberta';

\echo '--- 6. idempotencia: publicar de novo a mesma ocorrencia ---'
select public.publicar_ocorrencia_aberta('66666666-6666-6666-6666-666666666666');
select count(*) as eventos from public.outbox where tipo = 'ocorrencia.aberta';

\echo '--- 7. ocorrencia sem lote previsto da corrente: NAO publica, registra sem_lote ---'
insert into public.ocorrencias_perda (id, codigo, tipo, quantidade, reportado_por, status)
values ('77777777-7777-7777-7777-777777777777', 'OC-AVULSA', 'perda', 2, '55555555-5555-5555-5555-555555555555', 'aberto');
select chave_negocio, motivo from public.evento_publicacao_falha where tipo = 'ocorrencia.aberta';
select count(*) as eventos_total from public.outbox where tipo = 'ocorrencia.aberta';

\echo '--- 8. lote previsto sem champions_item_id: sem_ids ---'
insert into public.lotes (id, produto_id, numero_lote, data_recebimento, quantidade_inicial, quantidade_atual, tenant_id,
                          supply_pedido_compra_id, champions_item_id)
values ('88888888-8888-8888-8888-888888888888', '22222222-2222-2222-2222-222222222222', 'L-002', current_date, 0, 0,
        '11111111-1111-1111-1111-111111111111', '99999999-9999-9999-9999-999999999999', null);
insert into public.ocorrencias_perda (id, codigo, tipo, lote_id, produto_id, quantidade, reportado_por, status)
values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'OC-SEM-ITEM', 'avaria', '88888888-8888-8888-8888-888888888888',
        '22222222-2222-2222-2222-222222222222', 3, '55555555-5555-5555-5555-555555555555', 'aberto');
select chave_negocio, motivo from public.evento_publicacao_falha where chave_negocio like 'ocorrencia:aaaa%';

\echo '--- 9. authenticated NAO executa a publicadora ---'
select has_function_privilege('authenticated', 'public.publicar_ocorrencia_aberta(uuid)', 'execute') as auth_pode;

rollback;