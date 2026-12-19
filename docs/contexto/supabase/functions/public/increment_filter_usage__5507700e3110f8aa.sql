CREATE OR REPLACE FUNCTION public.increment_filter_usage(filter_id uuid)
 RETURNS void
 LANGUAGE sql
 SET search_path TO 'public'
AS $function$
  UPDATE public.saved_filters
     SET usage_count = usage_count + 1,
         last_used_at = now()
   WHERE id = filter_id;
$function$
