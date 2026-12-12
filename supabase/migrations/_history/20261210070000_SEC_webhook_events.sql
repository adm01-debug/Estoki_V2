-- webhook_events (E-028 do p190-f2): webhook-handler processava todo POST autenticado sem
-- nenhum registro de idempotencia -- um retry do emissor externo (rede, timeout) reinseria o
-- mesmo evento em alertas_historico indefinidamente. Esta tabela da ao chamador um jeito de
-- marcar "ja vi este evento": UNIQUE(source, external_id) quando o chamador informa external_id;
-- sem external_id a linha so e auditoria (sem garantia de dedupe), porque nao ha identificador
-- estavel do lado externo para comparar.
--
-- RLS: so `has_role(auth.uid(), 'admin')` le (tela futura, E-042). Escrita e so via
-- service_role (toda edge function usa a service role key, que ignora RLS) -- por isso nao ha
-- policy de INSERT/UPDATE para authenticated/anon.
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  external_id text,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists webhook_events_source_external_id_key
  on public.webhook_events (source, external_id)
  where external_id is not null;

create index if not exists idx_webhook_events_source_created
  on public.webhook_events (source, created_at desc);

grant select on public.webhook_events to authenticated;

alter table public.webhook_events enable row level security;

drop policy if exists webhook_events_leitura_admin on public.webhook_events;
create policy webhook_events_leitura_admin on public.webhook_events
  for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));
