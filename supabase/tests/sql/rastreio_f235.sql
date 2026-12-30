-- PROVA F235 item 5: o rastreio agora cabe no schema real.
-- Rodar com: pg-descartavel subir ; psql "$URL" -f supabase/tests/sql/rastreio_f235.sql
--         e depois: psql "$URL" -f supabase/tests/sql/rastreio_f235.sql  (idempotente)
--
-- Prova: (1) as colunas existem; (2) o trigger espelha transportadora/rastreio e
-- carrier/tracking_number; (3) a remessa presa a parada aparece no pedido; (4) uma parada nao
-- aceita duas remessas; (5) fn_romaneio_item_do_pedido acha a parada pelo lote do pedido.
\set ON_ERROR_STOP on


-- Depende de precedentes.sql (tenant, usuario, produto). A unidade desta prova e criada dentro da
-- transacao e sai no rollback: o banco fica como estava.
begin;
insert into public.tenants (id, nome, slug) values
  ('f2350000-0000-4000-8000-000000000001', 'Tenant do rastreio', 'prova-rastreio')
  on conflict (id) do nothing;

-- (limpeza abaixo roda antes do rollback; os restos desta prova nunca chegam ao disco)
delete from public.shipments where order_id in
  (select id from public.orders where tenant_id = 'f2350000-0000-4000-8000-000000000001');
delete from public.orders where tenant_id = 'f2350000-0000-4000-8000-000000000001';
delete from public.lotes where tenant_id = 'f2350000-0000-4000-8000-000000000001';
-- O trigger de auditoria grava `audit_log` sem `tenant_id`, e a coluna e NOT NULL: o pedido so
-- entra se a sessao tiver unidade, que e como o app grava. `request.jwt.claims` alimenta
-- `current_tenant_id()`.
select set_config('request.jwt.claims', '{"tenant_id":"f2350000-0000-4000-8000-000000000001"}', true);

insert into auth.users (id, email) values
  ('55555555-5555-5555-5555-555555555555', 'rastreio@teste.local')
  on conflict (id) do nothing;

-- (1) colunas
do $$
begin
  if not exists (select 1 from information_schema.columns where table_schema='public'
                  and table_name='shipments' and column_name='romaneio_item_id') then
    raise exception 'shipments.romaneio_item_id nao existe';
  end if;
  if not exists (select 1 from information_schema.columns where table_schema='public'
                  and table_name='shipments' and column_name='rastreio') then
    raise exception 'shipments.rastreio nao existe';
  end if;
  if not exists (select 1 from information_schema.columns where table_schema='public'
                  and table_name='orders' and column_name='shipment_id') then
    raise exception 'orders.shipment_id nao existe';
  end if;
  raise notice 'ok 1 - colunas do rastreio existem';
end
$$;

-- cenario minimo: tenant, pedido, lote, romaneio, parada
insert into public.tenants (id, nome, slug)
values ('f2350000-0000-4000-8000-000000000001', 'Tenant F235', 'tenant-f235')
on conflict (id) do nothing;

insert into public.orders (id, codigo, cliente_nome, status, tenant_id)
values ('f2350000-0000-4000-8000-000000000010', 'PED-F235-5', 'Cliente Rastreio', 'aguardando_transporte',
        'f2350000-0000-4000-8000-000000000001')
on conflict (id) do nothing;

insert into public.romaneios (id, codigo, status, tenant_id)
values ('f2350000-0000-4000-8000-000000000020', 'ROM-F235-5', 'rascunho',
        'f2350000-0000-4000-8000-000000000001')
on conflict (id) do nothing;

insert into public.produtos (id, sku, nome, tenant_id)
values ('f2350000-0000-4000-8000-000000000005', 'SKU-F235-5', 'Produto Rastreio',
        'f2350000-0000-4000-8000-000000000001')
on conflict (id) do nothing;

insert into public.lotes (id, produto_id, numero_lote, pedido_compra, tenant_id, status, quantidade_inicial, quantidade_atual)
values ('f2350000-0000-4000-8000-000000000030', 'f2350000-0000-4000-8000-000000000005',
        'LOTE-F235-5', 'PED-F235-5', 'f2350000-0000-4000-8000-000000000001', 'recebido', 3, 3)
