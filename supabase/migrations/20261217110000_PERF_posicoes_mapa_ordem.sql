-- F236 (etapa 236): o mapa de ocupacao (src/pages/OcupacaoVisual.tsx) carrega todas as posicoes do
-- tenant e ordena por porta_palete, secao, nivel. Nenhum dos 11 indices existentes cobre essa
-- ordenacao (todos sao de coluna unica ou filtro parcial), entao o Postgres ordena a tabela inteira
-- em memoria a cada carga de 30 s. `tenant_id` vem primeiro porque a policy de isolamento filtra por
-- ele antes de qualquer ordenacao.
--
-- Efeito hoje e estrutural: a tabela tem 164 linhas em producao e o planner ainda prefere seq scan.
-- O indice existe para manter a ordenacao coberta quando o numero de posicoes crescer (novo armazem,
-- multi-tenant), sem custo relevante de escrita nesse tamanho.
CREATE INDEX IF NOT EXISTS idx_posicoes_mapa_ordem
  ON public.posicoes_estoque (tenant_id, porta_palete, secao, nivel);

ANALYZE public.posicoes_estoque;