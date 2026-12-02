-- WMS-9 (etapa 206): as 6 chaves UNIQUE globais do nucleo passam a ser por tenant.
--
-- Causa raiz medida no repo (as 6 chaves seguem globais):
--   20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:40  posicoes_estoque.codigo TEXT NOT NULL UNIQUE
--   20251216155903_...:58                                        produtos.sku           TEXT NOT NULL UNIQUE
--   20251216155903_...:90                                        lotes UNIQUE(produto_id, numero_lote)
--   20251216162229_9c79ef99-3503-4fdf-ad96-34eba3110e3a.sql:44   romaneios.codigo       TEXT NOT NULL UNIQUE
--   20260512180116_3205b2c7-9a11-48f3-b9b2-e5ed6a3ae7b9.sql:12   orders.codigo          TEXT UNIQUE NOT NULL
--   20260513191534_...sql:2                                      produtos.barcode       TEXT UNIQUE
-- `grep -rn 'tenant_sku|tenant_id, sku'` = 0 linhas: nenhuma foi reescopada.
--
-- Por que RLS nao resolve: em Postgres a unicidade e avaliada ANTES da RLS, logo a RESTRICTIVE
-- `tenant_isolation` (as 6 tabelas estao na ARRAY da Fase 2, 20261122134000:54) nao reescopa nada.
-- O efeito pratico e duplo: (1) o tenant B nao consegue cadastrar um SKU que o tenant A ja usa;
-- (2) a mensagem de chave duplicada CONFIRMA ao tenant B que aquele valor existe na base de um
-- concorrente — vazamento por mensagem de erro.
--
-- Forma: um bloco DO por par, no padrao de 20261122141000_WMS9_fase3_rbac_por_tenant.sql:33-45,
-- com DROP e ADD na MESMA transacao (o bloco inteiro) — a tabela nunca fica sem unicidade.
-- O nome da constraint antiga NAO e chutado: sai de pg_constraint pelo conjunto exato de colunas,
-- porque as chaves nasceram inline (`codigo TEXT NOT NULL UNIQUE`) e o nome e gerado pelo Postgres.
--
-- `NULLS NOT DISTINCT`: 20261127090000_SEC_tenant_isolation_endurecer.sql:16-18 tornou tenant_id
-- NOT NULL em public, entao a clausula passou a ser inofensiva — nao da para provar, pelo ledger
-- (so expoe versao maxima 20261130140000), se aquela migration esta aplicada, e mantida por
-- idempotencia: com tenant_id NOT NULL ela nao muda nada.
--
-- Guarda de existencia de tabela e de coluna tenant_id em cada bloco: sem tenant_id (Fase 2 nao
-- aplicada) o bloco avisa e NAO mexe na chave, em vez de deixar a tabela sem unicidade nenhuma.
--
-- Limite conhecido: o ADD CONSTRAINT ABORTA se existir o mesmo valor em tenants diferentes.
-- Antes do apply, conferir (producao tem 1 tenant, logo o esperado e 0):
--   SELECT count(*) FROM (SELECT sku FROM public.produtos GROUP BY sku HAVING count(DISTINCT tenant_id) > 1) x;
--
-- INDICE DE BUSCA (corrigido contra o plano, medido em replay num Postgres 16.15 descartavel):
-- o plano manda conferir que `idx_produtos_sku` e `idx_produtos_barcode` sobrevivem ao DROP. Eles
-- NAO existem mais: 20260712222109_df467d81-33ae-40a6-8a68-bba66a0acf12.sql:2-3 os dropou de
-- proposito, porque eram redundantes com o indice da propria UNIQUE global. Logo hoje quem serve
-- `.eq("sku", ...)` (src/pages/Armazenamento.tsx:204, src/components/ImportExport/ImportSection.tsx:68)
-- e `.eq("barcode", ...)` (src/services/barcodeService.ts:39,:71) e o indice da constraint — e a
-- chave nova, composta por (tenant_id, <coluna>), nao atende busca pela coluna sozinha.
-- Por isso cada bloco recria um indice nao-unique na(s) coluna(s) original(is): sem ele a busca em
-- 20.860 linhas de produtos viraria sequencial. O bloco de prova no fim cobra esses indices.
--
-- NAO mexe em PK, NAO mexe na policy tenant_isolation, NAO torna tenant_id NOT NULL aqui.
-- NAO APLICADA por esta PR (apply de DDL e manual neste repo).
-- Reversao, por par: DROP CONSTRAINT <nome_novo> e ADD CONSTRAINT ... UNIQUE (<colunas>).

DO $do$
DECLARE
  r              record;
  v_rel          oid;
  v_attnums      smallint[];
  v_conname_antiga text;
  v_lista        text;
  v_col          text;
  v_nulls        text;
