-- LOTE 6 - AVISO NO NAVEGADOR (canal push, que nunca foi ao banco)
--
-- Substitui 20261222100000_CRON_push (numero repetido) e 20261223090000, arquivadas em
-- _archived/2026-12-27-nunca-aplicadas.
-- Guarda a inscricao do navegador de cada pessoa. Quem grava e a edge `push-subscribe` e quem envia e
-- a `notification-push`: as duas ainda precisam ser publicadas, com as chaves VAPID.
--
-- O que muda em relacao as originais:
--   * a unidade vem do vinculo da pessoa. A edge grava como servidor, sem sessao: o padrao da coluna
--     voltava nulo e toda inscricao seria recusada;
--   * a regra de unidade nao aceita linha sem unidade;
--   * desligar o aviso marca `ativo = false`; nao ha permissao para apagar.
--
-- Nada e apagado. Idempotente. Volta: estado-anterior-estoki/volta-lote6.sql (coordenacao).
set local lock_timeout = '5s';

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  tenant_id uuid not null references public.tenants(id) on delete restrict,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  user_agent text,
  ativo boolean not null default true,
  ultimo_sucesso_em timestamptz,
  ultima_falha_em timestamptz,
  ultimo_erro text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint push_subscriptions_endpoint_key unique (endpoint)
);

comment on table public.push_subscriptions is
  'Inscricao de aviso no navegador, uma por navegador. Escrita pela edge push-subscribe.';

create index if not exists push_subscriptions_user_ativo_idx on public.push_subscriptions (user_id) where ativo;
create index if not exists idx_push_subscriptions_user_id on public.push_subscriptions (user_id);
create index if not exists idx_push_subscriptions_tenant_id on public.push_subscriptions (tenant_id);

-- A unidade e sempre a da pessoa, nunca a que o chamador disser.
create or replace function public.push_subscriptions_definir_unidade()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  select tm.tenant_id into new.tenant_id
    from public.tenant_members tm
   where tm.user_id = new.user_id
   order by tm.created_at
   limit 1;
  if new.tenant_id is null then
    raise exception 'pessoa sem unidade nao recebe aviso no navegador' using errcode = '23502';
  end if;
  return new;
end;
$fn$;
revoke all on function public.push_subscriptions_definir_unidade() from public, anon, authenticated;

drop trigger if exists push_subscriptions_definir_unidade on public.push_subscriptions;
create trigger push_subscriptions_definir_unidade
  before insert or update of user_id, tenant_id on public.push_subscriptions
  for each row execute function public.push_subscriptions_definir_unidade();

drop trigger if exists push_subscriptions_updated_at on public.push_subscriptions;
create trigger push_subscriptions_updated_at
  before update on public.push_subscriptions
  for each row execute function public.update_updated_at_column();

revoke all on public.push_subscriptions from anon, authenticated;
grant select, insert, update on public.push_subscriptions to authenticated;
grant all on public.push_subscriptions to service_role;

alter table public.push_subscriptions enable row level security;

drop policy if exists tenant_isolation on public.push_subscriptions;
create policy tenant_isolation on public.push_subscriptions
  as restrictive for all to authenticated
  using (tenant_id = public.effective_tenant_id())
  with check (tenant_id = public.effective_tenant_id());

drop policy if exists push_subscriptions_select_proprias on public.push_subscriptions;
create policy push_subscriptions_select_proprias on public.push_subscriptions
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_tenant_admin(tenant_id, (select auth.uid())));

drop policy if exists push_subscriptions_insert_proprias on public.push_subscriptions;
create policy push_subscriptions_insert_proprias on public.push_subscriptions
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists push_subscriptions_update_proprias on public.push_subscriptions;
create policy push_subscriptions_update_proprias on public.push_subscriptions
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
