-- Etapa 292: impedir devolucao/troca duplicada do mesmo item do mesmo pedido.
--
-- `src/hooks/useTrocasDevolucoes.ts` (criarRegistro) so faz um INSERT simples: reenviar o formulario
-- (duplo clique, retry de rede, aba repetida) cria duas linhas ativas para o mesmo pedido+item, e as
-- duas passam pelo fluxo de credito e de reposicao de estoque — o mesmo material volta duas vezes.
--
-- Medido em producao em 11/12/2026: 30 linhas, 21 ativas (aberto/em_analise/aprovado/em_transito),
-- ZERO duplicatas com a chave abaixo. Indice pode ser criado sem limpeza previa.
--
-- Item = produto_id quando o SKU resolveu no catalogo; senao sku; senao o texto de `produto`.
-- `recusado`, `recebido` e `finalizado` ficam FORA do indice: encerrado o ciclo, uma nova devolucao
-- do mesmo item e legitima.
--
-- Reversao: DROP INDEX IF EXISTS public.trocas_devolucoes_item_ativo_uidx;

CREATE UNIQUE INDEX IF NOT EXISTS trocas_devolucoes_item_ativo_uidx
  ON public.trocas_devolucoes (
    tenant_id,
    pedido,
    COALESCE(produto_id::text, sku, produto)
  )
  WHERE status IN ('aberto', 'em_analise', 'aprovado', 'em_transito');

COMMENT ON INDEX public.trocas_devolucoes_item_ativo_uidx IS
  'Etapa 292: no maximo uma devolucao/troca ativa por pedido+item. Encerrada (recusado/recebido/finalizado), libera.';