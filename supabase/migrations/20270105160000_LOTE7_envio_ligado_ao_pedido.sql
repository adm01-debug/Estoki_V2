-- LOTE 7 - ENVIO LIGADO AO PEDIDO (F565, que nunca foi ao banco)
--
-- Substitui 20261226095000, arquivada em _archived/2026-12-27-nunca-aplicadas.
-- As edges `create-shipment` e `shipping-label` gravam em `shipments` e `orders` colunas que nao
-- existem. As duas ainda precisam ser publicadas.
--
-- O que muda em relacao a original:
--   * nao cria a situacao `shipped` no pedido: as telas so conhecem os nomes em portugues, e o
--     pedido despachado sumiria delas. As duas edges passam a gravar `enviado`, que ja existe;
--   * nao limita os valores de `current_status`: a lista da original nao tinha `cancelado` nem os
--     nomes que as transportadoras mandam, e o cancelamento de embarque passaria a falhar;
--   * apagar um lado nao limpa o vinculo do outro.
--
-- Nada e apagado. Idempotente. Volta: estado-anterior-estoki/volta-lote7.sql (coordenacao).
set local lock_timeout = '5s';

alter table public.shipments
  add column if not exists order_id uuid,
  add column if not exists carrier_id uuid,
  add column if not exists service_type text,
  add column if not exists status text,
  add column if not exists label_data jsonb,
  add column if not exists total_weight numeric(10, 3),
  add column if not exists total_volume numeric(10, 4),
  add column if not exists shipped_at timestamptz;

alter table public.orders
  add column if not exists shipment_id uuid,
  add column if not exists tracking_number text;

do $$
begin
  if not exists (select 1 from pg_constraint
                  where conrelid = 'public.shipments'::regclass and conname = 'shipments_order_id_fkey') then
    alter table public.shipments
      add constraint shipments_order_id_fkey foreign key (order_id) references public.orders (id);
  end if;
  if not exists (select 1 from pg_constraint
                  where conrelid = 'public.orders'::regclass and conname = 'orders_shipment_id_fkey') then
    alter table public.orders
      add constraint orders_shipment_id_fkey foreign key (shipment_id) references public.shipments (id);
  end if;
end
$$;

create index if not exists idx_shipments_order_id on public.shipments (order_id);
create index if not exists idx_shipments_status on public.shipments (status);
create index if not exists idx_orders_shipment_id on public.orders (shipment_id);
