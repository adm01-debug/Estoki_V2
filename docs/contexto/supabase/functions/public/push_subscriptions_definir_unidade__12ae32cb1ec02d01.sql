CREATE OR REPLACE FUNCTION public.push_subscriptions_definir_unidade()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  select tm.tenant_id into new.tenant_id
    from public.tenant_members tm
   where tm.user_id = new.user_id
   order by tm.created_at
   limit 1;
  if new.tenant_id is null then
    raise exception 'pessoa sem unidade nao recebe aviso no navegador' using errcode = '23502';
  end if;
  return new;
end;
$function$
