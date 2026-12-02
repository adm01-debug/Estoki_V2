-- SEC: tira de `anon` a escrita em public.pagamentos (e em qualquer tabela nova que tenha
-- herdado o GRANT padrao), fecha a leitura cruzada entre tenants na mesma tabela e corta a
-- causa raiz, para a proxima tabela nao repetir o problema.
--
-- POR QUE, medido em PRODUCAO (ookjbflsnoefnsixrspc) em 02/12/2026 pela Management API:
--
-- 1. `scripts/db-audit/aplicar-pendentes.mjs` (MODO=ler) apontou DUAS migrations de seguranca
--    como PENDENTE, e as duas tinham a MESMA causa: a tabela `pagamentos`, criada depois delas
--    por 20261130140000_UI_pagamentos_registro.sql.
--
--      PENDENTE  20261126180000_SEC_revoke_anon_dml.sql
--      PENDENTE  20261127090000_SEC_tenant_isolation_endurecer.sql
--
--    Nenhuma das duas "deixou de ser aplicada": as duas rodaram, e uma tabela criada depois
--    quebrou a invariante que elas estabeleceram. `produtos` esta com `anon=rm/postgres` (o loop
--    de revoke passou por la); `pagamentos` esta com `anon=arwdDxtm/postgres`.
--
-- 2. A ACL de `pagamentos` NAO vem da migration que a criou: ela nao tem um unico GRANT para
--    `anon` (`grep -nE 'grant|revoke' supabase/migrations/20261130140000_*.sql` devolve apenas
--    `GRANT SELECT ... TO authenticated` e `GRANT ALL ... TO service_role`). Vem do
--    ALTER DEFAULT PRIVILEGES do proprio projeto Supabase, que concede tudo a `anon` em cada
--    tabela nova do schema `public`. Logo o problema volta na proxima tabela, e por isso esta
--    migration mexe tambem no default (bloco 4).
--
-- 3. Exposicao real hoje: `relrowsecurity = true` e `anon` nao tem policy nenhuma em
--    `pagamentos`, entao a RLS ja barra. E divida de profundidade, nao incidente -- a tabela tem
--    0 linhas (`select count(*) from public.pagamentos` = 0). O que NAO e defensivo e o item 4
--    abaixo: `pagamentos_leitura_autenticada` era `FOR SELECT TO authenticated USING (true)`,
--    ou seja qualquer usuario logado de QUALQUER tenant lia o pagamento de todos. A tabela tem
--    coluna `tenant_id` (20261130140000:27) que ninguem estava usando como filtro.
--
-- O QUE ESTA MIGRATION FAZ, e por que cada parte e segura:
--   (1) Revoga INSERT/UPDATE/DELETE/TRUNCATE de `anon` em TODA tabela de `public` -- loop
--       idempotente, mesma intencao de 20261126180000, agora reexecutavel. Nenhum papel logado
--       perde nada: `authenticated` e `service_role` nao sao tocados.
--   (2) Revoga tambem SELECT de `anon` em `pagamentos`. Sem policy de `anon`, a leitura ja
--       devolvia 0 linhas: o grant era risco latente, nao funcionalidade.
--   (3) Troca a leitura `USING (true)` por filtro de tenant, com escape para admin. Mesmo
--       predicado que as 8 tabelas com `tenant_isolation` usam (`tenant_id = effective_tenant_id()`),
--       medido em producao em `pg_policies`. A escrita de gestor ganha o mesmo filtro.
--       `tenant_id` passa a nascer preenchido por DEFAULT, como nas outras.
--   (4) ALTER DEFAULT PRIVILEGES: tabela nova em `public` nao nasce mais com escrita para `anon`.
--       Em bloco com EXCEPTION: se o papel que aplica a migration nao for o dono do default, a
--       migration avisa e segue em vez de abortar.
--
-- Migration e append-only: 20261130140000 fica como esta.

-- ------------------------------------------------- (1) escrita de anon em TODA tabela de public
DO $$
DECLARE
  alvo record;
  n int := 0;
