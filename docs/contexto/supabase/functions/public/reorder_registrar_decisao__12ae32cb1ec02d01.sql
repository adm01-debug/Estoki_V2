CREATE OR REPLACE FUNCTION public.reorder_registrar_decisao()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if tg_op = 'INSERT' then
    if new.status is distinct from 'pending' then
      new.decidido_por := coalesce(new.decidido_por, auth.uid());
      new.decidido_em := coalesce(new.decidido_em, now());
    end if;
  elsif new.status is distinct from old.status then
    if new.status = 'pending' then
      new.decidido_por := null;
      new.decidido_em := null;
    else
      new.decidido_por := auth.uid();
      new.decidido_em := now();
    end if;
  end if;
  return new;
end;
$function$
