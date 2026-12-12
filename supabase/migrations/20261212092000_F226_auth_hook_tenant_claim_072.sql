-- Etapa 072 (F226) — Auth Hook `custom_access_token_hook` que emite `tenant_id` no JWT.
--
-- Problema: `public.current_tenant_id()` prefere o claim `tenant_id` de
-- `request.jwt.claims`, mas esse claim nunca existia (nao havia hook no projeto).
-- O ramo do claim era codigo morto e toda decisao de RLS caia no fallback: o vinculo
-- mais antigo de `public.tenant_members`. Sem o claim, nenhuma escolha de tenant feita
-- na interface chega ao Postgres.
--
-- Este arquivo cria o canal. O comportamento nao muda enquanto o hook nao for ligado
-- no painel (Authentication > Hooks > Customize Access Token): sem o claim, a RPC cai
-- no mesmo fallback de hoje.
--
-- Regras de seguranca do corpo:
--  * nunca levantar excecao — uma excecao aqui quebra a autenticacao inteira do projeto;
--  * devolver o `event` intacto quando nao houver vinculo (fallback atual continua valendo);
--  * sem vinculo nao ha claim, nunca claim vazio/invalido.

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_tenant  UUID;
BEGIN
  IF event IS NULL THEN
    RETURN event;
  END IF;

  BEGIN
    v_user_id := (event ->> 'user_id')::UUID;
  EXCEPTION WHEN OTHERS THEN
    RETURN event; -- user_id ausente ou fora do formato UUID
  END;

  IF v_user_id IS NULL THEN
    RETURN event;
  END IF;

  BEGIN
    -- Mesmo criterio do fallback de `current_tenant_id()`: vinculo mais antigo.
    -- `id` como desempate para a escolha ser deterministica quando `created_at` empata.
    SELECT tm.tenant_id INTO v_tenant
    FROM public.tenant_members tm
    WHERE tm.user_id = v_user_id
    ORDER BY tm.created_at ASC, tm.id ASC
    LIMIT 1;
  EXCEPTION WHEN OTHERS THEN
    RETURN event;
  END;

  IF v_tenant IS NULL THEN
    RETURN event;
  END IF;

  RETURN jsonb_set(event, '{claims,tenant_id}', to_jsonb(v_tenant::text), true);
EXCEPTION WHEN OTHERS THEN
  -- Rede de seguranca final: qualquer falha inesperada devolve o event original.
  RETURN event;
END;
$$;

COMMENT ON FUNCTION public.custom_access_token_hook(jsonb) IS
  'Auth Hook (etapa 072 / F226): injeta claims.tenant_id com o vinculo mais antigo do usuario em tenant_members. Ligar em Authentication > Hooks no painel.';

-- O GoTrue chama o hook com o papel `supabase_auth_admin`. Nenhum outro papel executa.
-- O bloco protege replays em banco descartavel, onde o papel nao existe.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'supabase_auth_admin') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.custom_access_token_hook(jsonb) FROM PUBLIC';
    EXECUTE 'REVOKE ALL ON FUNCTION public.custom_access_token_hook(jsonb) FROM anon';
    EXECUTE 'REVOKE ALL ON FUNCTION public.custom_access_token_hook(jsonb) FROM authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) TO supabase_auth_admin';
  ELSE
    REVOKE ALL ON FUNCTION public.custom_access_token_hook(jsonb) FROM PUBLIC;
    REVOKE ALL ON FUNCTION public.custom_access_token_hook(jsonb) FROM anon;
    REVOKE ALL ON FUNCTION public.custom_access_token_hook(jsonb) FROM authenticated;
  END IF;
END;
$$;

-- `tenant_members` tem RLS ligada: sem uma policy para o papel do hook, o SELECT acima
-- devolveria zero linhas e o claim nunca apareceria. A policy vale so para
-- `supabase_auth_admin`, papel interno do GoTrue que nao atende cliente.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'supabase_auth_admin') THEN
    EXECUTE 'GRANT SELECT ON public.tenant_members TO supabase_auth_admin';
    EXECUTE 'DROP POLICY IF EXISTS "tenant_members_auth_hook_072" ON public.tenant_members';
    EXECUTE 'CREATE POLICY "tenant_members_auth_hook_072" ON public.tenant_members FOR SELECT TO supabase_auth_admin USING (true)';
  END IF;
END;
$$;