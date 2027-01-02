CREATE OR REPLACE FUNCTION public.travar_nota(p_tenant uuid, p_nota text)
 RETURNS void
 LANGUAGE sql
 SET search_path TO ''
AS $function$
  select pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    'nota:' || coalesce(p_tenant::text, '') || ':' || public.numero_da_nota(p_nota), 0))
   where public.numero_da_nota(p_nota) is not null
$function$
