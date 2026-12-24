-- Bootstrap de um Postgres DESCARTAVEL para ensaiar as migrations (etapa 115 do
-- plano das 300). NAO e uma reimplementacao do Supabase: e o minimo de superficie
-- que o baseline de `supabase/migrations/` e as migrations novas referenciam, para
-- que `psql -v ON_ERROR_STOP=1` consiga distinguir "a migration esta errada" de
-- "falta o ambiente".
--
-- Medido no repo em 02/12/2026, por grep nas entao 212 migrations do historico:
--   auth.uid 586x · auth.users 74x · auth.role 12x · auth.jwt 9x
--   cron.job 21x · cron.unschedule 17x · cron.schedule 16x · cron.job_run_details 4x
--   net.http_post 16x · vault.decrypted_secrets 11x · vault.secrets 9x
--   storage.objects 12x · storage.foldername 5x · storage.buckets 2x
--   roles: authenticated 675x · anon 221x · service_role 151x
--
-- pg_cron e pg_net NAO existem num Postgres comum (`pg_available_extensions` nao
-- os lista). Aqui eles sao DUBLES: `cron.schedule` grava uma linha em `cron.job` e
-- `net.http_post` devolve um id. Isso e suficiente para provar que o DDL e valido
-- e idempotente; NAO prova que o job dispara em producao.

-- ---------------------------------------------------------------- papeis
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then
    create role service_role nologin noinherit bypassrls;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticator') then
    create role authenticator noinherit login;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'supabase_auth_admin') then
    create role supabase_auth_admin nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'dashboard_user') then
    create role dashboard_user nologin noinherit;
  end if;
  -- `supabase_admin` nao aparece em policy, mas o baseline (dump de producao)
  -- termina com GRANT ... para ele no schema public.
  if not exists (select 1 from pg_roles where rolname = 'supabase_admin') then
    create role supabase_admin superuser login;
  end if;
end $$;

grant anon, authenticated, service_role to authenticator;

-- ------------------------------------------------------------ extensoes
create schema if not exists extensions;
create extension if not exists "uuid-ossp" with schema extensions;
create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_trgm;
create extension if not exists unaccent;
-- As migrations chamam gen_random_uuid()/uuid_generate_v4() sem qualificar.
grant usage on schema extensions to anon, authenticated, service_role;
-- (search_path e definido pelo runner via PGOPTIONS, nao por ALTER DATABASE)

-- ------------------------------------------------------------------ auth
create schema if not exists auth;

create table if not exists auth.users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  encrypted_password text,
  email_confirmed_at timestamptz,
  raw_user_meta_data jsonb default '{}'::jsonb,
  raw_app_meta_data jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_sign_in_at timestamptz,
  banned_until timestamptz,
  deleted_at timestamptz
);

-- `auth.uid()` real le o claim `sub` do JWT que o PostgREST poe em
-- `request.jwt.claims`. O duble le a mesma GUC, entao um teste pode fazer
-- `set local request.jwt.claims = '{"sub":"<uuid>","role":"authenticated"}'`
-- e exercitar a policy de verdade.
create or replace function auth.uid() returns uuid
language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid;
$$;

create or replace function auth.role() returns text
language sql stable as $$
  select coalesce(
    nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'role', ''),
    'anon'
  );
$$;

create or replace function auth.jwt() returns jsonb
language sql stable as $$
  select coalesce(current_setting('request.jwt.claims', true)::jsonb, '{}'::jsonb);
$$;

create or replace function auth.email() returns text
language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'email', '');
$$;

grant usage on schema auth to anon, authenticated, service_role, postgres;
grant select on auth.users to authenticated, service_role;

-- Duble de `auth.sessions`/`auth.refresh_tokens`. `20261209172800_SEC_sessoes_usuario_rpc.sql`
-- le `auth.sessions` em duas RPCs SECURITY DEFINER; sem a tabela o ambiente de ensaio nao
-- representa o banco real. A FK espelha a de producao: apagar a sessao leva os refresh tokens
-- junto (ON DELETE CASCADE).
create table if not exists auth.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  factor_id uuid,
  aal text,
  not_after timestamptz,
  refreshed_at timestamptz,
  user_agent text,
  ip inet,
  tag text
);

create table if not exists auth.refresh_tokens (
  id bigserial primary key,
  token text,
  user_id text,
  revoked boolean,
  created_at timestamptz,
  updated_at timestamptz,
  parent text,
  session_id uuid references auth.sessions(id) on delete cascade
);

-- ------------------------------------------------------------------ cron
-- Duble do pg_cron: `cron.schedule` so registra, nao dispara.
create schema if not exists cron;

create table if not exists cron.job (
  jobid bigserial primary key,
  schedule text not null,
  command text not null,
  nodename text not null default 'localhost',
  nodeport int not null default 5432,
  database text not null default current_database(),
  username text not null default current_user,
  active boolean not null default true,
  jobname text unique
);

create table if not exists cron.job_run_details (
  jobid bigint,
  runid bigserial primary key,
  job_pid int,
  database text,
  username text,
  command text,
  status text,
  return_message text,
  start_time timestamptz default now(),
  end_time timestamptz
);

