-- Desfaz 20270110000000_FIX_tempo_triagem_policy_janela.sql
DROP POLICY IF EXISTS "Triador grava tempo da triagem recem concluida" ON public.eventos_triagem;
DROP POLICY IF EXISTS "Operators can update own open triage" ON public.eventos_triagem;

-- Estado de producao em 30/12: a USING com data_fim IS NULL e WITH CHECK so com operador_id.
CREATE POLICY "Operators can update own open triage"
  ON public.eventos_triagem
  FOR UPDATE
  TO authenticated
  USING ((operador_id = auth.uid()) AND (data_fim IS NULL))
  WITH CHECK (operador_id = auth.uid());

CREATE OR REPLACE FUNCTION public.registrar_tempo_triagem(
  p_triagem_id uuid,
  p_segundos integer
)
RETURNS integer
LANGUAGE sql
SECURITY INVOKER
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
$function$;

COMMENT ON FUNCTION public.registrar_tempo_triagem(uuid, integer) IS
  'Grava o tempo decorrido da triagem ja concluida. Devolve quantas linhas foram alcancadas (0 = sem permissao ou triagem aberta).';