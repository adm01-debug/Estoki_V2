-- V11: o backup-database enviava para o bucket 'backups', que nunca existiu em producao.
-- Sem o bucket todo backup falhava no upload e a resposta continuava success: true.
insert into storage.buckets (id, name, public)
values ('backups', 'backups', false)
on conflict (id) do nothing;