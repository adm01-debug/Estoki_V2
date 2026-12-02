-- SEC: fecha as 3 policies permissivas que alcancam `anon`/`public`, troca as 4
-- negacoes de login_attempts para RESTRICTIVE e revoga GRANT morto de `anon`.
--
-- MEDIDO em Postgres 16.15 descartavel (02/12/2026), replay das migrations do repo.
-- As tres policies que o guard de 20261127230000_SEC_policies_so_authenticated.sql
-- aponta ao abortar ("ainda ha 3 permissiva(s) de anon/public") sao:
--
--   audit_logs   | Sistema pode inserir logs   | INSERT | roles={public} | check=true
--   notifications| Service role can manage all | ALL    | roles={public} | using=(auth.role() = 'service_role')
--   feature_flags| Anyone can read feature_flags | SELECT | roles={public}  <- ja removida em 20261202031000
--
-- Severidade real de cada uma, medida e nao presumida:
--
-- * audit_logs: `check=true` para `public` significa que QUALQUER papel que tenha
--   GRANT de INSERT pode forjar linha na trilha de auditoria. Hoje nao ha furo vivo —
--   `has_table_privilege('anon','public.audit_logs','INSERT')` = false, porque
--   20261126180000_SEC_revoke_anon_dml.sql revogou o DML de anon. Mas a policy e a
--   ultima barreira se um GRANT voltar, e e exatamente o tipo de combinacao que ja
--   deixou este banco aberto antes.
--
-- * notifications: o predicado `auth.role() = 'service_role'` JA restringe de fato;
--   `roles={public}` e so como a policy foi escrita. Trocar para `TO service_role`
--   nao muda comportamento e tira a linha da lista de pendencias.
--
-- * login_attempts (etapa 079 do plano): as 4 negacoes sao PERMISSIVE com
--   `using=false`/`check=false`. Policy permissiva e combinada com OR, entao negar
--   em permissiva NAO nega nada — basta existir outra permissiva que aceite. A
--   negacao so vale como RESTRICTIVE (combinada com AND). Hoje nao ha furo vivo
--   porque `anon` nao tem GRANT nenhum em login_attempts, mas a intencao escrita no
--   arquivo original nao estava sendo cumprida.
--
-- GRANT morto de `anon` revogado: `feature_flags` e `system_settings` tinham
-- `GRANT SELECT` para `anon` sem NENHUMA policy que permita `anon` ler (medido em
-- pg_policies). Leitura ja devolvia 0 linhas; o grant era risco latente.
--
-- NAO TOCA: as policies de `authenticated` dessas tabelas, nem o predicado de
-- notifications. Nenhum papel logado perde acesso.

-- ------------------------------------------------------------------ audit_logs
DO $$
BEGIN
  IF to_regclass('public.audit_logs') IS NULL THEN
    RAISE NOTICE 'public.audit_logs nao existe; nada a fechar';
    RETURN;
  END IF;
  DROP POLICY IF EXISTS "Sistema pode inserir logs" ON public.audit_logs;
  -- DROP do nome novo antes do CREATE: migration tem de ser reexecutavel.
  DROP POLICY IF EXISTS audit_logs_insercao_propria ON public.audit_logs;
  -- A escrita legitima vem de funcao SECURITY DEFINER (log_audit_event) e do
  -- service_role, que fazem BYPASSRLS; `authenticated` pode gravar so a propria linha.
  EXECUTE 'CREATE POLICY audit_logs_insercao_propria ON public.audit_logs
             FOR INSERT TO authenticated
             WITH CHECK (user_id IS NULL OR user_id = auth.uid())';
END $$;

-- --------------------------------------------------------------- notifications
DO $$
BEGIN
  IF to_regclass('public.notifications') IS NULL THEN
    RAISE NOTICE 'public.notifications nao existe; nada a fechar';
    RETURN;
  END IF;
  DROP POLICY IF EXISTS "Service role can manage all" ON public.notifications;
  DROP POLICY IF EXISTS notifications_service_role ON public.notifications;
  EXECUTE 'CREATE POLICY notifications_service_role ON public.notifications
             FOR ALL TO service_role USING (true) WITH CHECK (true)';
END $$;

-- -------------------------------------------------------------- login_attempts
DO $$
DECLARE
  nome text;
BEGIN
  IF to_regclass('public.login_attempts') IS NULL THEN
    RAISE NOTICE 'public.login_attempts nao existe; nada a fechar';
    RETURN;
  END IF;

  FOREACH nome IN ARRAY ARRAY[
    'login_attempts_deny_insert',
    'login_attempts_deny_update',
    'login_attempts_deny_delete',
    'login_attempts_deny_anon_all',
    'login_attempts_sem_insert',
    'login_attempts_sem_update',
    'login_attempts_sem_delete',
    'login_attempts_sem_select_anon'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.login_attempts', nome);
  END LOOP;

  -- RESTRICTIVE: combina com AND, entao nega de fato, qualquer que seja a permissiva.
  EXECUTE 'CREATE POLICY login_attempts_sem_insert ON public.login_attempts
             AS RESTRICTIVE FOR INSERT TO authenticated, anon WITH CHECK (false)';
  EXECUTE 'CREATE POLICY login_attempts_sem_update ON public.login_attempts
             AS RESTRICTIVE FOR UPDATE TO authenticated, anon USING (false)';
  EXECUTE 'CREATE POLICY login_attempts_sem_delete ON public.login_attempts
             AS RESTRICTIVE FOR DELETE TO authenticated, anon USING (false)';
  EXECUTE 'CREATE POLICY login_attempts_sem_select_anon ON public.login_attempts
             AS RESTRICTIVE FOR SELECT TO anon USING (false)';
END $$;

-- ------------------------------------------------------- GRANT morto de `anon`
DO $$
DECLARE
  tabela text;
BEGIN
  FOREACH tabela IN ARRAY ARRAY['feature_flags', 'system_settings'] LOOP
    IF to_regclass('public.' || tabela) IS NULL THEN
      CONTINUE;
    END IF;
    -- So revoga se nenhuma policy permitir `anon` ler: assim um dia em que a leitura
    -- pre-login for intencional, o grant nao e derrubado por engano.
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
       WHERE schemaname = 'public' AND tablename = tabela
         AND permissive = 'PERMISSIVE'
         AND cmd IN ('SELECT', 'ALL')
         AND ('anon' = ANY (roles) OR 'public' = ANY (roles))
    ) THEN
      EXECUTE format('REVOKE SELECT ON public.%I FROM anon', tabela);
    END IF;
  END LOOP;
END $$;

-- Prova no proprio apply.
DO $$
DECLARE
  resto text;
BEGIN
  SELECT string_agg(tablename || ' :: ' || policyname, ' ;; ') INTO resto
    FROM pg_policies
   WHERE schemaname = 'public'
     AND permissive = 'PERMISSIVE'
     AND ('public' = ANY (roles) OR 'anon' = ANY (roles));
  IF resto IS NOT NULL THEN
    RAISE EXCEPTION 'ainda ha permissiva de anon/public: %', resto;
  END IF;

  IF to_regclass('public.login_attempts') IS NOT NULL
     AND EXISTS (
       SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'login_attempts'
          AND permissive = 'PERMISSIVE' AND coalesce(qual, '') = 'false'
     ) THEN
    RAISE EXCEPTION 'login_attempts ainda tem negacao PERMISSIVE (que nao nega nada)';
  END IF;
END $$;
