CREATE OR REPLACE FUNCTION public.estoki_evento_publicar(p_tipo text, p_origem text, p_dados jsonb DEFAULT '{}'::jsonb, p_ids jsonb DEFAULT '{}'::jsonb, p_chave_unica text DEFAULT NULL::text, p_versao integer DEFAULT 1)
 RETURNS uuid
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  return nullif(
    public.eventos_publicar(p_tipo, p_origem, p_dados, p_ids, p_chave_unica, p_versao),
    'sem_destino_ativo')::uuid;
end;
$function$
