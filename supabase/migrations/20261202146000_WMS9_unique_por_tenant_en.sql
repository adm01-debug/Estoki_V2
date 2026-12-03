-- WMS-9 (etapa 219): as 4 chaves UNIQUE globais das tabelas em ingles passam a ser por tenant.
--
-- Depende da etapa 206 (mesma mecanica) e da etapa 071: `products` so tem tenant_id depois de
-- 20261202131000_WMS9_products_tenant_isolation.sql — por isso o bloco abaixo checa a coluna e
-- avisa em vez de falhar.
--
-- Causa raiz medida no repo (as 4 seguem globais):
--   20260522135907_d6535911-4dd9-4eed-9112-efc0ed8e5940.sql:6   products.sku             TEXT UNIQUE NOT NULL
--   20260522135907_...:42                                        receivings.receiving_number TEXT UNIQUE NOT NULL
--   20260522135907_...:72                                        inventory_lots.batch_number TEXT UNIQUE NOT NULL
--   20261121090000_EST01_stock-alert-backbone.sql:42             CONSTRAINT uq_reorder_product UNIQUE (product_id)
-- Nenhuma reescopada: `grep NULLS NOT DISTINCT` nao retorna esses arquivos.
--
-- Mesmo motivo da 206: unicidade e avaliada antes da RLS, logo a RESTRICTIVE tenant_isolation nao
-- reescopa nada e a mensagem de chave duplicada vaza a existencia do valor em outro tenant.
--
-- O UNICO nome conhecido e `uq_reorder_product` (nome explicito na migration); os outros 3 nasceram
-- inline e tem nome gerado pelo Postgres, por isso saem de pg_constraint pelo conjunto de colunas.
--
-- ATENCAO A ORDEM NO APPLY (a parte que pode parar a operacao):
--   1. aplicar esta migration;
--   2. SO DEPOIS redeployar `reorder-check` (`npx supabase functions deploy reorder-check`).
-- A edge function esta PUBLICADA em producao e o deploy e manual. O upsert dela passou nesta PR de
-- `{ onConflict: "product_id" }` para `{ onConflict: "tenant_id,product_id" }`
-- (supabase/functions/reorder-check/index.ts:61): redeployar ANTES do apply faz o upsert apontar
-- para uma chave que ainda nao existe (42P10); nao trocar o onConflict depois do apply faz a
-- geracao de sugestao INSERIR duplicata por produto em vez de atualizar. `reorder-check` e
-- disparada por cron, logo o erro aparece sozinho.
--
-- Linhas em producao: products 21, inventory_lots 5, reorder_suggestions 1, receivings 0.
-- NAO APLICADA por esta PR (apply de DDL e manual neste repo).
-- Reversao, por par: DROP CONSTRAINT <nome_novo> e ADD CONSTRAINT ... UNIQUE (<coluna>).

DO $do$
DECLARE
  r              record;
  v_rel          oid;
  v_attnums      smallint[];
  v_conname_antiga text;
  v_nulls        text;
BEGIN
  FOR r IN
    SELECT *
    FROM (VALUES
      ('products',            'sku',              'products_tenant_sku_key',             NULL),
      ('receivings',          'receiving_number', 'receivings_tenant_number_key',        NULL),
      ('inventory_lots',      'batch_number',     'inventory_lots_tenant_batch_key',     NULL),
      ('reorder_suggestions', 'product_id',       'uq_reorder_tenant_product',           'uq_reorder_product')
    ) AS v(tabela, coluna, nome_novo, nome_antigo_conhecido)
  LOOP
    v_rel := to_regclass('public.' || quote_ident(r.tabela));
    IF v_rel IS NULL THEN
      RAISE NOTICE 'etapa 219: public.% nao existe; par ignorado', r.tabela;
      CONTINUE;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_attribute
      WHERE attrelid = v_rel AND attname = 'tenant_id' AND NOT attisdropped
    ) THEN
      RAISE NOTICE 'etapa 219: public.% sem coluna tenant_id (aplique a etapa 071 primeiro); chave mantida', r.tabela;
      CONTINUE;
    END IF;

    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = r.nome_novo AND conrelid = v_rel) THEN
      RAISE NOTICE 'etapa 219: % ja existe; par ignorado', r.nome_novo;
      CONTINUE;
    END IF;

    SELECT array_agg(a.attnum) INTO v_attnums
    FROM pg_attribute a
    WHERE a.attrelid = v_rel AND a.attname = r.coluna AND NOT a.attisdropped;

    IF v_attnums IS NULL THEN
      RAISE NOTICE 'etapa 219: public.% sem a coluna %; par ignorado', r.tabela, r.coluna;
      CONTINUE;
    END IF;

    -- Nome explicito quando existe; senao, pelo conjunto de colunas.
    SELECT conname INTO v_conname_antiga
    FROM pg_constraint
    WHERE conrelid = v_rel
      AND contype = 'u'
      AND (conname = r.nome_antigo_conhecido OR conkey = v_attnums)
    ORDER BY (conname = r.nome_antigo_conhecido) DESC
    LIMIT 1;

    IF v_conname_antiga IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT %I', r.tabela, v_conname_antiga);
      RAISE NOTICE 'etapa 219: public.% — chave global % removida', r.tabela, v_conname_antiga;
    ELSE
      RAISE NOTICE 'etapa 219: public.% sem UNIQUE global em %; so cria a por tenant', r.tabela, r.coluna;
    END IF;

    -- NULLS NOT DISTINCT so quando TODA coluna da chave (tenant_id incluso) e NOT NULL. Em coluna
    -- opcional ele proibe duas linhas sem valor no mesmo tenant e o ADD CONSTRAINT ABORTA: medido
    -- em producao (ookjbflsnoefnsixrspc, 02/12/2026) produtos.barcode tem 20888 linhas com NULL
    -- num mesmo tenant_id, e reorder_suggestions.product_id tambem e nullable. Com a chave antiga
    -- (NULLS DISTINCT por padrao) isso era permitido, entao a nova nasce com a mesma semantica e
    -- fica estritamente mais estreita que a global que substitui -- logo nunca aborta.
    SELECT CASE WHEN bool_and(a.attnotnull) THEN ' NULLS NOT DISTINCT' ELSE '' END
      INTO v_nulls
      FROM pg_attribute a
     WHERE a.attrelid = v_rel
       AND NOT a.attisdropped
       AND (a.attnum = ANY (v_attnums) OR a.attname = 'tenant_id');

    EXECUTE format(
      'ALTER TABLE public.%I ADD CONSTRAINT %I UNIQUE%s (tenant_id, %I)',
      r.tabela, r.nome_novo, v_nulls, r.coluna);

    -- Substitui o indice que caiu com a constraint global: a chave nova comeca em tenant_id e nao
    -- atende busca pela coluna sozinha (ex.: `products.sku`, lido por 8 edge functions).
    EXECUTE format(
      'CREATE INDEX IF NOT EXISTS %I ON public.%I (%I)',
      'idx_' || r.tabela || '_' || r.coluna, r.tabela, r.coluna);
  END LOOP;
END
$do$;
