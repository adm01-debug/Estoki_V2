-- Etapa 262 (F546): o papel anon nunca teve a linha de base de privilegio escrita no
-- repositorio. Nenhuma das 178 migrations faz REVOKE em tabela para anon; o que ele
-- alcanca vem do default do projeto Supabase (pg_default_acl), que nasce com escrita.
-- Com isso nao da para responder "o que anon pode tocar?" lendo o repo, e qualquer
-- tabela nova nasce aberta para escrita anonima.
--
-- Medido no replay do repo (Postgres 17, scripts/ci/pg-bootstrap.sql reproduzindo o
-- default de producao): 91 tabelas com anon=r (SELECT) e 5 com anon=rxt; zero verbo de
-- escrita, porque o bootstrap concede rxt. Em producao, o default do Supabase concede
-- arwd -- por isso o REVOKE aqui e o que fixa o comportamento, e nao o estado do boot.
--
-- O que NAO muda nesta etapa:
--   * SELECT de anon -- mantido de proposito; a etapa 262 revoga so escrita, para nao
--     derrubar leitura publica sem aviso. Nenhuma policy PERMISSIVE aberta a PUBLIC
--     existe hoje no banco final (rls-audit verifica), entao na pratica o SELECT de
--     anon devolve zero linhas.
--   * EXECUTE de default_tenant_id()/effective_tenant_id() -- 20261122134000:45-48
--     concede de proposito.
--   * Policies -- privilegio e policy sao camadas diferentes.
--
-- Consumidores de chave publicavel sem sessao conferidos antes de escrever: nao existe
-- auth.signUp, e src/pages/auth/ForgotPassword.tsx:23 usa so auth.resetPasswordForEmail
-- (GoTrue, schema auth, service side). Nenhuma tela escreve tabela de public antes do
-- login, entao nao ha tabela a reconceder nominalmente.
--
-- TRUNCATE entra no REVOKE porque o default do Supabase concede `arwdDxt`: revogar so
-- INSERT/UPDATE/DELETE deixaria anon capaz de esvaziar qualquer tabela de public sem
-- precisar de linha nenhuma (TRUNCATE nao passa por policy).

DO $mig$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    RAISE NOTICE 'etapa 262: papel anon ausente, nada a revogar';
    RETURN;
  END IF;

  EXECUTE 'REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON ALL TABLES IN SCHEMA public FROM anon';
  EXECUTE 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLES FROM anon';
  RAISE NOTICE 'etapa 262: escrita de anon revogada em public (tabelas atuais e futuras)';
END
$mig$;

-- Prova no proprio apply: o que ainda sobrar de escrita para anon. Esperado: nenhuma linha.
DO $mig$
DECLARE
  resto text;
BEGIN
  SELECT string_agg(privilege_type || ':' || table_name, ', ' ORDER BY privilege_type, table_name)
    INTO resto
  FROM information_schema.role_table_grants
  WHERE grantee = 'anon'
    AND table_schema = 'public'
    AND privilege_type IN ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE');

  IF resto IS NULL THEN
    RAISE NOTICE 'etapa 262: ok, anon sem escrita em nenhuma tabela de public';
  ELSE
    RAISE WARNING 'etapa 262: resta escrita para anon em %', resto;
  END IF;
END
$mig$;