BEGIN
  FOR r IN
    SELECT *
    FROM (VALUES
      ('produtos',         ARRAY['sku'],                      'produtos_tenant_sku_key'),
      ('produtos',         ARRAY['barcode'],                  'produtos_tenant_barcode_key'),
      ('posicoes_estoque', ARRAY['codigo'],                   'posicoes_estoque_tenant_codigo_key'),
      ('lotes',            ARRAY['produto_id', 'numero_lote'], 'lotes_tenant_produto_numero_key'),
      ('romaneios',        ARRAY['codigo'],                   'romaneios_tenant_codigo_key'),
      ('orders',           ARRAY['codigo'],                   'orders_tenant_codigo_key')
    ) AS v(tabela, colunas, nome_novo)
  LOOP
    v_rel := to_regclass('public.' || quote_ident(r.tabela));
    IF v_rel IS NULL THEN
      RAISE NOTICE 'etapa 206: public.% nao existe; par ignorado', r.tabela;
      CONTINUE;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_attribute
      WHERE attrelid = v_rel AND attname = 'tenant_id' AND NOT attisdropped
    ) THEN
      RAISE NOTICE 'etapa 206: public.% sem coluna tenant_id (Fase 2 nao aplicada); chave mantida como esta', r.tabela;
      CONTINUE;
    END IF;

    -- Ja reescopada numa execucao anterior: nada a fazer (migration reexecutavel).
    IF EXISTS (
      SELECT 1 FROM pg_constraint WHERE conname = r.nome_novo AND conrelid = v_rel
    ) THEN
      RAISE NOTICE 'etapa 206: % ja existe; par ignorado', r.nome_novo;
      CONTINUE;
    END IF;

    SELECT array_agg(a.attnum ORDER BY x.ord) INTO v_attnums
    FROM unnest(r.colunas) WITH ORDINALITY AS x(nome_col, ord)
    JOIN pg_attribute a ON a.attrelid = v_rel AND a.attname = x.nome_col AND NOT a.attisdropped;

    IF v_attnums IS NULL OR array_length(v_attnums, 1) <> array_length(r.colunas, 1) THEN
      RAISE NOTICE 'etapa 206: public.% sem a(s) coluna(s) %; par ignorado', r.tabela, r.colunas;
      CONTINUE;
    END IF;

    -- Nome real da chave antiga, pelo conjunto exato de colunas (nasceram sem nome explicito).
    SELECT conname INTO v_conname_antiga
    FROM pg_constraint
    WHERE conrelid = v_rel AND contype = 'u' AND conkey = v_attnums
    LIMIT 1;

    IF v_conname_antiga IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT %I', r.tabela, v_conname_antiga);
      RAISE NOTICE 'etapa 206: public.% — chave global % removida', r.tabela, v_conname_antiga;
    ELSE
      RAISE NOTICE 'etapa 206: public.% sem UNIQUE global em %; so cria a por tenant', r.tabela, r.colunas;
    END IF;

    v_lista := 'tenant_id';
    FOREACH v_col IN ARRAY r.colunas LOOP
      v_lista := v_lista || ', ' || quote_ident(v_col);
    END LOOP;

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
      'ALTER TABLE public.%I ADD CONSTRAINT %I UNIQUE%s (%s)',
      r.tabela, r.nome_novo, v_nulls, v_lista);

    -- Substitui o indice que caiu com a constraint global (busca pela coluna sozinha).
    EXECUTE format(
      'CREATE INDEX IF NOT EXISTS %I ON public.%I (%s)',
      'idx_' || r.tabela || '_' || array_to_string(r.colunas, '_'),
      r.tabela,
      array_to_string(ARRAY(SELECT quote_ident(c) FROM unnest(r.colunas) AS c), ', '));
  END LOOP;
END
$do$;

-- Prova: nenhuma coluna de busca fica sem indice depois de perder a UNIQUE global.
DO $prova$
DECLARE
  r      record;
  faltou text := '';
BEGIN
  FOR r IN
    SELECT *
    FROM (VALUES
      ('produtos', 'idx_produtos_sku'),
      ('produtos', 'idx_produtos_barcode'),
      ('posicoes_estoque', 'idx_posicoes_estoque_codigo'),
      ('lotes', 'idx_lotes_produto_id_numero_lote'),
      ('romaneios', 'idx_romaneios_codigo'),
      ('orders', 'idx_orders_codigo')
    ) AS v(tabela, indice)
  LOOP
    -- Tabela ausente, ou tabela que nao entrou no bloco acima (sem tenant_id), nao e cobrada.
    CONTINUE WHEN to_regclass('public.' || quote_ident(r.tabela)) IS NULL;
    CONTINUE WHEN NOT EXISTS (
      SELECT 1 FROM pg_attribute
      WHERE attrelid = to_regclass('public.' || quote_ident(r.tabela))
        AND attname = 'tenant_id' AND NOT attisdropped
    );
    IF NOT EXISTS (
      SELECT 1 FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relkind = 'i' AND c.relname = r.indice
    ) THEN
      faltou := faltou || ' ' || r.indice;
    END IF;
  END LOOP;
  IF faltou <> '' THEN
    RAISE EXCEPTION 'etapa 206: indice de busca ausente apos o DROP da constraint:%', faltou;
  END IF;
END
$prova$;
