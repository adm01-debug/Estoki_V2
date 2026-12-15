-- F236: o mapa de ocupacao (src/pages/OcupacaoVisual.tsx) carrega todas as posicoes do tenant
-- e ordena por porta_palete, secao, nivel. Nenhum indice existente cobre essa ordenacao, entao
-- o Postgres ordena a tabela inteira em memoria a cada carga. `tenant_id` vem primeiro porque a
-- policy de isolamento filtra por ele antes de qualquer ordenacao.
CREATE INDEX IF NOT EXISTS idx_posicoes_mapa_ordem
  ON public.posicoes_estoque (tenant_id, porta_palete, secao, nivel);

ANALYZE public.posicoes_estoque;