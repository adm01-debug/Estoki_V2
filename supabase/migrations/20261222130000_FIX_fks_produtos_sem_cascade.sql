-- =============================================================================
-- Item 085 da triagem de 10/12 — duas FKs para `produtos` apagavam dado em
-- cascata. Medido em produção (14/12/2026) em `pg_constraint` com
-- `confrelid = 'public.produtos'::regclass`: 25 FKs apontam para `produtos`,
-- 23 delas já são NO ACTION/RESTRICT/SET NULL e apenas 2 são CASCADE:
--
--   * `public.reorder_suggestions.product_id`    (10 linhas hoje)
--   * `public.serial_numbers.produto_id`         (25 linhas hoje)
--
-- Com CASCADE, apagar um produto apagava em silêncio os números de série
-- (que são a rastreabilidade exigida) e as sugestões de reposição. A regra que
-- as outras 23 FKs já seguem neste banco é a oposta: produto com histórico não
-- sai. RESTRICT devolve o erro para quem tentar apagar, e quem quiser limpar
-- exclui o filho primeiro, de propósito.
--
-- Não há efeito sobre SELECT/INSERT/UPDATE: só muda o comportamento do DELETE
-- em `produtos`. Idempotente (drop + add), seguro em replay.
-- =============================================================================

-- 1. reorder_suggestions.product_id --------------------------------------------------
ALTER TABLE public.reorder_suggestions
  DROP CONSTRAINT IF EXISTS reorder_suggestions_product_id_fkey;

ALTER TABLE public.reorder_suggestions
  ADD CONSTRAINT reorder_suggestions_product_id_fkey
  FOREIGN KEY (product_id) REFERENCES public.produtos(id) ON DELETE RESTRICT;

-- 2. serial_numbers.produto_id -------------------------------------------------------
ALTER TABLE public.serial_numbers
  DROP CONSTRAINT IF EXISTS serial_numbers_produto_id_fkey;

ALTER TABLE public.serial_numbers
  ADD CONSTRAINT serial_numbers_produto_id_fkey
  FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE RESTRICT;

COMMENT ON CONSTRAINT reorder_suggestions_product_id_fkey ON public.reorder_suggestions IS
  'RESTRICT (item 085): apagar produto não pode varrer a lista de reposição; exclua a sugestão antes, de propósito.';
COMMENT ON CONSTRAINT serial_numbers_produto_id_fkey ON public.serial_numbers IS
  'RESTRICT (item 085): número de série é rastreabilidade; produto com série não é apagável.';