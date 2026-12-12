-- F715: tela de Pedidos de Compra (a edge `create-purchase-order` nunca teve tela e
-- nunca funcionou).
--
-- Medido em producao 07/12/2026: a edge grava `total`, `expected_delivery` e `notes`
-- em `purchase_orders`, mas a tabela so tinha id/order_number/supplier_id/status/
-- items/created_at/updated_at/tenant_id. O insert dava 42703 ("column total does not
-- exist") em toda chamada. Alem disso:
--  - `supplier_id` nao tinha FK para `suppliers`;
--  - `status` nao tinha restricao (a edge grava `draft`, o default da tabela era
--    `pending`);
--  - `suppliers` tinha a policy `suppliers_tenant` (PERMISSIVE, FOR ALL, so por
--    tenant), entao QUALQUER usuario autenticado do tenant, inclusive operador,
--    podia criar/alterar/apagar fornecedor. Escrita passa a ser so de
--    admin/supervisor, como em `purchase_orders`.
--
-- Aditiva e idempotente; as duas tabelas estao vazias hoje (0 linhas), entao as
-- constraints novas nao exigem backfill.

alter table public.purchase_orders
  add column if not exists total numeric(14, 2) not null default 0,
  add column if not exists expected_delivery date,
  add column if not exists notes text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conrelid = 'public.purchase_orders'::regclass
       and conname = 'purchase_orders_status_check'
  ) then
    alter table public.purchase_orders
      add constraint purchase_orders_status_check
      check (status in ('draft', 'sent', 'received', 'cancelled', 'pending'));
  end if;

  if not exists (
    select 1 from pg_constraint
     where conrelid = 'public.purchase_orders'::regclass
       and conname = 'purchase_orders_supplier_id_fkey'
  ) then
    alter table public.purchase_orders
      add constraint purchase_orders_supplier_id_fkey
      foreign key (supplier_id) references public.suppliers (id) on delete restrict;
  end if;
end
$$;

create index if not exists idx_purchase_orders_supplier_id
  on public.purchase_orders (supplier_id);

-- suppliers: leitura segue aberta ao tenant (policy "Authenticated users can view
-- suppliers" + tenant_isolation RESTRICTIVE); escrita so para staff.
drop policy if exists suppliers_tenant on public.suppliers;

drop policy if exists "Staff insert suppliers" on public.suppliers;
create policy "Staff insert suppliers" on public.suppliers
  for insert to authenticated
  with check (
    has_role((select auth.uid()), 'admin'::app_role)
    or has_role((select auth.uid()), 'supervisor'::app_role)
  );

drop policy if exists "Staff update suppliers" on public.suppliers;
create policy "Staff update suppliers" on public.suppliers
  for update to authenticated
  using (
    has_role((select auth.uid()), 'admin'::app_role)
    or has_role((select auth.uid()), 'supervisor'::app_role)
  )
  with check (
    has_role((select auth.uid()), 'admin'::app_role)
    or has_role((select auth.uid()), 'supervisor'::app_role)
  );

drop policy if exists "Staff delete suppliers" on public.suppliers;
create policy "Staff delete suppliers" on public.suppliers
  for delete to authenticated
  using (has_role((select auth.uid()), 'admin'::app_role));
