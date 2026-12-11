-- PERF (etapas 204 e 215 do plano de 300): dois indices que faltavam para consultas quentes do WMS.
--
-- 204 - Kanban de lotes (src/components/kanban/useKanbanData.ts:19-24):
--   select ... from lotes order by updated_at desc limit 500
--   e a atividade recente do dashboard (useAtividadeRecente.ts:89-92):
--   select ... from lotes where status = 'divergencia' order by updated_at desc limit 5
--   Nao havia indice em lotes(updated_at) nem em lotes(status, updated_at): as duas faziam
--   varredura completa + sort, a primeira a cada 30 s (refetchInterval do Kanban).
--
-- 215 - Filtro de produtividade (src/hooks/useProdutividade.ts:121-131 e :231-240):
--   select ... from tarefas where operador_id = ? and status = 'concluida'
--                            and updated_at >= ? [and warehouse_id = ?]
--   Os indices existentes (idx_tarefas_operador, idx_tarefas_pendentes parcial,
--   idx_tarefas_status_created_at, idx_tarefas_warehouse) nao cobrem operador_id + status + data.
--   A coluna de referencia e updated_at, que e' o campo filtrado pelas consultas (nao data_conclusao).
--
-- Guardas por coluna de proposito: a migration 20251220131737 (que adiciona lotes.status) nao
-- replaya num banco vazio -- o tipo status_recebimento ja existe quando ela roda, entao o ALTER
-- TABLE nao executa. Sem a guarda, este arquivo entraria no baseline do gate migrations-replay
-- como regressao. Em producao, onde o ALTER aplicou, os indices sao criados normalmente.
--
-- Sem CONCURRENTLY: o aplicador executa o arquivo como comando unico e CONCURRENTLY nao roda em
-- transacao. lotes e tarefas sao tabelas operacionais pequenas; o lock de escrita e' de segundos.
-- Reversivel: drop index if exists de cada um (nenhum sustenta constraint ou unicidade).

do $idx_lotes$
begin
  if exists (
    select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'lotes'
       and column_name in ('status', 'updated_at')
     having count(*) = 2
  ) then
    execute 'create index if not exists idx_lotes_status_updated_at
               on public.lotes (status, updated_at desc)';
  else
    raise notice 'lotes.status ausente neste banco; idx_lotes_status_updated_at fica para o apply em producao';
  end if;
end
$idx_lotes$;

do $idx_tarefas$
begin
  if exists (
    select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'tarefas'
       and column_name in ('operador_id', 'status', 'updated_at')
     having count(*) = 3
  ) then
    execute 'create index if not exists idx_tarefas_operador_status_updated_at
               on public.tarefas (operador_id, status, updated_at desc)
               where operador_id is not null';
  else
    raise notice 'tarefas sem operador_id/status/updated_at neste banco; indice nao criado';
  end if;
end
$idx_tarefas$;