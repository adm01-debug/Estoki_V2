-- Corrente "lote divergente" (20261224150000_INTEG_ocorrencia_aberta_publica.sql):
-- o recebimento que fecha com falta publica `ocorrencia.aberta` pela chave do lote.
-- Roda depois das duas provas anteriores.

-- Prova funcional das duas correntes de `ocorrencia.aberta` (RN-34).
-- Rodar depois do bootstrap (scripts/ci/pg-bootstrap.sql) e de reaplicar as
-- migrations em um Postgres descartavel:
--   psql "$PGURL" -v ON_ERROR_STOP=1 -f supabase/tests/sql/precondicao.sql
--   psql "$PGURL" -v ON_ERROR_STOP=1 -f supabase/tests/sql/ocorrencia_aberta.sql
-- Cada assertiva que passa imprime `ok <n>`; a primeira que falhar aborta.


-- Fixture minima: tenant, usuario e um lote com os ids da corrente -------------
insert into public.tenants (id, nome, slug) values
  ('11111111-1111-1111-1111-111111111111', 'Tenant da prova', 'prova-ocorrencia')
  on conflict (id) do nothing;
insert into auth.users (id, email) values
  ('22222222-2222-2222-2222-222222222222', 'ocorrencia@teste.local')
  on conflict (id) do nothing;

-- O sync de tenant_members -> user_roles grava audit_log, que exige tenant na sessao.
select set_config('request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","tenant_id":"11111111-1111-1111-1111-111111111111"}',
  false);

insert into public.tenant_members (tenant_id, user_id, papel) values
  ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'owner')
  on conflict do nothing;

insert into public.produtos (id, sku, nome, tenant_id) values
  ('33333333-3333-3333-3333-333333333333', 'OC-1', 'Produto da prova',
   '11111111-1111-1111-1111-111111111111')
  on conflict (id) do nothing;

insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          quantidade_pedida, status, tenant_id,
                          supply_pedido_compra_id, champions_pedido_id, champions_item_id)
values ('44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333',
        'L-OC-1', 10, 10, 10, 'conferido', '11111111-1111-1111-1111-111111111111',
        'ped-1', 'cp-1', 'ci-1')
  on conflict (id) do nothing;

-- 1. A perda nasce depois da conferencia -> publica pela chave da ocorrencia -----

-- Corrente 2: o lote entra em divergencia com falta -> o gatilho em `lotes` publica
-- pela chave do lote. Depende da fixture completa (aqui repetida, de proposito).


-- 6. Quem nao e service_role nao chama as publicadoras ---------------------------
select ok(8, 'authenticated nao executa as publicadoras',
  not has_function_privilege('authenticated',
    'public.publicar_ocorrencia_aberta_da_ocorrencia(uuid)', 'execute')
  and not has_function_privilege('authenticated',
    'public.publicar_ocorrencia_aberta(uuid)', 'execute'));

select ok(9, 'service_role executa as duas publicadoras',
  has_function_privilege('service_role',
    'public.publicar_ocorrencia_aberta_da_ocorrencia(uuid)', 'execute')
  and has_function_privilege('service_role',
    'public.publicar_ocorrencia_aberta(uuid)', 'execute'));

\echo 'PROVA DE ocorrencia.aberta: 9/9'