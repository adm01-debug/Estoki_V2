CREATE OR REPLACE FUNCTION public.revogar_sessoes_usuario(p_user_id uuid, p_sessao_id uuid DEFAULT NULL::uuid)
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
$function$
