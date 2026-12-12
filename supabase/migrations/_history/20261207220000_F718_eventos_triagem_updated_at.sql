-- F718: finalizar uma triagem era impossivel.
--
-- Medido em producao 07/12/2026: qualquer UPDATE em `eventos_triagem` (inclusive o que
-- preenche `data_fim`) falha com
--   42703 record "new" has no field "updated_at"
-- O gatilho `tr_eventos_triagem_updated_at` chama `update_updated_at_column()`, que faz
-- `NEW.updated_at = now()`, mas a tabela nunca teve a coluna. E o unico caso entre os
-- gatilhos desse tipo em `public` (conferido em pg_trigger x pg_attribute).
--
-- Aditiva e idempotente; as 12 linhas existentes recebem o proprio created_at.

alter table public.eventos_triagem
  add column if not exists updated_at timestamptz;

update public.eventos_triagem set updated_at = created_at where updated_at is null;

alter table public.eventos_triagem
  alter column updated_at set default now(),
  alter column updated_at set not null;
