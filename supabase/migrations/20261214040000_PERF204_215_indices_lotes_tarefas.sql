-- Etapas 204 e 215 do plano de 300 etapas (docs/qa/07-PLANO-300-ETAPAS.md).
--
-- 204 — telas de abertura do operador ordenam public.lotes por updated_at, com e sem filtro de status:
--   src/features/dashboard/hooks/useAtividadeRecente.ts:87-92    .eq("status","divergencia") .order(updated_at).limit(5)
--   src/features/dashboard/hooks/useAtividadeRecente.ts:143-148  .in("status",[recebido,conferido]).order(updated_at).limit(5)
--   src/components/kanban/useKanbanData.ts:18-25                 (sem filtro) .order(updated_at).limit(500)
--   Nenhum dos indices de lotes cobria status nem updated_at (so produto_id, data_validade, numero_lote,
--   created_at, conferido_por, warehouse_id, tenant_id e o parcial de saldo).
--
-- 215 — a consulta de produtividade filtra tarefas por operador_id, status='concluida' e updated_at >= inicio:
--   src/hooks/useProdutividade.ts:124-129 e :236-241
--   Nenhum indice de tarefas continha updated_at; idx_tarefas_pendentes cobre so pendente/em_andamento.
--
-- Medido em ensaio28 (Postgres 17, replay completo da cadeia + este arquivo), com 20.000 lotes
-- (2.857 em divergencia) e 21.600 tarefas concluidas de um operador espalhadas em 120 dias:
--   204 divergencia  antes: Seq Scan + top-N heapsort 8,34 ms | depois: Index Scan 0,13 ms
--   204 kanban 500   antes: Seq Scan + top-N heapsort 6,63 ms | depois: Index Scan 0,42 ms
--   215 produtividade antes: Seq Scan 6,99 ms              | depois: Bitmap Index Scan 0,27 ms
--     (nos dois casos da 204 o planner escolhe idx_lotes_updated_at; idx_lotes_status_updated_at serve
--      quando o filtro de status e mais seletivo que a janela de updated_at.)
-- Depende das colunas status/updated_at de lotes existirem -- garantidas por
-- 20261214039000_FIX_lotes_colunas_status_conferencia.sql, no mesmo PR.
--
-- Sobre CONCURRENTLY: o plano sugeria CREATE INDEX CONCURRENTLY aplicado fora da transacao. Aqui fica o
-- CREATE INDEX comum porque a cadeia de migrations e aplicada dentro de transacao (CLI `db push` e o replay
-- de CI), onde CONCURRENTLY falha. Em producao com volume que justifique, aplique os dois comandos
-- manualmente com CONCURRENTLY antes de rodar a migration -- os `if not exists` tornam o apply seguinte no-op.
--
-- Custo: tres btree em tabelas quentes; escritas de lotes/tarefas passam a manter mais tres indices.

create index if not exists idx_lotes_status_updated_at
  on public.lotes (status, updated_at desc);

create index if not exists idx_lotes_updated_at
  on public.lotes (updated_at desc);

create index if not exists idx_tarefas_operador_status_updated_at
  on public.tarefas (operador_id, status, updated_at desc);