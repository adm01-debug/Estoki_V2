-- SEC: fecha em public.inventory_counts / public.inventory_count_items o MESMO padrao que a PR #514
-- fechou em public.pagamentos — policy de leitura aberta + ACL de anon.
--
-- Varredura feita no repo (nao presumida):
--   grep -rn -iE 'create policy' supabase/migrations/*.sql | grep -i 'for select' | grep -i 'using (true'
-- devolve 25 linhas. Descontando (a) as tabelas que a Fase 2 cobre com a RESTRICTIVE
-- `tenant_isolation` (20261122134000:54) e (b) entity_versions, ja fechada em
-- 20261127200000_WMS_entity_versions.sql:45-69 (restrictive + `revoke all ... from anon`), sobram
-- DUAS tabelas com policy que vale para o papel `anon`:
--
--   20240115000003_inventory_counts.sql:39  "Users can view counts"      FOR SELECT USING (true)
--   20240115000003_inventory_counts.sql:40  "Users can view count items" FOR SELECT USING (true)
--
-- Policy SEM clausula `TO` vale para PUBLIC, e no Supabase PUBLIC inclui `anon`. Como o DML de anon
-- foi revogado em 20261126180000_SEC_revoke_anon_dml.sql mas o SELECT NAO (aquele bloco revoga
-- insert/update/delete/truncate/references/trigger, :21), a leitura com a chave publica do site
-- — que vai no bundle, AGENTS.md: "VITE_* entra no bundle e e publico" — continua permitida:
-- contagem de inventario, divergencia por produto e quem contou.
--
-- A segunda policy de cada tabela tambem vale para PUBLIC:
--   20240117_inventory_count.sql:42-47  "Authenticated users can manage counts" FOR ALL
--     USING (auth.role() = 'authenticated')
-- Aqui o predicado ja barra anon de fato; a recriacao com `TO authenticated` so alinha o papel
-- declarado ao predicado e tira a linha da lista de pendencias de 20261127230000.
--
-- Nenhuma das duas tabelas tem tenant_id (nao estao na ARRAY da Fase 2) — o isolamento por tenant
-- delas fica FORA deste escopo, junto das outras 9 da etapa 071.
--
-- Risco de quebrar o app: zero medido. `grep -rn 'inventory_counts|inventory_count_items' src
-- supabase/functions` (fora de types.ts) = 0 ocorrencias: nenhuma tela e nenhuma edge le essas
-- tabelas hoje. `authenticated` nao perde nada.
--
-- NAO APLICADA por esta PR (apply de DDL e manual neste repo).
-- Reversao: recriar as policies antigas sem a clausula TO.

DO $$
BEGIN
  IF to_regclass('public.inventory_counts') IS NULL THEN
    RAISE NOTICE 'public.inventory_counts nao existe; nada a fechar';
    RETURN;
  END IF;

  DROP POLICY IF EXISTS "Users can view counts" ON public.inventory_counts;
  DROP POLICY IF EXISTS "Authenticated users can manage counts" ON public.inventory_counts;
  -- DROP do nome novo antes do CREATE: migration tem de ser reexecutavel.
  DROP POLICY IF EXISTS inventory_counts_leitura ON public.inventory_counts;
  DROP POLICY IF EXISTS inventory_counts_gestao ON public.inventory_counts;

  EXECUTE 'CREATE POLICY inventory_counts_leitura ON public.inventory_counts
             FOR SELECT TO authenticated USING (true)';
  EXECUTE 'CREATE POLICY inventory_counts_gestao ON public.inventory_counts
             FOR ALL TO authenticated USING (true) WITH CHECK (true)';

  REVOKE ALL ON public.inventory_counts FROM anon;
END $$;

DO $$
BEGIN
  IF to_regclass('public.inventory_count_items') IS NULL THEN
    RAISE NOTICE 'public.inventory_count_items nao existe; nada a fechar';
    RETURN;
  END IF;

  DROP POLICY IF EXISTS "Users can view count items" ON public.inventory_count_items;
  DROP POLICY IF EXISTS "Authenticated users can manage count items" ON public.inventory_count_items;
  DROP POLICY IF EXISTS inventory_count_items_leitura ON public.inventory_count_items;
  DROP POLICY IF EXISTS inventory_count_items_gestao ON public.inventory_count_items;

  EXECUTE 'CREATE POLICY inventory_count_items_leitura ON public.inventory_count_items
             FOR SELECT TO authenticated USING (true)';
  EXECUTE 'CREATE POLICY inventory_count_items_gestao ON public.inventory_count_items
             FOR ALL TO authenticated USING (true) WITH CHECK (true)';

  REVOKE ALL ON public.inventory_count_items FROM anon;
END $$;

-- Prova: nenhuma das duas tabelas pode manter SELECT para anon depois desta migration.
DO $prova$
DECLARE
  restou text;
BEGIN
  SELECT string_agg(nome, ', ' ORDER BY nome) INTO restou
  FROM (
    SELECT c.oid::regclass::text AS nome
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname IN ('inventory_counts', 'inventory_count_items')
      AND has_table_privilege('anon', c.oid, 'SELECT')
  ) t;
  IF restou IS NOT NULL THEN
    RAISE EXCEPTION 'anon ainda le: %', restou;
  END IF;
END
$prova$;
