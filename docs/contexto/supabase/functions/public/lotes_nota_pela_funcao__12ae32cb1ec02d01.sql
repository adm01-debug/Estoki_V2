CREATE OR REPLACE FUNCTION public.lotes_nota_pela_funcao()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if current_user in ('authenticated', 'anon') then
    raise exception 'A nota do lote % só muda pelo botão "Informar nota"', old.numero_lote using errcode = '42501';
  end if;
  return new;
end;
$function$
