-- F562 — UNIQUE composto com coluna nullable nao impede duplicata.
--
-- Em Postgres o default de uma UNIQUE e NULLS DISTINCT: duas linhas com NULL na mesma
-- posicao da chave nao colidem. Nas tres constraints do dominio que dependem de coluna
-- nullable isso desliga a chave justamente no caso previsto pelo produto.
--
-- Situacao medida no baseline (00000000000000_baseline_public.sql):
--   (1) estoque_posicao              -> JA usa UNIQUE NULLS NOT DISTINCT (linha 7787). Nada a fazer.
--   (2) inventario_contagens         -> UNIQUE (...) simples na linha 7915; produto_id e lote_id
--                                      sao nullable. E o que esta migration corrige.
--   (3) reorder_suggestions          -> uq_reorder_tenant_product (tenant_id, product_id) na
--                                      linha 8579; tenant_id e NOT NULL (default effective_tenant_id())
--                                      e o upsert do reorder-check usa onConflict:"tenant_id,product_id".
--                                      product_id nullable faria cada execucao do cron criar uma
--                                      linha nova para o mesmo produto. Corrigido aqui como NULLS
--                                      NOT DISTINCT (mais seguro que NOT NULL: nao quebra o cron
--                                      nem linhas legadas sem produto).
--
-- Impacto no negocio hoje: a mesma posicao pode ser contada duas vezes no mesmo ciclo. Os
-- contadores do ciclo (total_contagens, acuracidade) passam a contar a mesma posicao duas vezes
-- e o indicador de acuracidade de inventario sai errado; no reorder, sugestao de compra e
-- duplicada a cada rodada do cron.

-- (2) inventario_contagens -------------------------------------------------------------
-- A chave e (ciclo_id, posicao_id, produto_id, lote_id). Nenhuma RPC do banco escreve nesta
-- tabela e nenhum codigo usa onConflict apontando para esta constraint (conferido em
-- src/hooks/useInventarioCiclico, src/hooks/useInventoryCount, src/features/inventory e
-- supabase/functions/{cycle-count,reports}), entao trocar a constraint nao quebra chamador.
--
-- Nao recriamos a constraint: trocamos por um indice unico equivalente. `ALTER TABLE ... ADD
-- CONSTRAINT` nao aceita a clausula NULLS NOT DISTINCT, e o indice unico serve igualmente ao
-- ON CONFLICT (nada aponta para ela hoje) e a nova regra e aplicada ja na criacao.
ALTER TABLE public.inventario_contagens
  DROP CONSTRAINT IF EXISTS inventario_contagens_ciclo_id_posicao_id_produto_id_lote_id_key;
DROP INDEX IF EXISTS public.inventario_contagens_ciclo_id_posicao_id_produto_id_lote_id_key;

-- Limpa duplicata herdada antes de criar a regra nova. Mantem a linha mais completa: a que
-- ja foi contada/recontada e, no empate, a mais recente. Perder a duplicata nao perde dado:
-- as colunas que importam (quantidade_contada, data_contagem, contado_por) sao copiadas para
-- a linha mantida quando esta estiver vazia.
DO $dedup$
DECLARE
  v_grupo record;
  v_manter uuid;
