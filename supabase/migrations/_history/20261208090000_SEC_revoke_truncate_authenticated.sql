-- SEC: fecha TRUNCATE/REFERENCES/TRIGGER/MAINTAIN de `authenticated` em public.
--
-- Causa: o grant padrao do Supabase (`GRANT ALL ON ALL TABLES`) deixa o ACL de toda tabela nova
-- como `authenticated=arwdDxtm`, e a varredura de 20261126180000_SEC_revoke_anon_dml.sql so
-- limpou `anon`. Medido em producao em 07/12: 91 das 96 tabelas de public com
-- has_table_privilege('authenticated', ..., 'TRUNCATE') = true; `anon` = 0.
--
-- Por que e' grave: TRUNCATE NAO passa por RLS. Nao existe policy que o barre. Qualquer usuario
-- logado (inclusive o perfil mais baixo: operador, conferente) pode zerar produtos, posicoes_estoque,
-- stock_movements, nfe_documents, audit_log, tenant_members... com uma unica chamada. A RLS que fecha
-- 96/96 tabelas nao protege contra ele.
--
-- MAINTAIN (PG17+) abre VACUUM/ANALYZE/CLUSTER/REFRESH MATERIALIZED VIEW pelo cliente: e' vetor de
-- negacao de servico (CLUSTER reescreve a tabela travando-a) e de manipulacao de plano.
-- TRIGGER permite que o cliente crie gatilhos em tabela publica -- e' elevacao de privilegio.
-- REFERENCES permite que o cliente crie FK para tabela que ele nao pode ler.
--
-- Nenhum destes quatro privilegios e' usado pelo app: o front so faz select/insert/update/delete via
-- PostgREST, e as escritas privilegiadas passam por SECURITY DEFINER ou service_role. `service_role`
-- mantem TRUNCATE (rotinas de manutencao), `authenticated` perde.
--
-- Prova: (a) 0 tabelas com TRUNCATE/REFERENCES/TRIGGER/MAINTAIN para authenticated,
--        (b) service_role nao perdeu nada, (c) authenticated nao perdeu SELECT/INSERT/UPDATE/DELETE.

do $bloco$
declare
  r record;
begin
  for r in
    select c.oid::regclass as nome
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p', 'f')
  loop
    -- MAINTAIN so existe a partir do PG17; pedir o privilegio em versao anterior aborta a
    -- migration inteira ("unrecognized privilege type"), por isso ele sai em statement proprio.
    execute format(
      'revoke truncate, references, trigger on %s from authenticated', r.nome);
    if current_setting('server_version_num')::int >= 170000 then
      execute format('revoke maintain on %s from authenticated', r.nome);
    end if;
  end loop;
end
$bloco$;

do $prova$
declare
  restou text;
begin
  select string_agg(c.relname, ', ' order by c.relname) into restou
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
    and c.relkind in ('r', 'p', 'f')
    and (
      has_table_privilege('authenticated', c.oid, 'TRUNCATE')
      or has_table_privilege('authenticated', c.oid, 'TRIGGER')
      or has_table_privilege('authenticated', c.oid, 'REFERENCES')
      or (current_setting('server_version_num')::int >= 170000
          and has_table_privilege('authenticated', c.oid, 'MAINTAIN'))
    );

  if restou is not null then
    raise exception 'authenticated ainda pode truncar/criar trigger/referenciar: %', restou;
  end if;

  if not has_table_privilege('service_role', 'public.produtos', 'TRUNCATE') then
    raise exception 'service_role perdeu TRUNCATE: rotinas de manutencao quebram';
  end if;

  if not has_table_privilege('authenticated', 'public.produtos', 'SELECT')
     or not has_table_privilege('authenticated', 'public.produtos', 'INSERT') then
    raise exception 'authenticated perdeu DML em produtos: o app quebra';
  end if;

  raise notice 'fechado: authenticated sem truncate/references/trigger/maintain em public';
end
$prova$;