on conflict (id) do nothing;

insert into public.romaneio_itens (id, romaneio_id, lote_id, quantidade, cliente, endereco_entrega, tenant_id)
values ('f2350000-0000-4000-8000-000000000040', 'f2350000-0000-4000-8000-000000000020',
        'f2350000-0000-4000-8000-000000000030', 3, 'Cliente Rastreio', 'Rua A, 1',
        'f2350000-0000-4000-8000-000000000001')
on conflict (id) do nothing;

-- (5) a funcao acha a parada pelo lote do pedido
do $$
declare v_item uuid;
begin
  v_item := public.fn_romaneio_item_do_pedido('f2350000-0000-4000-8000-000000000010');
  if v_item is distinct from 'f2350000-0000-4000-8000-000000000040'::uuid then
    raise exception 'fn_romaneio_item_do_pedido devolveu %', v_item;
  end if;
  raise notice 'ok 5 - parada encontrada pelo lote do pedido';
end
$$;

-- (2) espelho nos dois sentidos
insert into public.shipments (id, tenant_id, order_id, romaneio_item_id, carrier, tracking_number)
values ('f2350000-0000-4000-8000-000000000050', 'f2350000-0000-4000-8000-000000000001',
        'f2350000-0000-4000-8000-000000000010', 'f2350000-0000-4000-8000-000000000040',
        'LOGGI', 'LOGGI123BR')
on conflict (id) do nothing;

do $$
declare v public.shipments;
begin
  select * into v from public.shipments where id = 'f2350000-0000-4000-8000-000000000050';
  if v.transportadora is distinct from 'LOGGI' or v.rastreio is distinct from 'LOGGI123BR' then
    raise exception 'espelho carrier->portugues falhou: %/%', v.transportadora, v.rastreio;
  end if;
  raise notice 'ok 2 - carrier/tracking espelhados em transportadora/rastreio';
end
$$;

-- (3) o pedido recebe o vinculo e o rastreio
do $$
declare v public.orders;
begin
  select * into v from public.orders where id = 'f2350000-0000-4000-8000-000000000010';
  if v.shipment_id is distinct from 'f2350000-0000-4000-8000-000000000050'::uuid then
    raise exception 'orders.shipment_id nao refletiu: %', v.shipment_id;
  end if;
  if v.tracking_number is distinct from 'LOGGI123BR' then
    raise exception 'orders.tracking_number nao refletiu: %', v.tracking_number;
  end if;
  raise notice 'ok 3 - pedido com shipment_id e tracking_number';
end
$$;

-- (4) segunda remessa na mesma parada e recusada
do $$
begin
  insert into public.shipments (id, tenant_id, order_id, romaneio_item_id, carrier, tracking_number)
  values ('f2350000-0000-4000-8000-000000000051', 'f2350000-0000-4000-8000-000000000001',
          'f2350000-0000-4000-8000-000000000010', 'f2350000-0000-4000-8000-000000000040',
          'LOGGI', 'LOGGI999BR');
  raise exception 'a parada aceitou duas remessas';
exception
  when unique_violation then raise notice 'ok 4 - parada com remessa unica';
end
$$;

-- (6) escrita em portugues tambem espelha para o kit
insert into public.shipments (id, tenant_id, order_id, transportadora, rastreio)
values ('f2350000-0000-4000-8000-000000000060', 'f2350000-0000-4000-8000-000000000001',
        'f2350000-0000-4000-8000-000000000010', 'CORREIOS', 'BR999')
on conflict (id) do nothing;

do $$
declare v public.shipments;
begin
  select * into v from public.shipments where id = 'f2350000-0000-4000-8000-000000000060';
  if v.carrier is distinct from 'CORREIOS' or v.tracking_number is distinct from 'BR999' then
    raise exception 'espelho portugues->kit falhou: %/%', v.carrier, v.tracking_number;
  end if;
  raise notice 'ok 6 - portugues espelhado em carrier/tracking';
end
$$;

rollback;