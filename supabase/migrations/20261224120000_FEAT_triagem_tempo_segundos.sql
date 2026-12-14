-- Etapas 193/208: o cronometro da triagem existia so na tela.
--
-- `useTriagemTimer` roda no formulario desde a etapa 178 e o valor era descartado no submit
-- (`FormularioTriagem.tsx:376` chamava `pararTimer()` sem usar o retorno). Sem o tempo gravado
-- nao se mede takt real nem se audita "quanto tempo esta triagem levou".
--
-- O que NAO muda: `concluir_triagem` (RB-100) fica intacta — ela ja grava checklist e
-- amostragem em `eventos_triagem`. Reescrever aquele corpo para acrescentar um parametro
-- arriscaria as travas de quantidade/fila. O tempo entra por uma funcao propria, aditiva.

ALTER TABLE public.eventos_triagem
  ADD COLUMN IF NOT EXISTS tempo_segundos integer;

COMMENT ON COLUMN public.eventos_triagem.tempo_segundos IS
  'Segundos entre o inicio do formulario e a conclusao da triagem (etapas 193/208). Nulo nas triagens anteriores.';

-- SECURITY INVOKER de proposito: a RLS de UPDATE de `eventos_triagem` continua decidindo quem
-- grava. Concluida a triagem (`data_fim` preenchido), so o proprio triador/admin alcanca a linha.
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

GRANT EXECUTE ON FUNCTION public.registrar_tempo_triagem(uuid, integer) TO authenticated;
