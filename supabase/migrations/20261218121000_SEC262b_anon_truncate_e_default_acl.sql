-- Etapa 262 (F546) — complemento: TRUNCATE e o default ACL do schema.
--
-- Recuperado do worktree legpol-261214-0610 (branch claude/infra-policies-legado-261214-0610),
-- onde o arquivo 20261214009000_SEC262_revoga_escrita_anon.sql ficou mais forte do que a versao
-- que entrou na main pelo #912: la o REVOKE cobre so INSERT/UPDATE/DELETE. O TRUNCATE ficou de
-- fora, e TRUNCATE nao passa por policy de RLS — esvazia a tabela inteira com um comando.
--
-- Medido em producao em 18/12/2026 (17.11):
--   * grants de anon em public: SELECT em 86 tabelas, REFERENCES em 1, TRIGGER em 1, zero TRUNCATE;
--   * pg_default_acl do papel postgres em public: anon=rxtm (sem escrita);
--   * pg_default_acl do papel supabase_admin em public: anon=arwdDxtm — escrita completa,
--     inclusive TRUNCATE. Ou seja: tabela criada por supabase_admin nasce aberta para escrita anonima,
--     e o arquivo da etapa 262 nao tinha como corrigir isso (o REVOKE dele vale para as tabelas que
--     existem no momento em que roda).
--
-- O que esta migration faz:
--   1. REVOKE INSERT, UPDATE, DELETE, TRUNCATE em todas as tabelas de public (idempotente: hoje
--      nada a revogar nas tabelas atuais, so fixa o estado para quem reconstruir o schema).
--   2. ALTER DEFAULT PRIVILEGES FOR ROLE postgres — toda tabela nova criada pelo papel de migration
--      nasce sem escrita para anon.
--   3. supabase_admin: so roda se o papel atual puder SET ROLE nele (em producao postgres nao e
--      membro: pg_has_role = false). Sem isso, fica registrado em NOTICE e a pendencia vai para
--      docs/qa/10-PENDENCIAS-BLOQUEADAS.md — nao ha como um migration de repo fechar esse buraco.
--
-- O que NAO muda: SELECT de anon continua (decisao da etapa 262), EXECUTE das funcoes de tenant
-- continua, e nenhuma policy e tocada — privilegio e policy sao camadas diferentes.

DO $mig$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    RAISE NOTICE 'etapa 262: papel anon ausente, nada a revogar';
    RETURN;
  END IF;

  EXECUTE 'REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON ALL TABLES IN SCHEMA public FROM anon';
  EXECUTE 'ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLES FROM anon';

  IF pg_has_role(current_user, 'supabase_admin', 'member') THEN
    EXECUTE 'ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLES FROM anon';
    RAISE NOTICE 'etapa 262: default ACL de supabase_admin tambem revogado para anon';
  ELSE
    RAISE WARNING 'etapa 262: % nao e membro de supabase_admin — o default ACL desse papel continua concedendo escrita a anon em tabelas novas criadas por ele', current_user;
  END IF;

  RAISE NOTICE 'etapa 262: escrita e TRUNCATE de anon revogados em public (tabelas atuais e futuras do papel postgres)';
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
    RAISE NOTICE 'etapa 262: ok, anon sem escrita nem TRUNCATE em nenhuma tabela de public';
  ELSE
    RAISE WARNING 'etapa 262: resta escrita para anon em %', resto;
  END IF;
END
$mig$;