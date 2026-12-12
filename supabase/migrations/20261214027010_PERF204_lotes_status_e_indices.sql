-- PERF204 / drift de schema: `public.lotes` NAO tem a coluna `status`, mas o codigo inteiro a usa
-- e src/integrations/supabase/types.ts:2697 declara `status: status_recebimento` (logo a coluna
-- existia no banco de onde os tipos foram gerados; as migrations do repo perderam ela):
--   src/pages/Lotes.tsx:85  select * (renderiza badge de status)
--   src/pages/Lotes.tsx:132 update({ status }) — bloquear/quarentenar (V056)
--   src/features/dashboard/hooks/useAtividadeRecente.ts:88  .eq("status","divergencia")
--   src/features/dashboard/hooks/useAtividadeRecente.ts:145 .in("status",["recebido","conferido"])
-- Sem a coluna, essas tres consultas falham e o dashboard mostra 0 divergencias e 0 recebimentos.
--
-- Tambem faltavam indices para o ORDER BY dessas telas:
--   useAtividadeRecente.ts:87-92 e :143-148 (ORDER BY updated_at, limit 5)
--   src/components/kanban/useKanbanData.ts:18-25 (ORDER BY updated_at, limit 500)
--
-- Default 'recebido': lote nasce quando a mercadoria chega; o backfill dos lotes existentes usa
-- o mesmo valor. Nao muda RLS nem GRANT (as policies de lotes ja exigem papel para escrita).

alter table public.lotes
  add column if not exists status public.status_recebimento not null default 'recebido';

create index if not exists idx_lotes_status_updated_at on public.lotes (status, updated_at desc);
create index if not exists idx_lotes_updated_at on public.lotes (updated_at desc);
