-- F235 item 5 - RASTREIO QUE FUNCIONA NO SCHEMA REAL
--
-- As edges `create-shipment` e `shipping-label` gravam em `shipments` (order_id, carrier_id, status,
-- label_data, shipped_at, service_type, total_weight, total_volume) e em `orders` (shipment_id,
-- tracking_number). Nenhuma dessas colunas existe no banco de producao - conferido em 27/12/2026
-- pelo catalogo (`information_schema.columns` voltou zero linhas). A migration 20270105160000
-- (LOTE7) criaria o vinculo `orders.shipment_id`, mas o schema real liga a remessa pelo lado do
-- romaneio: `romaneio_itens.lote_id` -> `lotes.pedido_compra` = `orders.codigo`. Isso e o que a
-- tela de romaneio usa (useRastreioDoRomaneio).
--
-- O que esta migration faz:
--   * `shipments.romaneio_item_id`: liga a remessa a parada exata que ela atende (a chave que as
--     telas ja usam);
--   * `shipments.rastreio` e `shipments.transportadora`: os dois campos que a tela e o romaneio
--     mostram, com nome em portugues igual ao resto do WMS;
--   * `shipments.order_id`: mantido porque e por ele que os avisos do Loggi chegam; e derivado do
--     lote quando a edge recebe o pedido, nunca digitado;
--   * `orders.shipment_id` e `orders.tracking_number`: atalho de leitura para a tela de pedido.
--
-- Nada e apagado. Idempotente. Indices com `if not exists`.
set local lock_timeout = '5s';

alter table public.shipments
  add column if not exists order_id uuid,
  add column if not exists romaneio_item_id uuid,
  add column if not exists carrier_id uuid,
  add column if not exists service_type text,
  add column if not exists status text,
  add column if not exists label_data jsonb,
  add column if not exists total_weight numeric(10, 3),
  add column if not exists total_volume numeric(10, 4),
  add column if not exists shipped_at timestamptz,
  add column if not exists transportadora text,
  add column if not exists rastreio text;

alter table public.orders
  add column if not exists shipment_id uuid,
  add column if not exists tracking_number text;

do $$
begin
  if not exists (select 1 from pg_constraint
                  where conrelid = 'public.shipments'::regclass and conname = 'shipments_order_id_fkey') then
    alter table public.shipments
      add constraint shipments_order_id_fkey foreign key (order_id) references public.orders (id)
      on delete set null;
  end if;

  if not exists (select 1 from pg_constraint
                  where conrelid = 'public.shipments'::regclass and conname = 'shipments_romaneio_item_id_fkey') then
    -- Apagar a parada do romaneio nao leva a remessa junto: a remessa ja saiu para a transportadora
    -- e precisa continuar no historico.
    alter table public.shipments
      add constraint shipments_romaneio_item_id_fkey
      foreign key (romaneio_item_id) references public.romaneio_itens (id) on delete set null;
  end if;

  if not exists (select 1 from pg_constraint
                  where conrelid = 'public.orders'::regclass and conname = 'orders_shipment_id_fkey') then
    alter table public.orders
      add constraint orders_shipment_id_fkey foreign key (shipment_id) references public.shipments (id)
      on delete set null;
  end if;
end
$$;

create index if not exists idx_shipments_order_id on public.shipments (order_id);
create index if not exists idx_shipments_romaneio_item_id on public.shipments (romaneio_item_id);
create index if not exists idx_shipments_status on public.shipments (status);
create index if not exists idx_orders_shipment_id on public.orders (shipment_id);

-- Uma remessa por parada de romaneio: despachar duas vezes o mesmo item nao pode gerar dois
-- rastreios para o cliente.
create unique index if not exists uq_shipments_romaneio_item
  on public.shipments (romaneio_item_id) where romaneio_item_id is not null;

-- Mantem `transportadora`/`rastreio` e as colunas antigas em sincronia: a edge do Loggi escreve
-- `carrier`/`tracking_number` (nome do kit de eventos), a tela le os nomes em portugues.
create or replace function public.fn_shipments_espelhar_rastreio()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.transportadora is null then new.transportadora := new.carrier; end if;
  if new.carrier is null then new.carrier := new.transportadora; end if;
  if new.rastreio is null then new.rastreio := new.tracking_number; end if;
  if new.tracking_number is null then new.tracking_number := new.rastreio; end if;
  return new;
end
$$;

drop trigger if exists tr_shipments_espelhar_rastreio on public.shipments;
create trigger tr_shipments_espelhar_rastreio
  before insert or update on public.shipments
  for each row execute function public.fn_shipments_espelhar_rastreio();

-- Ao gravar o vinculo, refletir no pedido para a tela de pedido nao precisar de outro join.
create or replace function public.fn_shipments_refletir_no_pedido()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.order_id is null then
    return new;
  end if;

  update public.orders
     set shipment_id = new.id,
         tracking_number = coalesce(new.rastreio, new.tracking_number, tracking_number)
   where id = new.order_id;

  return new;
end
$$;

drop trigger if exists tr_shipments_refletir_no_pedido on public.shipments;
create trigger tr_shipments_refletir_no_pedido
  after insert or update of order_id, rastreio, tracking_number, transportadora, carrier on public.shipments
  for each row execute function public.fn_shipments_refletir_no_pedido();

-- Resolve a parada do romaneio a partir do pedido: a edge recebe `order_id` ou o codigo do pedido e
-- devolve o `romaneio_item_id` do lote mais recente que ainda nao tem remessa.
create or replace function public.fn_romaneio_item_do_pedido(p_order_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select ri.id
    from public.romaneio_itens ri
    join public.lotes l on l.id = ri.lote_id
    join public.orders o on o.codigo = l.pedido_compra
    left join public.shipments s on s.romaneio_item_id = ri.id
   where o.id = p_order_id
     and s.id is null
   order by ri.created_at desc
   limit 1;
$$;

revoke all on function public.fn_romaneio_item_do_pedido(uuid) from public, anon, authenticated;
grant execute on function public.fn_romaneio_item_do_pedido(uuid) to service_role;