CREATE OR REPLACE FUNCTION public.reprocessar_evento_recebido(p_evento_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if auth.uid() is not null then
    raise exception 'reprocessar_evento_recebido é só do service_role' using errcode = '42501';
  end if;
  return public.processar_evento_recebido(p_evento_id);
end;
$function$
