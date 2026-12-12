-- Etapa 220 — `purchase_orders.order_number` passa a ser unico POR TENANT.
--
-- Decisao registrada em docs/agentes/banco.md (secao "Chaves de origem externa"):
--
--   * `order_number` NAO vem de sistema externo: ele e gerado pelo proprio servidor
--     (`create-purchase-order`: `PO-<epoch>` ou `PO-<hash da Idempotency-Key>`, linhas 37-39).
--     Dois tenants gerando no mesmo instante caem no mesmo numero, e o UNIQUE global fazia o
--     segundo pedido falhar com "registro duplicado". Repetir entre tenants e legitimo.
--   * `shipments.tracking_number` CONTINUA unico global: a credencial de transportadora e uma so
--     para o projeto (`hasCredentials`/`correiosTrack` leem secret de ambiente) e o webhook da
--     transportadora nao traz tenant, entao ele identifica a remessa pelo numero sozinho
--     (`carrier-webhooks/index.ts:91`). Reescrever esse escopo faria o webhook atualizar mais de
--     uma remessa de uma vez.
--
-- Producao no momento desta migration: 1 tenant, 0 pedidos — nada a migrar.
begin;

do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conrelid = 'public.purchase_orders'::regclass
      and conname = 'purchase_orders_order_number_key'
  ) then
    alter table public.purchase_orders drop constraint purchase_orders_order_number_key;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.purchase_orders'::regclass
      and conname = 'purchase_orders_tenant_order_number_key'
  ) then
    alter table public.purchase_orders
      add constraint purchase_orders_tenant_order_number_key unique (tenant_id, order_number);
  end if;
end $$;

commit;