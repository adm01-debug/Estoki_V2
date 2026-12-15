-- Fixture das provas de `ocorrencia.aberta` (RN-34): tenant, usuario, produto e
-- lote com os ids da corrente. Idempotente; roda antes das duas provas.
--   psql "$PGURL" -v ON_ERROR_STOP=1 -f supabase/tests/sql/precedentes.sql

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
