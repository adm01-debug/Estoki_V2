CREATE OR REPLACE FUNCTION public.integration_configuracao_trocou_destino()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  -- old e new: trocar o numero entre duas linhas levaria a credencial para o endereco da outra.
  delete from public.integration_credenciais where configuracao_id in (old.id, new.id);
  return null;
end $function$
