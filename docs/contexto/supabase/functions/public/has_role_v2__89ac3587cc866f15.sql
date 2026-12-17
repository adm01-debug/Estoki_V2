CREATE OR REPLACE FUNCTION public.has_role_v2(user_id uuid, required_role app_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT CASE required_role
    WHEN 'admin' THEN public.has_role(user_id, 'admin')
    WHEN 'supervisor' THEN public.has_role(user_id, 'admin') OR public.has_role(user_id, 'supervisor')
    WHEN 'operador' THEN public.has_role(user_id, 'admin') OR public.has_role(user_id, 'supervisor') OR public.has_role(user_id, 'operador')
    ELSE false
  END
$function$
