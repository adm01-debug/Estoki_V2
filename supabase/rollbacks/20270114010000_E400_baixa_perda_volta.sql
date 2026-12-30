-- Volta da 20270114010000_E400_baixa_por_perda_uma_vez.sql
-- Devolve o banco ao estado anterior: encerrar sem baixa volta a ser permitido e a funcao de baixa some.
-- As colunas ficam (dado ja gravado nao se apaga por rollback de estrutura); quem volta a versao anterior
-- ignora as tres.

DROP FUNCTION IF EXISTS public.baixar_ocorrencia_perda(uuid, uuid, text);
DROP TRIGGER IF EXISTS ocorrencia_encerrada_exige_posicao ON public.ocorrencias_perda;
DROP FUNCTION IF EXISTS public.ocorrencia_encerrada_exige_posicao();

COMMENT ON COLUMN public.ocorrencias_perda.baixado_em IS NULL;
COMMENT ON COLUMN public.ocorrencias_perda.baixa_historico_id IS NULL;
COMMENT ON COLUMN public.ocorrencias_perda.baixado_por IS NULL;

GRANT UPDATE (baixado_em, baixa_historico_id, baixado_por) ON public.ocorrencias_perda TO authenticated;