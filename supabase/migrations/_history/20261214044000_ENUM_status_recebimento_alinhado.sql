-- ENUM: o tipo `status_recebimento` no banco tem
--   aguardando, chegou, conferencia, divergencia, ok, finalizado, quarentena
-- mas o codigo e src/integrations/supabase/types.ts usam
--   aguardando, em_transito, recebido, em_conferencia, conferido, divergencia, cancelado, quarentena
-- (ver os statusConfig em src/pages/Lotes.tsx e o fluxo de conferencia de recebimento).
--
-- Consequencia medida no ensaio: qualquer escrita com 'recebido', 'conferido',
-- 'em_conferencia', 'em_transito' ou 'cancelado' falha com
--   invalid input value for enum status_recebimento: "recebido"
-- ou seja, `lotes.status` (recriada pela migration das etapas 080/204) e `recebimentos.status`
-- nao aceitam os valores que a propria tela de Lotes oferece.
--
-- Correcao aditiva (nao destrutiva): so acrescenta os valores que o codigo usa. Os valores
-- legados (chegou, conferencia, ok, finalizado) continuam validos e nenhum dado e reescrito.
-- Nao e possivel alterar o enum e usar o valor novo na mesma transacao, por isso esta migration
-- nao cria coluna nenhuma — ela apenas alinha o vocabulario.

alter type public.status_recebimento add value if not exists 'em_transito';
alter type public.status_recebimento add value if not exists 'recebido';
alter type public.status_recebimento add value if not exists 'em_conferencia';
alter type public.status_recebimento add value if not exists 'conferido';
alter type public.status_recebimento add value if not exists 'cancelado';
