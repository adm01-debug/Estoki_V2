CREATE OR REPLACE FUNCTION public.tg_ocorrencia_aberta_da_ocorrencia()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  -- O registro da perda nao pode depender do barramento: sem este bloco, uma
  -- falha no registro de falhas (ou na publicacao) desfaz a ocorrencia que o
  -- operador acabou de gravar.
  BEGIN
    PERFORM public.publicar_ocorrencia_aberta_da_ocorrencia(NEW.id);
  EXCEPTION WHEN others THEN
    RAISE WARNING 'RN-34: falha ao publicar ocorrencia.aberta da ocorrencia % (sqlstate %, %); perda preservada',
      NEW.id, SQLSTATE, SQLERRM;
  END;
  RETURN NULL;
END
$function$
