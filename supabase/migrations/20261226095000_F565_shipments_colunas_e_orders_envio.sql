-- F565: as edges de envio ja escrevem colunas que nao existem.
--
--   shipping-label  -> shipments(order_id, carrier_id, service_type, status, label_data,
--                                 total_weight, total_volume)
--   create-shipment -> shipments(order_id, status, shipped_at)
--   ambas           -> orders(status, shipment_id, tracking_number)
--
-- public.shipments so tem tracking_number/carrier/current_status/tracking_events/... e
-- public.orders nao tem shipment_id nem tracking_number: o INSERT e o UPDATE das duas edges
-- falham no Postgres (coluna inexistente) mesmo que a edge esteja publicada.
--
-- Correcao: acrescenta as colunas (nada e removido), da CHECK em current_status e liga
-- shipment_id/tracking_number em orders para a jornada ordem -> envio -> rastreio fechar
-- so com nosso banco, sem depender do CRM externo.

ALTER TABLE public.shipments
  ADD COLUMN IF NOT EXISTS order_id uuid,
  ADD COLUMN IF NOT EXISTS carrier_id uuid,
  ADD COLUMN IF NOT EXISTS service_type text,
  ADD COLUMN IF NOT EXISTS status text,
  ADD COLUMN IF NOT EXISTS label_data jsonb,
  ADD COLUMN IF NOT EXISTS total_weight numeric(10, 3),
  ADD COLUMN IF NOT EXISTS total_volume numeric(10, 4),
  ADD COLUMN IF NOT EXISTS shipped_at timestamp with time zone;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS shipment_id uuid,
  ADD COLUMN IF NOT EXISTS tracking_number text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'shipments_order_id_fkey'
      AND conrelid = 'public.shipments'::regclass
  ) THEN
    ALTER TABLE public.shipments
      ADD CONSTRAINT shipments_order_id_fkey
      FOREIGN KEY (order_id) REFERENCES public.orders (id) ON DELETE SET NULL NOT VALID;
    ALTER TABLE public.shipments VALIDATE CONSTRAINT shipments_order_id_fkey;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'orders_shipment_id_fkey'
      AND conrelid = 'public.orders'::regclass
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_shipment_id_fkey
      FOREIGN KEY (shipment_id) REFERENCES public.shipments (id) ON DELETE SET NULL NOT VALID;
    ALTER TABLE public.orders VALIDATE CONSTRAINT orders_shipment_id_fkey;
  END IF;

  -- current_status era TEXT livre: relatorio e rastreio comparavam com strings que ninguem
  -- validava. Mantem os valores ja usados pelas edges e libera nulo (envio sem rastreio ainda).
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'shipments_current_status_check'
      AND conrelid = 'public.shipments'::regclass
  ) THEN
    ALTER TABLE public.shipments
      ADD CONSTRAINT shipments_current_status_check
      CHECK (
        current_status IS NULL
        OR current_status IN (
          'created',
          'label_generated',
          'shipped',
          'in_transit',
          'out_for_delivery',
          'delivered',
          'returned',
          'canceled',
          'exception'
        )
      ) NOT VALID;
    ALTER TABLE public.shipments VALIDATE CONSTRAINT shipments_current_status_check;
  END IF;
END;
$$;

-- As edges gravam `status` em shipments e `status` em orders como text livre; o default do
-- banco e o enum order_status. Nada a fazer no tipo, apenas garantir que o valor 'shipped'
-- usado por elas exista no enum (quando a coluna for o enum).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'order_status' AND e.enumlabel = 'shipped'
  ) THEN
    ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'shipped';
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS idx_shipments_order_id ON public.shipments (order_id);
CREATE INDEX IF NOT EXISTS idx_shipments_status ON public.shipments (status);
CREATE INDEX IF NOT EXISTS idx_orders_shipment_id ON public.orders (shipment_id);
