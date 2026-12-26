CREATE OR REPLACE FUNCTION public.get_current_user_permissions()
 RETURNS TABLE(permission text)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  SELECT DISTINCT p.code AS permission
  FROM public.user_roles ur
  JOIN public.role_permissions rp ON rp.role = ur.role AND rp.granted = true
  JOIN public.permissions p ON p.id = rp.permission_id
  WHERE ur.user_id = auth.uid()
$function$
