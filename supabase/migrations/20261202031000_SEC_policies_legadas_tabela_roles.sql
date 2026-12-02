-- SEC: remove as policies legadas que citam a tabela `roles` (que nunca existiu neste
-- projeto) e fecha a leitura ANONIMA de public.feature_flags.
--
-- POR QUE: duas migrations de 2025-12-30 foram escritas contra um modelo de papeis
-- normalizado (tabela `roles` + FK `user_roles.role_id`) que nunca existiu aqui — o
-- papel e o enum `app_role` na coluna `user_roles.role`, lido por `public.has_role()`.
--   20251230000001_create_audit_log_table.sql:33  -> JOIN roles r ON ur.role_id = r.id
--   20251230000002_create_feature_flags_table.sql:47 -> mesmo padrao
-- `grep -iE 'create table (if not exists )?(public\.)?roles\b' supabase/migrations/*.sql`
-- devolve zero linhas nas 212 migrations.
--
-- MEDIDO em Postgres 16.15 descartavel (02/12/2026), replay das migrations do repo:
--
-- 1. As duas migrations ABORTAM em `relation "roles" does not exist`. Como o psql
--    comita por statement, o que vem ANTES do CREATE POLICY fica aplicado e o que vem
--    depois nao. Resultado medido em feature_flags:
--      "Anyone can read feature_flags" | roles={public} | qual=(active = true)
--    criada, e a de admin nao. Em audit_log, nenhuma das duas foi criada (a de admin
--    era a primeira do arquivo) — por isso os DROP de audit_log aqui sao guarda, nao
--    correcao: eles existem para o caso de o arquivo ter sido aplicado a mao em
--    producao com a tabela `roles` criada ad hoc.
--
-- 2. A policy legada de feature_flags e uma FUGA REAL, nao teorica. `roles={public}`
--    alcanca `anon`, e a chave publicavel do site vai no bundle:
--      set local role anon; select key, active from public.feature_flags;
--        ANTES  -> 14 linhas
--        DEPOIS -> 0 linhas
--    As 4 policies corretas ja existem desde 20261130090000_FLAGS_feature_flags.sql
--    (:40-57, todas `to authenticated`), entao derrubar a legada nao tira funcao de
--    ninguem logado — so fecha o acesso anonimo.
--
-- 3. O guard de 20261127230000_SEC_policies_so_authenticated.sql JA tinha apontado
--    isso: no replay ele aborta com
--      "ainda ha 3 permissiva(s) de anon/public: ... feature_flags :: Anyone can read
--       feature_flags ..."
--    Esta migration e o que faz aquele guard passar.
--
-- NAO TOCA: as policies boas de audit_log criadas depois ("View own or admin audit
-- logs", "Only service role can insert audit logs", `tenant_isolation`) nem as 4 de
-- feature_flags de 20261130090000. Nao cria a tabela `roles`: isso introduziria um
-- segundo modelo de papel concorrendo com `app_role`/`has_role()`.
--
-- Migration e append-only: os arquivos de 2025-12-30 ficam como estao.

-- ------------------------------------------------------------------ audit_log
DO $$
BEGIN
  IF to_regclass('public.audit_log') IS NULL THEN
    RAISE NOTICE 'public.audit_log nao existe neste banco; nada a remover';
  ELSE
    DROP POLICY IF EXISTS "Admins can read audit_log" ON public.audit_log;
    DROP POLICY IF EXISTS "System can insert audit_log" ON public.audit_log;
  END IF;
END $$;

-- -------------------------------------------------------------- feature_flags
DO $$
BEGIN
  IF to_regclass('public.feature_flags') IS NULL THEN
    RAISE NOTICE 'public.feature_flags nao existe neste banco; nada a remover';
    RETURN;
  END IF;

  DROP POLICY IF EXISTS "Anyone can read feature_flags" ON public.feature_flags;
  DROP POLICY IF EXISTS "Admins can modify feature_flags" ON public.feature_flags;

  -- Se as 4 policies de 20261130090000 nao estiverem aqui, derrubar a legada deixaria
  -- a tabela sem leitura nenhuma. Nesse caso, recria a leitura de `authenticated`.
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
     WHERE schemaname = 'public' AND tablename = 'feature_flags' AND cmd = 'SELECT'
  ) THEN
    EXECUTE 'CREATE POLICY feature_flags_leitura ON public.feature_flags
               FOR SELECT TO authenticated USING (true)';
    RAISE NOTICE 'feature_flags ficaria sem SELECT; policy de leitura para authenticated recriada';
  END IF;
END $$;

-- Prova no proprio apply.
DO $$
DECLARE
  resto text;
BEGIN
  IF to_regclass('public.feature_flags') IS NOT NULL THEN
    SELECT string_agg(policyname, ', ') INTO resto
      FROM pg_policies
     WHERE schemaname = 'public'
       AND tablename = 'feature_flags'
       AND permissive = 'PERMISSIVE'
       AND ('public' = ANY (roles) OR 'anon' = ANY (roles));
    IF resto IS NOT NULL THEN
      RAISE EXCEPTION 'feature_flags ainda tem policy permissiva de anon/public: %', resto;
    END IF;
  END IF;

  IF to_regclass('public.audit_log') IS NOT NULL
     AND EXISTS (
       SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'audit_log'
          AND policyname IN ('Admins can read audit_log', 'System can insert audit_log')
     ) THEN
    RAISE EXCEPTION 'as policies legadas de audit_log continuam no banco';
  END IF;
END $$;