BEGIN
  FOR v_grupo IN
    SELECT ciclo_id, posicao_id, produto_id, lote_id, count(*) AS qtd
      FROM public.inventario_contagens
     GROUP BY ciclo_id, posicao_id, produto_id, lote_id
    HAVING count(*) > 1
  LOOP
    SELECT id INTO v_manter
      FROM public.inventario_contagens
     WHERE ciclo_id = v_grupo.ciclo_id
       AND posicao_id = v_grupo.posicao_id
       AND produto_id IS NOT DISTINCT FROM v_grupo.produto_id
       AND lote_id IS NOT DISTINCT FROM v_grupo.lote_id
     ORDER BY (quantidade_contada IS NOT NULL) DESC, updated_at DESC, created_at DESC, id
     LIMIT 1;

    UPDATE public.inventario_contagens AS manter
       SET quantidade_contada = coalesce(manter.quantidade_contada, preencher.quantidade_contada),
           data_contagem      = coalesce(manter.data_contagem, preencher.data_contagem),
           contado_por        = coalesce(manter.contado_por, preencher.contado_por),
           observacoes        = coalesce(manter.observacoes, preencher.observacoes),
           updated_at         = now()
      FROM (
        SELECT quantidade_contada, data_contagem, contado_por, observacoes
          FROM public.inventario_contagens
         WHERE ciclo_id = v_grupo.ciclo_id
           AND posicao_id = v_grupo.posicao_id
           AND produto_id IS NOT DISTINCT FROM v_grupo.produto_id
           AND lote_id IS NOT DISTINCT FROM v_grupo.lote_id
           AND quantidade_contada IS NOT NULL
         ORDER BY updated_at DESC
         LIMIT 1
      ) AS preencher
     WHERE manter.id = v_manter;

    DELETE FROM public.inventario_contagens
     WHERE ciclo_id = v_grupo.ciclo_id
       AND posicao_id = v_grupo.posicao_id
       AND produto_id IS NOT DISTINCT FROM v_grupo.produto_id
       AND lote_id IS NOT DISTINCT FROM v_grupo.lote_id
       AND id <> v_manter;
  END LOOP;
END
$dedup$;

CREATE UNIQUE INDEX IF NOT EXISTS inventario_contagens_ciclo_pos_prod_lote_uidx
  ON public.inventario_contagens (ciclo_id, posicao_id, produto_id, lote_id)
  NULLS NOT DISTINCT;

-- (3) reorder_suggestions --------------------------------------------------------------
ALTER TABLE public.reorder_suggestions
  DROP CONSTRAINT IF EXISTS uq_reorder_tenant_product;
DROP INDEX IF EXISTS public.uq_reorder_tenant_product;

CREATE UNIQUE INDEX IF NOT EXISTS uq_reorder_tenant_product_uidx
  ON public.reorder_suggestions (tenant_id, product_id)
  NULLS NOT DISTINCT;

-- Prova: nenhuma constraint UNIQUE sobrando pode ser NULLS DISTINCT em tabela cuja chave
-- tem coluna nullable. `estoque_posicao` ja usa NULLS NOT DISTINCT e deve continuar assim;
-- o que nao pode existir e UNIQUE simples nas tabelas de estoque/inventario/reorder.
DO $prova$
DECLARE
  v_sobrando text;
BEGIN
  SELECT string_agg(t.relname || '.' || c.conname, ', ') INTO v_sobrando
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
   WHERE c.contype = 'u'
     AND t.relname IN ('inventario_contagens', 'reorder_suggestions', 'estoque_posicao')
     AND pg_get_constraintdef(c.oid) NOT ILIKE '%NULLS NOT DISTINCT%';

  IF v_sobrando IS NOT NULL THEN
    RAISE EXCEPTION 'F562: constraint UNIQUE simples (NULLS DISTINCT) sobrando: %', v_sobrando;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
     WHERE schemaname = 'public'
       AND indexname = 'inventario_contagens_ciclo_pos_prod_lote_uidx'
  ) THEN
    RAISE EXCEPTION 'F562: indice unico de inventario_contagens nao foi criado';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
     WHERE schemaname = 'public'
       AND indexname = 'uq_reorder_tenant_product_uidx'
  ) THEN
    RAISE EXCEPTION 'F562: indice unico de reorder_suggestions nao foi criado';
  END IF;
END
$prova$;

COMMENT ON INDEX public.inventario_contagens_ciclo_pos_prod_lote_uidx IS
  'F562: a mesma posicao nao pode ser contada duas vezes no mesmo ciclo, inclusive quando produto_id/lote_id sao NULL (NULLS NOT DISTINCT).';
COMMENT ON INDEX public.uq_reorder_tenant_product_uidx IS
  'F562: uma sugestao de compra por produto e tenant, inclusive para produto NULL, senao o cron do reorder-check duplica a linha a cada execucao (NULLS NOT DISTINCT).';