-- Retomada da branch claude/webhooks-retomada-261211-0931 (etapa E-028/E-040/E-041).
--
-- `public.webhook_events` ja existe em producao desde
-- `supabase/migrations/_history/20261210070000_SEC_webhook_events.sql`, com 7 colunas
-- (id, source, external_id, event_type, payload, processed_at, created_at). Por isso esta
-- migration e ADITIVA: nada aqui recria ou substitui a tabela existente, so acrescenta as
-- colunas de estado que o handler de entrada passou a gravar (version, signature_valid,
-- status, erro, tentativas, recebido_em, processado_em) e as duas RPCs atomicas.
--
-- `_history/` nao e reexecutado pelo replay (`scripts/ci/migrations-replay.mjs`), logo o
-- `create table if not exists` abaixo e defensivo: e no-op onde a tabela ja existe e cobre
-- um banco de ensaio vazio. Tudo o mais e `if not exists` / bloco `do` com guarda.

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  external_id text,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  version text not null default 'v1',
  signature_valid boolean,
  status text not null default 'recebido',
  erro text,
  tentativas integer not null default 0,
  recebido_em timestamptz not null default now(),
  processado_em timestamptz
);

-- Estado que o handler grava. `if not exists` para o caso de producao, onde a tabela veio do
-- `_history` sem estas colunas.
alter table public.webhook_events
  add column if not exists version text not null default 'v1',
  add column if not exists signature_valid boolean,
  add column if not exists status text not null default 'recebido',
  add column if not exists erro text,
  add column if not exists tentativas integer not null default 0,
  add column if not exists recebido_em timestamptz not null default now(),
  add column if not exists processado_em timestamptz;

comment on table public.webhook_events is
  'Eventos de webhook de ENTRADA: idempotencia por (source, external_id), estado do processamento e auditoria do payload cru. Escrita so por service_role; leitura so por admin. Ver docs/adr/0002-webhooks.md.';

-- CHECK e nao enum: `alter type ... add value` nao roda dentro de bloco `do`/funcao, e esta
-- pasta e append-only. Valores = exatamente os que markProcessed escreve.
do $$
begin
  alter table public.webhook_events
    add constraint webhook_events_status_check
    check (status in ('recebido', 'processado', 'erro', 'ignorado'));
exception
  when duplicate_object then null;
end $$;

-- Indice UNIQUE NAO parcial de proposito. Producao tem um indice unico PARCIAL
-- (`webhook_events_source_external_id_key ... where external_id is not null`) e o
-- `insert ... on conflict (source, external_id)` da RPC NAO consegue inferir indice parcial:
-- a RPC falharia com "there is no unique or exclusion constraint matching the ON CONFLICT
-- specification". Um indice unico total resolve a inferencia e mantem a semantica correta
-- (nulos sao distintos, logo evento sem external_id nunca colide consigo mesmo).
create unique index if not exists webhook_events_source_external_id_uidx
  on public.webhook_events (source, external_id);

-- Indices que o painel do E-042 consome: lista por origem na ordem de chegada e filtro por
-- status (reprocessar o que falhou).
create index if not exists webhook_events_source_recebido_em_idx
  on public.webhook_events (source, recebido_em desc);
create index if not exists webhook_events_status_idx
  on public.webhook_events (status);

-- Ordem exigida pelo AGENTS.md: grant -> rls -> policy. Escrita e so de service_role; a
-- leitura de `authenticated` passa pela policy admin-only.
revoke all on public.webhook_events from anon;
grant select on public.webhook_events to authenticated;
grant select, insert, update, delete on public.webhook_events to service_role;

alter table public.webhook_events enable row level security;

do $$
begin
  create policy webhook_events_select_admin on public.webhook_events
    for select to authenticated
    using (public.has_role(auth.uid(), 'admin'));
exception
  when duplicate_object then null;
end $$;

-- RESTRICTIVE combina com AND: nega de fato mesmo que alguem recrie uma permissiva depois.
do $$
begin
  create policy webhook_events_sem_escrita_de_usuario on public.webhook_events
    as restrictive for all to authenticated, anon
    using (public.has_role(auth.uid(), 'admin'))
    with check (false);
exception
  when duplicate_object then null;
end $$;

-- Registro atomico: dedup em duas etapas (select e depois insert) tem janela de corrida —
-- duas invocacoes simultaneas do mesmo evento passariam as duas pelo select vazio. Aqui o
-- `insert ... on conflict do nothing` resolve no banco e o conflito devolve o id da linha
-- ORIGINAL sem sobrescrever payload nenhum.
drop function if exists public.webhook_event_registrar(text, text, text, text, jsonb, boolean);
create function public.webhook_event_registrar(
  p_source text,
  p_external_id text,
  p_event_type text,
  p_version text,
  p_payload jsonb,
  p_signature_valid boolean
) returns jsonb
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
  v_duplicado boolean := false;
begin
  insert into public.webhook_events
    (source, external_id, event_type, version, payload, signature_valid)
  values
    (p_source, p_external_id, p_event_type, coalesce(p_version, 'v1'), p_payload, p_signature_valid)
  on conflict (source, external_id) do nothing
  returning id into v_id;

  -- v_id nulo significa conflito, e conflito so acontece com external_id NAO nulo (nulos sao
  -- distintos no indice unico), logo este select nunca precisa tratar `external_id is null`.
  if v_id is null then
    select id into v_id
      from public.webhook_events
     where source = p_source and external_id = p_external_id;
    v_duplicado := true;
  end if;

  return jsonb_build_object('id', v_id, 'duplicado', v_duplicado);
end $$;

revoke all on function public.webhook_event_registrar(text, text, text, text, jsonb, boolean)
  from public;
revoke all on function public.webhook_event_registrar(text, text, text, text, jsonb, boolean)
  from anon;
grant execute on function public.webhook_event_registrar(text, text, text, text, jsonb, boolean)
  to service_role;

-- Marcacao atomica: `tentativas = tentativas + 1` via PostgREST exigiria ler-e-escrever, com
-- corrida entre o replay e a chamada original. Aqui o incremento e um update unico.
drop function if exists public.webhook_event_marcar_processado(uuid, text, text);
create function public.webhook_event_marcar_processado(
  p_id uuid,
  p_status text,
  p_erro text
) returns jsonb
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_linha public.webhook_events;
begin
  update public.webhook_events
     set status = p_status,
         erro = p_erro,
         processado_em = now(),
         tentativas = tentativas + 1
   where id = p_id
  returning * into v_linha;

  if v_linha.id is null then
    return jsonb_build_object('encontrado', false);
  end if;

  return jsonb_build_object(
    'encontrado', true,
    'id', v_linha.id,
    'status', v_linha.status,
    'tentativas', v_linha.tentativas
  );
end $$;

revoke all on function public.webhook_event_marcar_processado(uuid, text, text) from public;
revoke all on function public.webhook_event_marcar_processado(uuid, text, text) from anon;
grant execute on function public.webhook_event_marcar_processado(uuid, text, text)
  to service_role;
