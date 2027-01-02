CREATE OR REPLACE FUNCTION public.numero_da_nota(p_nota text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select nullif(ltrim(case
           when length(regexp_replace(coalesce(p_nota, ''), '[^0-9]', '', 'g')) = 44
             then substr(regexp_replace(p_nota, '[^0-9]', '', 'g'), 26, 9)
           else coalesce(
             substring(regexp_replace(replace(coalesce(p_nota, ''), '.', ''),
                                      '\m(s[eé]rie|ser|s)[[:space:]:-]*[0-9]+', '', 'gi') from '[0-9]+'),
             substring(replace(coalesce(p_nota, ''), '.', '') from '[0-9]+'))
         end, '0'), '')
$function$
