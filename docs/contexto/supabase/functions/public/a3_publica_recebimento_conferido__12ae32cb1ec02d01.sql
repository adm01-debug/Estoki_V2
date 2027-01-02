CREATE OR REPLACE FUNCTION public.a3_publica_recebimento_conferido()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  begin
    perform public.publicar_recebimento_conferido(new.id);
  exception when others then
    raise warning 'recebimento.conferido do lote % falhou (sqlstate %, %); recebimento preservado',
      new.id, sqlstate, sqlerrm;
  end;
  return null;
end
$function$
