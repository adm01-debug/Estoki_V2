-- Etapa 234/242 (onda invariantes) — medido em producao em 14/12/2026.
--
-- Defeito: `romaneio_itens` so tem a PK. O mesmo lote pode ser inserido duas vezes no MESMO
-- romaneio e a quantidade sai contada em dobro na conferencia de expedicao (peso, volumes e
-- baixa de estoque).
--
-- Escopo escolhido com medicao: o indice e por (romaneio_id, lote_id), NAO por lote isolado.
-- Motivo: o mesmo lote aparece legitimamente em romaneios diferentes quando a entrega e dividida
-- (status `parcial` existe em `romaneios`); proibir isso quebraria o fluxo real. Duplicata dentro
-- do mesmo romaneio e sempre erro.
--
-- Estado medido antes: 0 pares duplicados em `romaneio_itens` (nenhum lote repetido no mesmo
-- romaneio), portanto o indice sobe sem correcao de dado. Itens com `lote_id` nulo (32 linhas
-- historicas) ficam fora do indice por causa do predicado parcial.

CREATE UNIQUE INDEX IF NOT EXISTS romaneio_itens_romaneio_lote_uidx
  ON public.romaneio_itens (romaneio_id, lote_id)
  WHERE lote_id IS NOT NULL;

COMMENT ON INDEX public.romaneio_itens_romaneio_lote_uidx IS
  'Impede o mesmo lote duas vezes no mesmo romaneio; nao restringe lote repetido em romaneios distintos (entrega parcial).';
