CREATE OR REPLACE FUNCTION public.user_warehouse_id()
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT warehouse_id FROM public.profiles WHERE id = auth.uid()
$function$
