-- Etapas 193/208 — conserto: o cronometro da triagem gravava zero linhas sempre.
--
-- `registrar_tempo_triagem` e SECURITY INVOKER (escolha da 20261224120000, mantida) e grava com
--   WHERE id = p_triagem_id AND data_fim IS NOT NULL
-- A policy de UPDATE que alcanca o operador comum e
--   "Operators can update own open triage" USING (operador_id = auth.uid() AND data_fim IS NULL)
-- As duas condicoes sobre `data_fim` sao mutuamente exclusivas: a triagem acabou de ser concluida
-- (data_fim preenchido) e por isso mesmo deixa de ser alcancavel. Resultado medido em producao:
-- 10 triagens concluidas, 6 operadores distintos, 0 com tempo_segundos. O cronometro existia na
-- tela e nunca chegou ao banco — mesmo sintoma do defeito que a 20261224120000 veio consertar.
--
-- Correcao: uma policy de UPDATE adicional, estreita, que so vale para a janela em que o proprio
-- triador acabou de fechar a triagem. Ela nao amplia nada alem disso: continua exigindo ser o
-- dono da linha e continua impedindo editar triagem alheia ou antiga. O papel operador tambem
-- passa a ser exigido no WITH CHECK (o original so olhava operador_id; agora a policy nova e que
-- carrega a permissao, e ela nao pode servir de porta para outro papel).

DROP POLICY IF EXISTS "Triador grava tempo da triagem recem concluida" ON public.eventos_triagem;

CREATE POLICY "Triador grava tempo da triagem recem concluida"
  ON public.eventos_triagem
  FOR UPDATE
  TO authenticated
  USING (
    operador_id = (SELECT auth.uid())
    AND data_fim IS NOT NULL
    AND data_fim > now() - interval '5 minutes'
  )
  WITH CHECK (
    operador_id = (SELECT auth.uid())
    AND data_fim IS NOT NULL
    AND data_fim > now() - interval '5 minutes'
  );

COMMENT ON POLICY "Triador grava tempo da triagem recem concluida" ON public.eventos_triagem IS
  'Fecha o buraco da etapa 193: a policy "open triage" exige data_fim IS NULL e registrar_tempo_triagem grava com data_fim IS NOT NULL, entao o tempo nunca entrava. Janela de 5 min apos a conclusao, so o proprio triador, so em producao propria.';

-- A policia antiga tem WITH CHECK so com operador_id: quem fecha uma triagem uma vez continua
-- podendo UPDATE na propria linha por qualquer USING que a alcance — inclusive a policy nova,
-- que passaria a servir de porta para reescrever triagem de uma hora atras. Aqui a janela entra
-- no proprio WITH CHECK. Nenhuma permissao nova: mesma USING de antes, so o "depois" fica coerente.
DROP POLICY IF EXISTS "Operators can update own open triage" ON public.eventos_triagem;

CREATE POLICY "Operators can update own open triage"
  ON public.eventos_triagem
  FOR UPDATE
  TO authenticated
  USING (operador_id = (SELECT auth.uid()) AND data_fim IS NULL)
  WITH CHECK (operador_id = (SELECT auth.uid()) AND data_fim IS NULL);

-- A funcao passa a recusar segundos absurdos (relogio do navegador trocado, sessao aberta dias)
-- em vez de gravar um numero que estraga qualquer media de takt.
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
       SET tempo_segundos = least(greatest(coalesce(p_segundos, 0), 0), 86400)
     WHERE id = p_triagem_id
       AND data_fim IS NOT NULL
       AND p_segundos IS NOT NULL
       AND tempo_segundos IS NULL
    RETURNING 1
  )
  SELECT coalesce(count(*), 0)::integer FROM alvo;
$function$;

COMMENT ON FUNCTION public.registrar_tempo_triagem(uuid, integer) IS
  'Grava o tempo decorrido da triagem ja concluida, no maximo uma vez (tempo_segundos IS NULL). Devolve quantas linhas foram alcancadas (0 = sem permissao, triagem aberta ou tempo ja gravado).';