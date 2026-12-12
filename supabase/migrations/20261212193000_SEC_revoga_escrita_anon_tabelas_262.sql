-- Etapa 262: o projeto Supabase concede, no bootstrap do schema, escrita em tabela para `anon`
-- (INSERT/UPDATE/DELETE/TRUNCATE). O repositorio nunca escreveu a linha de base de privilegio:
-- `grep -rn 'REVOKE ALL ON ALL TABLES IN SCHEMA public' supabase/migrations/*.sql` = 0 linhas.
-- O que ja existe e apenas o DEFAULT PRIVILEGES de `20261202120000_SEC_pagamentos_anon_e_tenant.sql:113-121`
-- (que impede a TABELA NOVA de nascer escrevivel por anon) — as tabelas anteriores continuam com o
-- GRANT de bootstrap.
--
-- Consumidores sem sessao, levantados antes de escrever (nao presumido):
--   `src/routes/publicRoutes.tsx` monta apenas as telas de autenticacao (Auth, Login, ForgotPassword,
--   ResetPassword, VerifyEmail, TwoFactorAuth, Unauthorized). Nenhuma delas chama `supabase.from(...)`:
--   as escritas de cadastro/recuperacao acontecem em `/auth/v1/*` (schema auth, nao alcancado por este
--   REVOKE) e o `handle_new_user` grava em `profiles` como SECURITY DEFINER.
--   `grep -rn 'supabase.from(' src/pages/auth src/pages/Auth.tsx` = 0 linhas.
-- Logo nao ha tabela de `public` que precise de GRANT nominal para `anon` nesta migration.
--
-- Escopo: revogar somente os verbos de ESCRITA. `SELECT` fica intocado de proposito — revogar ALL
-- derrubaria qualquer leitura publica futura sem aviso e o achado e sobre escrita.
--
-- Reversao: GRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon; (e o default
-- privileges de 20261202120000, que continua valendo como esta).

DO $$
BEGIN
  EXECUTE 'REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON ALL TABLES IN SCHEMA public FROM anon';
EXCEPTION
  WHEN insufficient_privilege OR undefined_object THEN
    RAISE NOTICE 'sem privilegio para revogar escrita de anon nas tabelas de public';
END $$;

DO $$
BEGIN
  EXECUTE 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLES FROM anon';
EXCEPTION
  WHEN insufficient_privilege OR undefined_object THEN
    RAISE NOTICE 'sem privilegio para alterar o default do schema public';
END $$;

-- Prova no proprio apply: lista o que ainda sobrar de escrita para anon. Esperado: 0 linhas.
DO $$
DECLARE
  resto text;
BEGIN
  SELECT string_agg(table_name || ':' || privilege_type, ', ' ORDER BY table_name, privilege_type)
    INTO resto
  FROM information_schema.role_table_grants
  WHERE grantee = 'anon'
    AND table_schema = 'public'
    AND privilege_type IN ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE');

  IF resto IS NULL THEN
    RAISE NOTICE 'ok: anon nao tem escrita em nenhuma tabela de public';
  ELSE
    RAISE NOTICE 'resta escrita para anon em: %', resto;
  END IF;
END $$;

-- NAO VERIFICADO: ACL efetivo em producao (sem MCP Supabase nesta sessao). Conferir depois de aplicar:
--   SELECT table_name, privilege_type FROM information_schema.role_table_grants
--    WHERE grantee='anon' AND table_schema='public'
--      AND privilege_type IN ('INSERT','UPDATE','DELETE','TRUNCATE') ORDER BY 1,2;
