CREATE OR REPLACE FUNCTION public.sessoes_do_usuario(p_user_id uuid, p_limite integer DEFAULT 50)
 RETURNS TABLE(id uuid, criada_em timestamp with time zone, atualizada_em timestamp with time zone, expira_em timestamp with time zone, aal text, ip inet, user_agent text, propria boolean)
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
$function$
