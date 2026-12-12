-- PERF215: a produtividade por operador (src/hooks/useProdutividade.ts:102-107) filtra `tarefas`
-- por operador_id e status = concluida e ordena/filtra por updated_at, e nenhum dos indices
-- existentes em `tarefas` contem updated_at. O lado da triagem ja estava coberto
-- (idx_eventos_triagem_operador). Indice composto na ordem das colunas filtradas.
-- `status` e o enum status_tarefa, entao o predicado usa o literal do enum.

create index if not exists idx_tarefas_operador_status_updated_at
  on public.tarefas (operador_id, status, updated_at desc);
