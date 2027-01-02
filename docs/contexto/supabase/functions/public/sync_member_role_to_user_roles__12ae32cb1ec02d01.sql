CREATE OR REPLACE FUNCTION public.sync_member_role_to_user_roles()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.papel IN ('owner', 'admin') THEN
    INSERT INTO public.user_roles (user_id, role, tenant_id)
    VALUES (NEW.user_id, 'admin'::public.app_role, NEW.tenant_id)
    ON CONFLICT DO NOTHING;
  ELSIF TG_OP = 'UPDATE' AND OLD.papel IN ('owner', 'admin') THEN
    DELETE FROM public.user_roles
    WHERE user_id = NEW.user_id AND role = 'admin' AND tenant_id = NEW.tenant_id;
  END IF;
  RETURN NEW;
END
$function$
