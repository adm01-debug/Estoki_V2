-- Etapa 287: `reorder_suggestions` nao tinha FK para `produtos`, entao apagar um produto
-- deixava a sugestao de reposicao pendurada em `pending` e a tela AutomacoesPage (que le a
-- tabela direto, sem join) mostrava item fantasma para o comprador.
-- Medido em producao em 12/12/2026: 11 linhas, 1 orfa (`TEST-SKU-001`, cujo product_id so
-- existe na tabela legada `products`, 21 linhas — o produto saiu do catalogo real em 05/12).
--
-- 1) limpa as orfas (sem isso o ADD CONSTRAINT falha);
-- 2) cria a FK com ON DELETE CASCADE — sugestao de reposicao e dado derivado do produto,
--    nao historico: produto fora do catalogo nao tem o que repor.
-- Idempotente: a segunda execucao nao apaga nada nem recria a constraint.

DELETE FROM public.reorder_suggestions AS s
WHERE s.product_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.produtos AS p WHERE p.id = s.product_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.reorder_suggestions'::regclass
      AND conname = 'reorder_suggestions_product_id_fkey'
  ) THEN
    ALTER TABLE public.reorder_suggestions
      ADD CONSTRAINT reorder_suggestions_product_id_fkey
      FOREIGN KEY (product_id) REFERENCES public.produtos(id) ON DELETE CASCADE;
  END IF;
END;
$$;

-- Verificacao esperada apos aplicar (RLS nao se aplica: migration roda como owner, FORCE RLS desligado):
--   select count(*) from reorder_suggestions s
--    where s.product_id is not null
--      and not exists (select 1 from produtos p where p.id = s.product_id);  -- 0
--   select pg_get_constraintdef(oid) from pg_constraint
--    where conrelid = 'public.reorder_suggestions'::regclass
--      and conname = 'reorder_suggestions_product_id_fkey';                  -- FK ... ON DELETE CASCADE