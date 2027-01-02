CREATE OR REPLACE FUNCTION public.tg_triagem_avisa_reprovacao()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  -- A triagem nao depende do barramento: a falha do aviso nao desfaz a conclusao.
  begin
    perform public.publicar_ocorrencia_da_triagem(new.id);
  exception when others then
    raise warning 'falha ao avisar a reprovacao da triagem % (sqlstate %, %); triagem preservada',
      new.id, sqlstate, sqlerrm;
  end;
  return null;
end;
$function$
