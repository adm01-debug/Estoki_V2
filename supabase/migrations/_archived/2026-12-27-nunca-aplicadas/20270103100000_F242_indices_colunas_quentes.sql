-- F242: filtros quentes sem indice declarado.
--
-- Medicao no baseline (pg_dump de producao) e no replay do schema atual: as tres
-- colunas abaixo so existem na tabela, nenhum indice as cobre (nem simples nem
-- composto). Todas entram em filtro de intervalo + ordenacao nos dashboards que
-- rodam a cada 30s em producao:
--
--   eventos_picking.data_inicio       RealtimeDashboardPage.tsx:68, useOperationalLive.ts:87,92,97
--   eventos_triagem.data_inicio       RealtimeDashboardPage.tsx:64, useOperationalLive.ts:104,108
--   metricas_operacionais.data        useKPIsOperacionais/index.ts:32-33
--
-- O padrao de consulta e `where <coluna> >= <inicio do dia> order by <coluna> desc`.
-- Por isso o indice e composto com tenant_id na frente (coluna do RLS, toda leitura
-- filtra por ela) e a coluna de data em ordem DESC, que e a da ordenacao.
-- CREATE INDEX IF NOT EXISTS deixa a migration reaplicavel sem erro.
--
-- Nada e removido e nada muda de nome.

CREATE INDEX IF NOT EXISTS idx_eventos_picking_tenant_data_inicio
  ON public.eventos_picking USING btree (tenant_id, data_inicio DESC);

CREATE INDEX IF NOT EXISTS idx_eventos_triagem_tenant_data_inicio
  ON public.eventos_triagem USING btree (tenant_id, data_inicio DESC);

CREATE INDEX IF NOT EXISTS idx_metricas_operacionais_tenant_data
  ON public.metricas_operacionais USING btree (tenant_id, data DESC);

COMMENT ON INDEX public.idx_eventos_picking_tenant_data_inicio IS
  'F242: dashboards de picking filtram por data_inicio >= hoje e ordenam desc';
COMMENT ON INDEX public.idx_eventos_triagem_tenant_data_inicio IS
  'F242: dashboards de triagem filtram por data_inicio >= hoje e ordenam desc';
COMMENT ON INDEX public.idx_metricas_operacionais_tenant_data IS
  'F242: KPIs operacionais filtram por data >= inicio e ordenam desc';
