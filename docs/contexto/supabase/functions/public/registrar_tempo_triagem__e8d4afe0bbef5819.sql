CREATE OR REPLACE FUNCTION public.registrar_tempo_triagem(p_triagem_id uuid, p_segundos integer)
 RETURNS integer
 LANGUAGE sql
 SET search_path TO 'public'
AS $function$
  WITH alvo AS (
    UPDATE public.eventos_triagem
       SET tempo_segundos = greatest(coalesce(p_segundos, 0), 0)
     WHERE id = p_triagem_id
       AND data_fim IS NOT NULL
       AND p_segundos IS NOT NULL
    RETURNING 1
  )
  SELECT coalesce(count(*), 0)::integer FROM alvo;
$function$
