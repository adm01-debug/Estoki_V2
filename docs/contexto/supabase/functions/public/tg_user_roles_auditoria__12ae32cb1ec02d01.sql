CREATE OR REPLACE FUNCTION public.tg_user_roles_auditoria()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_ator UUID := auth.uid();
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_log (user_id, action, entity_type, entity_id, new_values)
    VALUES (
      v_ator,
      'role_grant',
      'user_roles',
      NEW.user_id::text,
      jsonb_build_object('role', NEW.role, 'alvo', NEW.user_id)
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.audit_log (user_id, action, entity_type, entity_id, old_values)
    VALUES (
      v_ator,
      'role_revoke',
      'user_roles',
      OLD.user_id::text,
      jsonb_build_object('role', OLD.role, 'alvo', OLD.user_id)
    );
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$function$
