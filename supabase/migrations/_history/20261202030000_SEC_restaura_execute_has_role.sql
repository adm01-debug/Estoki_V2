-- SEC: devolve EXECUTE de public.has_role(uuid, app_role) ao papel `authenticated`.
--
-- POR QUE: a ultima palavra do repositorio sobre essa funcao e um REVOKE —
-- 20260619201509_d5557536-26d7-4286-828b-8e84c1ec773d.sql:1 remove EXECUTE de
-- `authenticated, anon, PUBLIC` e as linhas 6-9 devolvem so para `service_role`.
-- Nenhuma migration posterior desfaz: os tres loops de catalogo que regrantam a
-- `authenticated` (20261124120000:33-36, 20261129100000:37-40, 20261130095000:36)
-- tem `has_role` na allowlist `publico` e por isso PULAM a funcao — de proposito,
-- porque ela e chamada dentro de policy de RLS. Mas a policy e avaliada com o
-- privilegio de QUEM CONSULTA: sem EXECUTE para `authenticated`, toda policy que
-- chama has_role() passa a recusar.
--
-- MEDIDO em Postgres 16.15 descartavel (02/12/2026), aplicando as migrations deste
-- repo em ordem com scripts/ci/migrations-replay.mjs:
--   has_function_privilege('authenticated','public.has_role(uuid,public.app_role)','EXECUTE') = false
--   policies de public que chamam has_role: 123, em 71 tabelas distintas
--
-- E o efeito em runtime, no mesmo banco:
--   set local role authenticated;
--   set local request.jwt.claims = '{"sub":"...","role":"authenticated"}';
--   select count(*) from public.login_attempts;
--     ANTES  -> ERROR:  permission denied for function has_role
--     DEPOIS -> 0 linhas, sem erro
--
-- Hoje producao funciona porque este REVOKE nunca foi aplicado la. Esta migration
-- existe para que o dia em que alguem sincronizar banco e repositorio NAO derrube
-- 123 policies em 71 tabelas.
--
-- `anon` fica de fora de proposito: 20260619150921:50-52 revogou de `anon` e manter
-- assim esta correto — a chave publicavel do site nao deve avaliar papel.
--
-- Idempotente: GRANT repetido nao e erro. Se o banco ja tiver o privilegio, este
-- arquivo e inocuo e serve so para alinhar repositorio e banco.

DO $$
BEGIN
  IF to_regprocedure('public.has_role(uuid, public.app_role)') IS NULL THEN
    RAISE NOTICE 'public.has_role(uuid, app_role) nao existe neste banco; nada a conceder';
    RETURN;
  END IF;

  EXECUTE 'GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated';
  EXECUTE 'REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, PUBLIC';

  -- has_role_v2 tem a mesma assinatura e o mesmo uso em policy; os loops de catalogo
  -- a cobrem (nao esta na allowlist), mas o GRANT explicito aqui tira a dependencia
  -- da ordem de aplicacao.
  IF to_regprocedure('public.has_role_v2(uuid, public.app_role)') IS NOT NULL THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.has_role_v2(uuid, public.app_role) TO authenticated';
    EXECUTE 'REVOKE EXECUTE ON FUNCTION public.has_role_v2(uuid, public.app_role) FROM anon, PUBLIC';
  END IF;
END $$;

-- Prova no proprio apply: se o privilegio nao ficou de pe, a migration aborta em vez
-- de passar silenciosamente.
DO $$
BEGIN
  IF to_regprocedure('public.has_role(uuid, public.app_role)') IS NULL THEN
    RETURN;
  END IF;
  IF NOT has_function_privilege(
       'authenticated', 'public.has_role(uuid, public.app_role)', 'EXECUTE'
     ) THEN
    RAISE EXCEPTION 'authenticated continua sem EXECUTE em public.has_role — as policies de RLS vao recusar';
  END IF;
  IF has_function_privilege(
       'anon', 'public.has_role(uuid, public.app_role)', 'EXECUTE'
     ) THEN
    RAISE EXCEPTION 'anon ficou com EXECUTE em public.has_role — a chave publicavel nao deve avaliar papel';
  END IF;
END $$;
