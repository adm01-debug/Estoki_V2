CREATE OR REPLACE FUNCTION public.hora_da_contagem()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if new.quantidade_contada is not null
     and (tg_op = 'INSERT' or (new.quantidade_contada, new.data_contagem) is distinct from (old.quantidade_contada, old.data_contagem)) then
    new.data_contagem := now();
  end if;
  if new.quantidade_recontada is not null
     and (tg_op = 'INSERT' or (new.quantidade_recontada, new.data_recontagem) is distinct from (old.quantidade_recontada, old.data_recontagem)) then
    new.data_recontagem := now();
  end if;
  return new;
end;
$function$
