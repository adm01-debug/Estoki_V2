-- SEC: sessões de usuário — as duas RPCs que faltavam para `auth-session-list` e
-- `auth-session-revoke` deixarem de ser casca.
--
-- Antes: as duas edges publicadas respondiam 501 NOT_IMPLEMENTED com um comentário explicando que
-- ler `auth.sessions` exigia uma função SECURITY DEFINER em `public`. Sem ela, um painel que
-- chamasse a rota recebia `success: true` e nenhuma sessão — pior que tela vazia, porque parece
-- resposta (ver cabeçalho de `supabase/functions/auth-session-list/index.ts`).
--
-- Por que SECURITY DEFINER: o schema `auth` não é exposto ao PostgREST e o papel `authenticated`
-- não tem SELECT em `auth.sessions`. A função roda como dona e o chamador nunca recebe o
-- privilégio — só o resultado filtrado.
--
-- Guarda de autorização na primeira linha (AGENTS.md): sessão obrigatória, tenant resolvido pela
-- MESMA função das policies (`public.effective_tenant_id()`, 20261205110000), `admin` naquele
-- tenant, e o alvo precisa pertencer ao tenant do chamador. Sem o filtro de tenant, admin de uma
-- instalação leria sessões de outra — o mesmo vazamento que o `papeisDoUsuario` corrigiu nas edges
-- (supabase/functions/_shared/auth.ts).
--
-- Prova de idempotência: as duas funções são CREATE OR REPLACE; rodar de novo não muda o estado.

-- 1. Listar sessões de um usuário
CREATE OR REPLACE FUNCTION public.sessoes_do_usuario(
  p_user_id uuid,
  p_limite integer DEFAULT 50
)
RETURNS TABLE (
  id uuid,
  criada_em timestamptz,
  atualizada_em timestamptz,
  expira_em timestamptz,
  aal text,
  ip inet,
  user_agent text,
  propria boolean
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_ator uuid := auth.uid();
  v_tenant uuid;
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  v_tenant := public.effective_tenant_id();
  IF v_tenant IS NULL THEN
    RAISE EXCEPTION 'sem tenant' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = v_ator AND ur.tenant_id = v_tenant AND ur.role = 'admin'
  ) THEN
    RAISE EXCEPTION 'permissao insuficiente' USING ERRCODE = '42501';
  END IF;

  -- Alvo do tenant: o papel em `user_roles` OU o vinculo em `tenant_members`. Um membro comum
  -- so tem o vinculo (o trigger `sync_member_role_to_user_roles` cria `user_roles` apenas para
  -- owner/admin), entao filtrar so por `user_roles` recusaria revogar a sessao de um membro.
  IF p_user_id IS DISTINCT FROM v_ator AND NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = p_user_id AND ur.tenant_id = v_tenant
  ) AND NOT EXISTS (
    SELECT 1 FROM public.tenant_members tm
    WHERE tm.user_id = p_user_id AND tm.tenant_id = v_tenant
  ) THEN
    RAISE EXCEPTION 'usuario fora do tenant' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
    SELECT s.id,
           s.created_at,
           s.updated_at,
           s.not_after,
           s.aal::text,
           s.ip,
           s.user_agent,
           -- O JWT traz `session_id`; a tela usa isso para marcar "esta sessao" e nao deixar o
           -- admin encerrar a propria sessao por engano.
           (s.id::text = coalesce(auth.jwt() ->> 'session_id', ''))
      FROM auth.sessions s
     WHERE s.user_id = p_user_id
     ORDER BY s.updated_at DESC NULLS LAST, s.created_at DESC
     LIMIT greatest(1, least(coalesce(p_limite, 50), 500));
END
$function$;

REVOKE ALL ON FUNCTION public.sessoes_do_usuario(uuid, integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.sessoes_do_usuario(uuid, integer) FROM anon;
GRANT EXECUTE ON FUNCTION public.sessoes_do_usuario(uuid, integer) TO authenticated;

COMMENT ON FUNCTION public.sessoes_do_usuario(uuid, integer) IS
  'Sessoes de auth.sessions de um usuario do tenant do chamador. So admin. Devolve no maximo 500.';

-- 2. Revogar sessões (uma ou todas) de um usuário
CREATE OR REPLACE FUNCTION public.revogar_sessoes_usuario(
  p_user_id uuid,
  p_sessao_id uuid DEFAULT NULL
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_ator uuid := auth.uid();
  v_tenant uuid;
  v_qtd integer;
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  v_tenant := public.effective_tenant_id();
  IF v_tenant IS NULL THEN
    RAISE EXCEPTION 'sem tenant' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = v_ator AND ur.tenant_id = v_tenant AND ur.role = 'admin'
  ) THEN
    RAISE EXCEPTION 'permissao insuficiente' USING ERRCODE = '42501';
  END IF;

  IF p_user_id IS DISTINCT FROM v_ator AND NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = p_user_id AND ur.tenant_id = v_tenant
  ) AND NOT EXISTS (
    SELECT 1 FROM public.tenant_members tm
    WHERE tm.user_id = p_user_id AND tm.tenant_id = v_tenant
  ) THEN
    RAISE EXCEPTION 'usuario fora do tenant' USING ERRCODE = '42501';
  END IF;

  -- auth.refresh_tokens.session_id tem ON DELETE CASCADE em auth.sessions: apagar a sessão já
  -- invalida os refresh tokens dela. Nenhuma escrita extra é necessária.
  IF p_sessao_id IS NULL THEN
    DELETE FROM auth.sessions s WHERE s.user_id = p_user_id;
  ELSE
    DELETE FROM auth.sessions s WHERE s.user_id = p_user_id AND s.id = p_sessao_id;
  END IF;

  GET DIAGNOSTICS v_qtd = ROW_COUNT;
  RETURN v_qtd;
END
$function$;

REVOKE ALL ON FUNCTION public.revogar_sessoes_usuario(uuid, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.revogar_sessoes_usuario(uuid, uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.revogar_sessoes_usuario(uuid, uuid) TO authenticated;

COMMENT ON FUNCTION public.revogar_sessoes_usuario(uuid, uuid) IS
  'Encerra uma sessao (p_sessao_id) ou todas (NULL) de um usuario do tenant do chamador. So admin. Devolve quantas sessoes foram apagadas.';

-- 3. As edges chamam as RPCs com a chave publica + o JWT do chamador, entao as funcoes acima
--    executam com o papel `authenticated` e `auth.uid()` e o dono real da sessao. Nada e concedido
--    a `anon`: chamada anonima morre em 42501 na primeira linha.