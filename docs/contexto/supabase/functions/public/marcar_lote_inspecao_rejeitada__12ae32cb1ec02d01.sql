CREATE OR REPLACE FUNCTION public.marcar_lote_inspecao_rejeitada()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.resultado = 'rejeitado' and new.lote_id is not null then
    update public.lotes
       set status = 'divergencia'
     where id = new.lote_id
       and status is distinct from 'divergencia';
  end if;
  return null;
end;
$function$
