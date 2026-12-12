-- Etapas 204 e 215 do plano de 300 etapas (achados F558 e F238).
--
-- 204: o Kanban (src/components/kanban/useKanbanData.ts:20-25) ordena `lotes` por updated_at
-- sem filtro e a atividade recente (src/features/dashboard/hooks/useAtividadeRecente.ts:87-92,
-- :143-148) filtra status e ordena updated_at. Nenhum dos indices de `lotes` cobre status nem
-- updated_at: os existentes sao produto_id, numero_lote, created_at, conferido_por,
-- warehouse_id e o parcial (produto_id, data_validade).
--
-- 215: a produtividade (src/hooks/useProdutividade.ts:124-129, :236-241) filtra `tarefas` por
-- operador_id, status = 'concluida' e updated_at >= inicio. Os indices de `tarefas` cobrem
-- operador_id (duas vezes), status+created_at, created_at, prioridade+created_at parcial --
-- nenhum com updated_at.
--
-- Ganho medido no ensaio (Postgres 17; 20.000 lotes / 21.600 tarefas concluidas em 120 dias):
--   divergencia de lotes   8,34 ms -> 0,13 ms
--   Kanban (500 linhas)    6,63 ms -> 0,42 ms
--   produtividade 7 dias   6,99 ms Seq Scan -> 0,27 ms Bitmap Index Scan
-- Com menos de ~1.000 linhas o planner prefere seq scan e nao ha diferenca mensuravel.
--
-- POR QUE SEM CONCURRENTLY: o caminho canonico de deploy (`supabase db push`, `migration up`)
-- roda cada migration dentro de um bloco de transacao, e `CREATE INDEX CONCURRENTLY` falha ali
-- com "cannot run inside a transaction block". Como o replay de CI tambem precisa passar, a
-- versao daqui e a bloqueante. Em banco grande e com trafego (producao), se o lock do indice
-- pesar, rodar manualmente as tres sentencas com CONCURRENTLY fora de transacao antes do push:
-- a migration seguinte vira no-op por causa do `if not exists`.
-- Se um CONCURRENTLY falhar no meio, o Postgres deixa um indice INVALID: conferir `indisvalid`
-- em pg_index e `DROP INDEX CONCURRENTLY` antes de repetir.

create index if not exists idx_lotes_status_updated_at
  on public.lotes (status, updated_at desc);

create index if not exists idx_lotes_updated_at
  on public.lotes (updated_at desc);

create index if not exists idx_tarefas_operador_status_updated
  on public.tarefas (operador_id, status, updated_at desc);
