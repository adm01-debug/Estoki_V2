-- FIX: 12 colunas existem em producao (src/integrations/supabase/types.ts) e em nenhuma
-- migration do repositorio, entao qualquer ambiente reconstruido pelo replay nasce sem elas
-- e as telas que as usam quebram.
--
-- Divergencia medida tabela a tabela (types.ts x replay limpo), 5 tabelas:
--   armazens        -> capacidade_total, responsavel_id
--   clientes        -> cpf_cnpj
--   feature_flags   -> updated_by
--   lotes           -> status, quantidade_pedida, previsao_chegada, observacoes_conferencia,
--                      conferido_por, data_conferencia
--   serial_numbers  -> numero_serial, posicao_id
--
-- Origem: 20251220131737 aborta no replay (CREATE TYPE status_recebimento duplicado) e leva
-- junto o ALTER TABLE lotes que criava as seis colunas. As demais nunca foram escritas em
-- migration nenhuma -- nasceram direto no painel/producao.
--
-- Consumidores reais que dependem delas hoje:
--   lotes.status                -> useKanbanData, useAtividadeRecente, F720 (trigger de inspecao)
--   serial_numbers.numero_serial-> src/pages/serials/SerialsPage.tsx (ordena por ela; `codigo` nao existe em producao como coluna de negocio)
--   clientes.cpf_cnpj           -> src/lib/validations/cadastros.ts (formulario de cliente)
--   armazens.capacidade_total   -> src/lib/validations/cadastros.ts (formulario de armazem)
--   feature_flags.updated_by    -> src/pages/admin/FeatureFlagsPage.tsx
--
-- Em producao todas ja existem: ADD COLUMN IF NOT EXISTS e no-op. Os tipos seguem types.ts;
-- lotes.status repete a definicao original (NOT NULL DEFAULT 'aguardando'), que e o que os
-- INSERTs de lote do app esperam.

do $mig$
begin
  if to_regclass('public.armazens') is not null then
    execute 'alter table public.armazens add column if not exists capacidade_total numeric';
    execute 'alter table public.armazens add column if not exists responsavel_id uuid';
  end if;

  if to_regclass('public.clientes') is not null then
    execute 'alter table public.clientes add column if not exists cpf_cnpj text';
  end if;

  if to_regclass('public.feature_flags') is not null then
    execute 'alter table public.feature_flags add column if not exists updated_by uuid';
  end if;

  if to_regclass('public.lotes') is not null then
    execute 'alter table public.lotes add column if not exists status status_recebimento not null default ''aguardando''';
    execute 'alter table public.lotes add column if not exists quantidade_pedida integer';
    execute 'alter table public.lotes add column if not exists previsao_chegada date';
    execute 'alter table public.lotes add column if not exists observacoes_conferencia text';
    execute 'alter table public.lotes add column if not exists conferido_por uuid';
    execute 'alter table public.lotes add column if not exists data_conferencia timestamptz';
  end if;

  if to_regclass('public.serial_numbers') is not null then
    execute 'alter table public.serial_numbers add column if not exists numero_serial text';
    execute 'alter table public.serial_numbers add column if not exists posicao_id uuid';
  end if;
end
$mig$;
