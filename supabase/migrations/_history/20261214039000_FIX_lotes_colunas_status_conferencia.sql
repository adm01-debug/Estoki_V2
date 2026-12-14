-- Restaura o schema de public.lotes que a cadeia de migrations nao cria (colunas e valores do enum).
--
-- Causa raiz: 20251220131737:2 comeca com
--   CREATE TYPE public.status_recebimento AS ENUM ('aguardando','chegou','conferencia','divergencia','ok','finalizado')
-- mas o tipo ja existia desde 20251220114459:5 (com esses mesmos valores). Sem `if not exists`, a migration
-- aborta na primeira linha, e o ALTER TABLE public.lotes logo abaixo (20251220131737:4-12) nunca roda.
-- Confirmado no replay (.qa-report/migrations-replay.md):
--   `20251220131737 | type "status_recebimento" already exists`
--   `20260519174247 | column "conferido_por" does not exist`
--
-- Dois efeitos, ambos visiveis na UI:
--   1) Colunas: src/integrations/supabase/types.ts (gerado do banco de producao) declara
--      lotes.status/quantidade_pedida/previsao_chegada/observacoes_conferencia/conferido_por/data_conferencia
--      e as telas consultam essas colunas:
--        src/components/kanban/useKanbanData.ts:18-25  -> select status + order updated_at
--        src/features/dashboard/hooks/useAtividadeRecente.ts:87-92,143-148 -> select status
--        src/features/receiving/** (formulario, conferencia, importacao de NF)
--      Num ambiente criado do zero pela cadeia, a consulta do kanban falha com
--      `column "status" does not exist` (42703).
--   2) Valores do enum: o tipo criado por 20251220114459 so tem
--      aguardando, chegou, conferencia, divergencia, ok, finalizado, quarentena,
--      enquanto types.ts (Enums.status_recebimento) e as 208 ocorrencias no codigo usam
--      em_transito, recebido, em_conferencia, conferido, cancelado. Gravar um lote com
--      status='recebido' falha com
--      `invalid input value for enum status_recebimento: "recebido"`.
--
-- Em producao colunas e valores ja existem (o schema live veio pela UI do Lovable): `add column if not exists`
-- e `add value if not exists` tornam o apply no-op. Nenhuma coluna ou valor existente e removido/alterado
-- (os valores legados chegou/conferencia/ok/finalizado ficam, mesmo fora do padrao de types.ts).
--
-- Nota: `alter type ... add value` nao pode rodar dentro de bloco DO/funcao -- por isso fica no nivel do script.

do $$
begin
  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where n.nspname = 'public' and t.typname = 'status_recebimento') then
    create type public.status_recebimento as enum
      ('aguardando','em_transito','recebido','em_conferencia','conferido','divergencia','cancelado','quarentena');
  end if;
end $$;

alter type public.status_recebimento add value if not exists 'em_transito';
alter type public.status_recebimento add value if not exists 'recebido';
alter type public.status_recebimento add value if not exists 'em_conferencia';
alter type public.status_recebimento add value if not exists 'conferido';
alter type public.status_recebimento add value if not exists 'cancelado';

alter table public.lotes
  add column if not exists status public.status_recebimento not null default 'aguardando',
  add column if not exists quantidade_pedida integer,
  add column if not exists previsao_chegada date,
  add column if not exists observacoes_conferencia text,
  add column if not exists conferido_por uuid,
  add column if not exists data_conferencia timestamp with time zone;

comment on column public.lotes.status is
  'Ciclo do lote: aguardando -> em_transito -> recebido -> em_conferencia -> conferido | divergencia -> cancelado.';