BEGIN
  FOR alvo IN
    SELECT c.oid::regclass AS rel
      FROM pg_class c
      JOIN pg_namespace ns ON ns.oid = c.relnamespace
     WHERE ns.nspname = 'public'
       AND c.relkind IN ('r', 'p', 'f')
       AND (has_table_privilege('anon', c.oid, 'INSERT')
         OR has_table_privilege('anon', c.oid, 'UPDATE')
         OR has_table_privilege('anon', c.oid, 'DELETE')
         OR has_table_privilege('anon', c.oid, 'TRUNCATE'))
  LOOP
    EXECUTE format('REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON %s FROM anon', alvo.rel);
    n := n + 1;
  END LOOP;
  RAISE NOTICE 'escrita de anon revogada em % tabela(s) de public', n;
END $$;

-- -------------------------------------------------------------- (2) e (3) pagamentos
DO $$
BEGIN
  IF to_regclass('public.pagamentos') IS NULL THEN
    RAISE NOTICE 'public.pagamentos nao existe neste banco; nada a fechar';
    RETURN;
  END IF;

  -- (2) leitura anonima de pagamento nao e caso de uso em nenhum lugar do app:
  -- `grep -rn "from(\"pagamentos\")" src/` nao devolve chamada com a chave publica.
  REVOKE SELECT ON public.pagamentos FROM anon;

  -- (3) leitura por tenant, com escape para admin (que precisa ver o pagamento de todos).
  DROP POLICY IF EXISTS "pagamentos_leitura_autenticada" ON public.pagamentos;
  CREATE POLICY "pagamentos_leitura_autenticada" ON public.pagamentos
    FOR SELECT TO authenticated
    USING (
      tenant_id = public.effective_tenant_id()
      OR public.has_role(auth.uid(), 'admin'::public.app_role)
    );

  -- A escrita de gestor valia em qualquer tenant: mesmo furo que a guarda das edge functions
  -- levou na PR #510, aqui em SQL.
  DROP POLICY IF EXISTS "pagamentos_escrita_gestor" ON public.pagamentos;
  CREATE POLICY "pagamentos_escrita_gestor" ON public.pagamentos
    FOR ALL TO authenticated
    USING (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      AND (tenant_id IS NULL OR tenant_id = public.effective_tenant_id())
    )
    WITH CHECK (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      AND (tenant_id IS NULL OR tenant_id = public.effective_tenant_id())
    );

  -- Linha nova nasce no tenant da sessao, como nas 8 tabelas com tenant_isolation.
  IF to_regprocedure('public.effective_tenant_id()') IS NOT NULL THEN
    ALTER TABLE public.pagamentos
      ALTER COLUMN tenant_id SET DEFAULT public.effective_tenant_id();
  END IF;
END $$;

-- ------------------------------------------- (4) causa raiz: o default do schema para `anon`
DO $$
BEGIN
  EXECUTE 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLES FROM anon';
EXCEPTION
  WHEN insufficient_privilege OR undefined_object THEN
    RAISE NOTICE 'sem privilegio para alterar o default do schema public; a tabela nova continua nascendo com escrita para anon (ver bloco 1)';
END $$;

-- ---------------------------------------------------------------------- prova no proprio apply
DO $$
DECLARE
  resto text;
BEGIN
  SELECT string_agg(c.relname, ', ') INTO resto
    FROM pg_class c
    JOIN pg_namespace ns ON ns.oid = c.relnamespace
   WHERE ns.nspname = 'public'
     AND c.relkind IN ('r', 'p', 'f')
     AND (has_table_privilege('anon', c.oid, 'INSERT')
       OR has_table_privilege('anon', c.oid, 'UPDATE')
       OR has_table_privilege('anon', c.oid, 'DELETE'));
  IF resto IS NOT NULL THEN
    RAISE EXCEPTION 'anon continua com escrita em: %', resto;
  END IF;

  IF to_regclass('public.pagamentos') IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM pg_policies
       WHERE schemaname = 'public' AND tablename = 'pagamentos'
         AND permissive = 'PERMISSIVE'
         AND (btrim(coalesce(qual, '')) = 'true' OR btrim(coalesce(with_check, '')) = 'true')
    ) THEN
      RAISE EXCEPTION 'pagamentos ainda tem policy permissiva de predicado true';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
       WHERE schemaname = 'public' AND tablename = 'pagamentos' AND cmd = 'SELECT'
    ) THEN
      RAISE EXCEPTION 'pagamentos ficou sem policy de SELECT';
    END IF;
  END IF;
END $$;
