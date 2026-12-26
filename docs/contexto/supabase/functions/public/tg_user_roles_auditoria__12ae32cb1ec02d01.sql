CREATE OR REPLACE FUNCTION public.tg_user_roles_auditoria()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_ator UUID := auth.uid();
  v_tenant UUID;
  v_alvo UUID;
  v_papel public.app_role;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_alvo := NEW.user_id;
    v_papel := NEW.role;
    v_tenant := COALESCE(
      NEW.tenant_id,
      (SELECT tm.tenant_id FROM public.tenant_members tm WHERE tm.user_id = NEW.user_id LIMIT 1),
      public.default_tenant_id()
    );
  ELSIF TG_OP = 'DELETE' THEN
    v_alvo := OLD.user_id;
    v_papel := OLD.role;
    v_tenant := COALESCE(
      OLD.tenant_id,
      (SELECT tm.tenant_id FROM public.tenant_members tm WHERE tm.user_id = OLD.user_id LIMIT 1),
      public.default_tenant_id()
    );
  ELSE
    RETURN NULL;
  END IF;

  INSERT INTO public.audit_log (tenant_id, user_id, action, entity_type, entity_id, old_values, new_values)
  VALUES (
    v_tenant,
    v_ator,
    CASE WHEN TG_OP = 'INSERT' THEN 'role_grant' ELSE 'role_revoke' END,
    'user_roles',
    v_alvo::text,
    CASE WHEN TG_OP = 'DELETE' THEN jsonb_build_object('role', v_papel, 'alvo', v_alvo) END,
    CASE WHEN TG_OP = 'INSERT' THEN jsonb_build_object('role', v_papel, 'alvo', v_alvo) END
  );

  RETURN COALESCE(NEW, OLD);
END;
$function$
