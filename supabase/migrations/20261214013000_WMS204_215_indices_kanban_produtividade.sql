-- Etapas 204 e 215 do plano de 300 etapas (achados F558 e F238).
--
-- 204: o Kanban (src/components/kanban/useKanbanData.ts:20-25) ordena `lotes` por updated_at
-- sem filtro e a atividade recente (src/features/dashboard/hooks/useAtividadeRecente.ts:87-92,
-- :143-148) filtra status e ordena updated_at. Nenhum dos indices de `lotes` cobre status nem
-- updated_at: os existentes sao produto_id, numero_lote, created_at, conferido_por,
-- warehouse_id e o parcial (produto_id, data_validade).
--
-- 215: a produtividade (src/hooks/useProdutividade.ts:102-107) filtra `tarefas` por
-- operador_id, status = 'concluida' e updated_at >= inicio. Os indices de `tarefas` cobrem
-- operador_id (duas vezes), status+created_at, created_at, prioridade+created_at parcial --
-- nenhum com updated_at.
--
-- ATENCAO: CREATE INDEX CONCURRENTLY nao roda dentro de transacao. Aplicar pelo
-- `supabase db push` / `migration up` falha com "cannot run inside a transaction block":
-- aplicar statement a statement, fora de transacao, como o plano manda. Se um deles falhar
-- no meio, o Postgres deixa um indice INVALID -- conferir `indisvalid` em pg_index e dropar
-- com DROP INDEX CONCURRENTLY antes de tentar de novo.

create index concurrently if not exists idx_lotes_status_updated_at
  on public.lotes (status, updated_at desc);

create index concurrently if not exists idx_lotes_updated_at
  on public.lotes (updated_at desc);

create index concurrently if not exists idx_tarefas_operador_status_updated
  on public.tarefas (operador_id, status, updated_at desc);
