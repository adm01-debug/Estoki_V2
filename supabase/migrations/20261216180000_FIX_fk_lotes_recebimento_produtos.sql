-- A tabela legada `products` (21 linhas de seed, zero ids em comum com `produtos`) ainda era
-- destino de FK em duas tabelas do estoque. Medido em producao em 12/12/2026:
--   * inventory_lots: 5 linhas, TODAS com product_id de `products` (0 apontando para o catalogo real);
--   * receiving_items: 0 linhas — todo INSERT com id de `produtos` viola a FK antiga e aborta,
--     ou seja o registro de recebimento nunca conseguiu gravar (mesmo defeito que SEC174
--     corrigiu em stock_movements, que tambem estava com 0 linhas).
-- `product_id` e nullable nas duas tabelas, entao o vinculo invalido vira NULL em vez de
-- apagar lote/recebimento. ON DELETE SET NULL: produto fora do catalogo nao leva junto historico.

UPDATE public.inventory_lots AS l
SET product_id = NULL
WHERE l.product_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.produtos AS p WHERE p.id = l.product_id);

UPDATE public.receiving_items AS r
SET product_id = NULL
WHERE r.product_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.produtos AS p WHERE p.id = r.product_id);

ALTER TABLE public.inventory_lots DROP CONSTRAINT IF EXISTS inventory_lots_product_id_fkey;
ALTER TABLE public.inventory_lots
  ADD CONSTRAINT inventory_lots_product_id_fkey
  FOREIGN KEY (product_id) REFERENCES public.produtos(id) ON DELETE SET NULL;

ALTER TABLE public.receiving_items DROP CONSTRAINT IF EXISTS receiving_items_product_id_fkey;
ALTER TABLE public.receiving_items
  ADD CONSTRAINT receiving_items_product_id_fkey
  FOREIGN KEY (product_id) REFERENCES public.produtos(id) ON DELETE SET NULL;

-- Verificacao esperada apos aplicar:
--   select conrelid::regclass::text, pg_get_constraintdef(oid) from pg_constraint
--    where contype='f' and confrelid='public.products'::regclass;   -- 0 linhas
--   select count(*) from inventory_lots where product_id is not null
--     and not exists (select 1 from produtos p where p.id = product_id);  -- 0