create or replace function cron.schedule(job_name text, schedule text, command text)
returns bigint language plpgsql as $$
declare id bigint;
begin
  insert into cron.job (jobname, schedule, command) values (job_name, schedule, command)
    on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command
    returning jobid into id;
  return id;
end $$;

create or replace function cron.schedule(schedule text, command text)
returns bigint language sql as $$
  select cron.schedule('job_' || md5(command), schedule, command);
$$;

create or replace function cron.unschedule(job_name text)
returns boolean language plpgsql as $$
begin
  delete from cron.job where jobname = job_name;
  return true;
end $$;

create or replace function cron.unschedule(job_id bigint)
returns boolean language plpgsql as $$
begin
  delete from cron.job where jobid = job_id;
  return true;
end $$;

grant usage on schema cron to postgres, service_role;

-- ------------------------------------------------------------------- net
-- Duble do pg_net: devolve um id de request e nao faz HTTP.
create schema if not exists net;

create table if not exists net._http_response (
  id bigserial primary key,
  status_code int,
  content_type text,
  headers jsonb,
  content text,
  timed_out boolean,
  error_msg text,
  created timestamptz not null default now()
);

create or replace function net.http_post(
  url text,
  body jsonb default '{}'::jsonb,
  params jsonb default '{}'::jsonb,
  headers jsonb default '{}'::jsonb,
  timeout_milliseconds int default 5000
) returns bigint language plpgsql as $$
declare id bigint;
begin
  insert into net._http_response (status_code, content_type, content)
    values (200, 'application/json', json_build_object('url', url, 'body', body)::text)
    returning net._http_response.id into id;
  return id;
end $$;

create or replace function net.http_get(
  url text,
  params jsonb default '{}'::jsonb,
  headers jsonb default '{}'::jsonb,
  timeout_milliseconds int default 5000
) returns bigint language sql as $$
  select net.http_post(url, '{}'::jsonb, params, headers, timeout_milliseconds);
$$;

grant usage on schema net to postgres, service_role;

-- ----------------------------------------------------------------- vault
create schema if not exists vault;

create table if not exists vault.secrets (
  id uuid primary key default gen_random_uuid(),
  name text unique,
  description text not null default '',
  secret text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace view vault.decrypted_secrets as
  select id, name, description, secret, secret as decrypted_secret, created_at, updated_at
  from vault.secrets;

grant usage on schema vault to postgres, service_role;

-- --------------------------------------------------------------- storage
create schema if not exists storage;

-- Colunas do Supabase Storage que as migrations tocam. `file_size_limit` e
-- `allowed_mime_types` existem no projeto real; sem elas o ensaio acusa coluna
-- inexistente numa migration que em producao aplica (visto em 24/12, #1383).
create table if not exists storage.buckets (
  id text primary key,
  name text not null,
  public boolean default false,
  file_size_limit bigint,
  allowed_mime_types text[],
  created_at timestamptz default now()
);

create table if not exists storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets(id),
  name text,
  owner uuid,
  metadata jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create or replace function storage.foldername(name text) returns text[]
language sql immutable as $$
  select string_to_array(name, '/');
$$;

create or replace function storage.filename(name text) returns text
language sql immutable as $$
  select (string_to_array(name, '/'))[array_length(string_to_array(name, '/'), 1)];
$$;

grant usage on schema storage to anon, authenticated, service_role;

-- --------------------------------------------- outros schemas do Supabase
create schema if not exists graphql_public;
create schema if not exists realtime;

-- O Supabase cria a publicacao `supabase_realtime` no provisionamento do projeto;
-- 6 migrations fazem `ALTER PUBLICATION supabase_realtime ADD TABLE ...` e abortam
-- sem ela. Nao e defeito da migration: e o ambiente de ensaio que precisa existir.
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
end $$;

-- Segredos do Vault que as migrations de cron EXIGEM (elas abortam com mensagem
-- propria quando faltam — guarda deliberada, ver 20261126090000). Valores de
-- ensaio, sem valor real: o banco e descartavel.
insert into vault.secrets (name, secret, description)
values
  ('cron_secret', 'ensaio-cron-secret', 'valor de ensaio (Postgres descartavel)'),
  ('service_role_key', 'ensaio-service-role-key', 'valor de ensaio (Postgres descartavel)')
on conflict (name) do nothing;

-- ------------------------------------------- ledger de migration (Supabase)
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (
  version text primary key,
  statements text[],
  name text
);

grant usage on schema public to anon, authenticated, service_role;

-- -------------------------- privilegios padrao do Supabase em public
-- O Supabase concede a toda tabela/funcao nova de public o mesmo ACL de uma
-- tabela existente hoje: `arwdDxtm` para os tres papeis de API (e' o que
-- `pg_default_acl` mostra em producao: defaclacl com anon/authenticated/
-- service_role). Sem isso o ensaio nao reproduz o ambiente real e uma
-- migration de SEGURANCA que revoga privilegios de `authenticated` passa
-- (ou falha) por engano: as provas leem has_table_privilege de papeis que
-- nunca receberam nada.
alter default privileges in schema public
  grant select, insert, update, delete, truncate, references, trigger on tables
  to anon, authenticated, service_role;
alter default privileges in schema public
  grant execute on functions to anon, authenticated, service_role;
alter default privileges in schema public
  grant usage, select on sequences to anon, authenticated, service_role;