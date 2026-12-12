-- Etapa 287: os 5 leitores de `public.products` (tabela demo do scaffold) passam a usar `produtos`.
-- `produtos` nao tinha os ids externos usados pelo pareamento das integracoes:
--   sync_inventory (TOTVS Protheus) e sync_products (Mercado Livre) so existiam em `products`.
-- Sem essas colunas as duas acoes nao tem como ligar produto local x item do ERP/marketplace.
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS totvs_product_id text;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS ml_item_id text;

-- Id externo e unico por tenant: o mesmo codigo Protheus/MLB nao pode apontar para 2 produtos.
CREATE UNIQUE INDEX IF NOT EXISTS produtos_totvs_product_id_uidx
  ON public.produtos (tenant_id, totvs_product_id)
  WHERE totvs_product_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS produtos_ml_item_id_uidx
  ON public.produtos (tenant_id, ml_item_id)
  WHERE ml_item_id IS NOT NULL;

COMMENT ON COLUMN public.produtos.totvs_product_id IS
  'Codigo do produto no Protheus; usado pela acao sync_inventory da integration-totvs.';
COMMENT ON COLUMN public.produtos.ml_item_id IS
  'MLB id do anuncio; usado pela acao sync_products da integration-mercado-livre.';
