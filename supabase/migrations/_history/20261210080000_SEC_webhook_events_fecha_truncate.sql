-- 20261208090000_SEC_revoke_truncate_authenticated.sql fez a varredura uma unica vez: todo
-- CREATE TABLE depois dela volta a nascer com o grant padrao do Supabase
-- (`authenticated=arwdDxtm`), que inclui TRUNCATE -- e TRUNCATE nao passa por RLS. `webhook_events`
-- (20261210070000, a migration anterior a esta) nasceu assim: medido em producao em 10/12/2026,
-- `authenticated` tinha TRUNCATE/TRIGGER/REFERENCES/MAINTAIN e ainda INSERT/UPDATE/DELETE que a
-- tabela nunca quis dar (o desenho e service_role grava, authenticated so le via policy admin).
--
-- Fecha os dois lados do problema:
-- (1) a tabela que ja existe com o grant errado;
-- (2) `ALTER DEFAULT PRIVILEGES` para a PROXIMA tabela nao repetir isto -- sem isto, toda nova
--     migration que criar tabela reabre o mesmo buraco que 20261208090000 tentou fechar.
-- TRUNCATE/TRIGGER/REFERENCES/MAINTAIN nao sao usados pelo app em nenhuma tabela (mesma prova de
-- 20261208090000); por isso o default muda para TODAS as tabelas futuras, nao so esta.
-- INSERT/UPDATE/DELETE NAO entram no default: a maioria das tabelas futuras precisa deles para
-- `authenticated` (o app escreve via PostgREST) -- so webhook_events, pelo proprio desenho desta
-- tabela, perde os tres agora.
revoke truncate, trigger, references, insert, update, delete
  on public.webhook_events from authenticated;

do $bloco$
begin
  if current_setting('server_version_num')::int >= 170000 then
    execute 'revoke maintain on public.webhook_events from authenticated';
  end if;
end
$bloco$;

-- Isto fecha o default de QUEM cria tabela como `postgres` -- e' o que toda migration faz
-- (confirmado: webhook_events.relowner = postgres). Ha' um segundo default, dono de
-- `supabase_admin` (criado pelo provisionamento do proprio Supabase, fora do alcance de
-- `postgres`: "ERROR 42501 permission denied to change default privileges" ao tentar, medido em
-- producao em 10/12/2026), que so se aplica a tabela criada por `supabase_admin` -- o caminho do
-- Studio/editor visual, nao de migration. Essa segunda metade fica fora do alcance de qualquer
-- migration deste repo; e' a mesma classe de limitacao que ja existe para os 87 objetos
-- Lovable/Studio anteriores ao ledger (ver AGENTS.md).
alter default privileges in schema public
  revoke truncate, trigger, references on tables from authenticated;

do $bloco$
begin
  if current_setting('server_version_num')::int >= 170000 then
    execute 'alter default privileges in schema public revoke maintain on tables from authenticated';
  end if;
end
$bloco$;
