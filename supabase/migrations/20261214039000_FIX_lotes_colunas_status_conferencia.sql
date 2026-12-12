-- Restaura as colunas de public.lotes que a cadeia de migrations nao cria.
--
-- Causa raiz: 20251220131737:2-12 comeca com
--   CREATE TYPE public.status_recebimento AS ENUM (...)
-- mas o tipo ja havia sido criado por 20251220114459:5. Sem `if not exists` e sem guarda, a migration
-- aborta na primeira linha e o ALTER TABLE que adiciona as sete colunas nunca roda. Confirmado no replay
-- (.qa-report/migrations-replay.md): `20251220131737 | type "status_recebimento" already exists`.
--
-- Efeito: src/integrations/supabase/types.ts (gerado do banco de producao) declara
-- lotes.status/quantidade_pedida/previsao_chegada/observacoes_conferencia/conferido_por/data_conferencia,
-- e a UI consulta essas colunas:
--   src/components/kanban/useKanbanData.ts:18-25  -> select com status, order updated_at (lanca erro)
--   src/features/dashboard/hooks/useAtividadeRecente.ts:87-92,143-148 -> select com status
--   src/features/receiving/** (formulario, conferencia, importacao de NF)
-- Em um ambiente criado do zero pela cadeia de migrations essas telas quebram com
-- `column lotes.status does not exist` (42703), e 20260519174247 tambem falha por `conferido_por`.
--
-- Em producao as colunas ja existem: tudo aqui e `if not exists`, entao o apply e no-op onde ja foram
-- criadas por outro caminho (o banco live recebeu o schema pela UI do Lovable, nao pelas migrations).
-- Nenhuma coluna existente e alterada, renomeada ou preenchida.

do $$
begin
  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where n.nspname = 'public' and t.typname = 'status_recebimento') then
    create type public.status_recebimento as enum
      ('aguardando','em_transito','recebido','em_conferencia','conferido','divergencia','cancelado');
  end if;
end $$;

alter table public.lotes
  add column if not exists status public.status_recebimento not null default 'aguardando',
  add column if not exists quantidade_pedida integer,
  add column if not exists previsao_chegada date,
  add column if not exists observacoes_conferencia text,
  add column if not exists conferido_por uuid,
  add column if not exists data_conferencia timestamp with time zone;

-- Ordem de leitura das telas de abertura (etapa 204 preparada aqui apenas quanto a coluna; o indice
-- entra na etapa 204). Sem indice ainda, mas a coluna precisa existir para a tela nao quebrar.
comment on column public.lotes.status is
  'Ciclo do lote: aguardando -> em_transito -> recebido -> em_conferencia -> conferido | divergencia -> cancelado.';