-- ENUM: o enum `status_recebimento` no banco tem
--   aguardando, chegou, conferencia, divergencia, ok, finalizado, quarentena
-- mas o codigo e src/integrations/supabase/types.ts usam
--   aguardando, em_transito, recebido, em_conferencia, conferido, divergencia, cancelado, quarentena
-- (ver src/pages/Lotes.tsx:72-81 e o comentario V056 em Lotes.tsx:130). Resultado: qualquer
-- escrita com 'recebido', 'conferido', 'em_conferencia', 'em_transito' ou 'cancelado' falha com
-- invalid input value for enum status_recebimento. Verificado no ensaio: insert em recebimentos
-- com status 'pendente' ja falhava; 'recebido' tambem nao existe.
--
-- Correcao aditiva (nao destrutiva): so acrescenta os valores que o codigo usa. Os valores
-- legados (chegou, conferencia, ok, finalizado) continuam validos. Um valor novo de enum so pode
-- ser usado depois do commit, por isso esta migration e separada da que cria a coluna lotes.status.

alter type public.status_recebimento add value if not exists 'em_transito';
alter type public.status_recebimento add value if not exists 'recebido';
alter type public.status_recebimento add value if not exists 'em_conferencia';
alter type public.status_recebimento add value if not exists 'conferido';
alter type public.status_recebimento add value if not exists 'cancelado';
