CREATE OR REPLACE FUNCTION public.default_tenant_id()
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT id FROM public.tenants WHERE slug = 'default' ORDER BY created_at LIMIT 1
$function$
