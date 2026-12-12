-- F724: o formulário de triagem coleta contagem aprovada/reprovada/conserto, checklist e
-- amostragem, mas só gravava resultado/observacoes. Esses dados ficavam no estado React e
-- sumiam ao sair da tela; o "Parcial" previsto em docs/agentes/regras-dominio.md não tinha
-- caminho (o vocabulário de eventos_triagem.resultado usa "ressalva" para aprovado-com-ressalva).
ALTER TABLE public.eventos_triagem
  ADD COLUMN IF NOT EXISTS quantidade_aprovada integer,
  ADD COLUMN IF NOT EXISTS quantidade_reprovada integer,
  ADD COLUMN IF NOT EXISTS quantidade_conserto integer,
  ADD COLUMN IF NOT EXISTS checklist jsonb,
  ADD COLUMN IF NOT EXISTS amostragem jsonb;

COMMENT ON COLUMN public.eventos_triagem.quantidade_aprovada IS
  'Peças aprovadas na conferência da triagem (F724).';
COMMENT ON COLUMN public.eventos_triagem.quantidade_reprovada IS
  'Peças reprovadas na conferência da triagem (F724).';
COMMENT ON COLUMN public.eventos_triagem.quantidade_conserto IS
  'Peças encaminhadas ao setor de conserto (F724).';
COMMENT ON COLUMN public.eventos_triagem.checklist IS
  'Mapa {item_id: boolean} do checklist de triagem (F724).';
COMMENT ON COLUMN public.eventos_triagem.amostragem IS
  'Criterios e selo da amostragem aplicada (F724).';

-- F724 (parte 2): os volumes da conferencia de recebimento (quantidade, integridade e handoff
-- para triagem) eram gerados em memoria por Math.ceil e perdidos ao sair da tela.
ALTER TABLE public.lotes
  ADD COLUMN IF NOT EXISTS volumes_conferencia jsonb;

COMMENT ON COLUMN public.lotes.volumes_conferencia IS
  'Volumes da conferencia: [{id, qtdContada, integridade, conferido, handoffConfirmado}] (F724).';
