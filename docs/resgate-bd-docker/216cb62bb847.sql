-- Resgatado de volume Docker orfao (esquema 216cb62bb847); NAO e migration.
-- Itens: TYPE:lote_status
-- Bancos de origem (exemplos): 6a922e3d8417/t (+0)

CREATE TYPE public.lote_status AS ENUM (
    'conferido',
    'divergencia'
);
CREATE TABLE public.lotes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid,
    numero_lote text,
    fornecedor text,
    quantidade_pedida integer,
    quantidade_inicial integer DEFAULT 0,
    quantidade_atual integer DEFAULT 0,
    nf_entrada text,
    supply_pedido_compra_id text,
    champions_pedido_id text,
    champions_item_id text,
    singu_fornecedor_id uuid,
    status public.lote_status DEFAULT 'conferido'::public.lote_status
);
