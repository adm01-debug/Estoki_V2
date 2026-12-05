-- V11: cria o bucket do backup logico que a edge `backup-database` grava.
--
-- A edge monta o backup em memoria e faz upload em `storage.from("backups")`, mas o
-- bucket nunca foi criado em migration nem existia em producao (medido em 05/12/2026:
-- storage.buckets so tem `triagem-fotos`). Com isso todo `backup-database` falhava no
-- upload, e antes o erro era engolido e a funcao respondia `success: true`.
--
-- Bucket privado: o conteudo tem tabela inteira, nao pode ser lido pela chave publica.
-- Mesmas colunas do INSERT que ja existe em 20251220143942: o replay descartavel do CI
-- so tem o stub minimo de storage.buckets (id, name, public). Idempotente.

insert into storage.buckets (id, name, public)
values ('backups', 'backups', false)
on conflict (id) do nothing;