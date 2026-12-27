-- LOTE 5 - CREDENCIAIS DAS INTEGRACOES (F081, que nunca foi ao banco)
--
-- Substitui 20261223100000, arquivada em _archived/2026-12-27-nunca-aplicadas.
-- A tela Administracao > Integracoes pede a edge `integration-credenciais`, que le e grava nas
-- tabelas e funcoes daqui. A edge ainda precisa ser publicada: sem ela a tela nao muda.
--
-- O que muda em relacao a original:
--   * a chave de cifra vem do Vault e nasce aqui. A original pedia `ALTER DATABASE ... SET
--     app.integration_secret_key`, que ninguem definiu: toda gravacao falharia;
--   * a leitura do segredo fica so para o servidor. Na original um administrador logado conseguia
--     chamar a funcao pela API e receber a senha em texto claro, inclusive de outra unidade;
--   * a credencial vale so para o endereco com que foi gravada. Trocar o endereco, o provedor ou a
--     unidade da integracao a apaga, por gatilho: senao bastava apontar a integracao para outro
--     servidor e pedir o teste de conexao para receber a senha la;
--   * a tela mostra o final do segredo so quando ele e longo. De um segredo curto, os 4 ultimos
--     caracteres eram o segredo quase inteiro.
--
-- Nada do que existe hoje e apagado: as tabelas nascem vazias. Idempotente. Volta: estado-anterior-estoki/volta-lote5.sql (coordenacao).
set local lock_timeout = '5s';

create extension if not exists pgcrypto with schema extensions;

-- Chave de cifra: criada aqui dentro, aleatoria, direto no Vault. O valor nao passa por codigo, log
-- nem resposta. So cria se faltar, e so onde o Vault existe (o banco do replay tem um duble).
do $vault$
begin
  if to_regprocedure('vault.create_secret(text,text,text,uuid)') is not null
     and not exists (select 1 from vault.secrets where name = 'integration_secret_key') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'integration_secret_key',
      'Cifra das credenciais de integracao externa (integration_credenciais). Perder a chave = digitar as credenciais de novo.');
  end if;
end
$vault$;

create table if not exists public.integration_configuracoes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default public.default_tenant_id(),
  provedor text not null,
  rotulo text not null default '',
  base_url text,
  marketplace_id text,
  ativo boolean not null default true,
  -- Quem mexeu por ultimo e quando: sem isso nao se sabe se a integracao caiu por token vencido
  -- ou porque alguem desativou.
  atualizado_por uuid references auth.users(id) on delete set null,
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now(),
  constraint integration_configuracoes_provedor_check
    check (provedor in ('sap', 'totvs', 'amazon', 'mercado-livre', 'ifood', 'rappi')),
  constraint integration_configuracoes_tenant_provedor_uk unique (tenant_id, provedor)
);

create table if not exists public.integration_credenciais (
  configuracao_id uuid primary key
    references public.integration_configuracoes(id) on delete cascade,
  tenant_id uuid not null default public.default_tenant_id(),
  -- Envelope do pgp_sym_encrypt: bytea, nunca texto -- nao vaza em log de query por engano.
  segredo bytea not null,
  -- Impressao digital em claro para a tela poder dizer "token ...4f2a salvo" sem decifrar.
  segredo_sufixo text,
  atualizado_por uuid references auth.users(id) on delete set null,
  atualizado_em timestamptz not null default now()
);

comment on table public.integration_configuracoes is
  'Configuracao NAO secreta das integracoes externas (SAP, TOTVS, Amazon, ML, iFood, Rappi). Uma por tenant e provedor. F081.';
comment on table public.integration_credenciais is
  'Segredo das integracoes cifrado com pgp_sym_encrypt (chave integration_secret_key do Vault). Sem SELECT para authenticated; leitura so pela RPC integration_credencial_ler, restrita a service_role. F081.';

create index if not exists integration_configuracoes_tenant_idx
  on public.integration_configuracoes (tenant_id);
create index if not exists integration_configuracoes_atualizado_por_idx
  on public.integration_configuracoes (atualizado_por);
create index if not exists integration_credenciais_atualizado_por_idx
  on public.integration_credenciais (atualizado_por);

-- Ordem do AGENTS.md: grant -> rls -> policy.
revoke all on public.integration_configuracoes from anon;
revoke all on public.integration_credenciais from anon;
revoke all on public.integration_credenciais from authenticated;
grant select, insert, update, delete on public.integration_configuracoes to authenticated;
grant select, insert, update, delete on public.integration_configuracoes to service_role;
grant select, insert, update, delete on public.integration_credenciais to service_role;

alter table public.integration_configuracoes enable row level security;
alter table public.integration_credenciais enable row level security;

do $$
begin
  create policy integration_configuracoes_admin_all on public.integration_configuracoes
    for all to authenticated
    using (
      public.has_role(auth.uid(), 'admin')
      and tenant_id = public.effective_tenant_id()
    )
    with check (
      public.has_role(auth.uid(), 'admin')
      and tenant_id = public.effective_tenant_id()
    );
exception
  when duplicate_object then null;
end $$;

-- RESTRICTIVE: nem que alguem recrie uma permissiva depois, sessao de usuario nao escreve segredo.
-- A escrita vem da edge `integration-credenciais` com service_role (BYPASSRLS).
do $$
begin
  create policy integration_credenciais_sem_acesso_de_usuario on public.integration_credenciais
    as restrictive for all to authenticated, anon
    using (false)
    with check (false);
exception
  when duplicate_object then null;
end $$;

-- Grava (ou troca) o segredo de uma configuracao. SECURITY DEFINER porque a chave de cifra vem
-- do Vault, que nao deve ser lido direto pelo chamador.
create or replace function public.integration_credencial_salvar(
  p_configuracao_id uuid,
  p_segredo text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_chave text := (select s.decrypted_secret from vault.decrypted_secrets s where s.name = 'integration_secret_key');
  v_tenant uuid;
  v_sufixo text;
begin
  if v_chave is null or length(v_chave) < 32 then
    raise exception 'chave_de_cifra_ausente: falta integration_secret_key no Vault (>= 32 caracteres)'
      using errcode = '22023';
  end if;
  if p_segredo is null or btrim(p_segredo) = '' then
    raise exception 'segredo_vazio' using errcode = '22023';
  end if;

  select c.tenant_id into v_tenant
    from public.integration_configuracoes c
   where c.id = p_configuracao_id;
  if v_tenant is null then
    raise exception 'configuracao_nao_encontrada' using errcode = 'P0002';
  end if;

  -- Com menos de 12 caracteres, mostrar 4 entrega boa parte do segredo.
  v_sufixo := case when length(btrim(p_segredo)) >= 12 then right(btrim(p_segredo), 4) else '****' end;

  insert into public.integration_credenciais as ic
    (configuracao_id, tenant_id, segredo, segredo_sufixo, atualizado_por, atualizado_em)
  values
    (p_configuracao_id, v_tenant,
     extensions.pgp_sym_encrypt(p_segredo, v_chave), v_sufixo, auth.uid(), now())
  on conflict (configuracao_id) do update
    set segredo = excluded.segredo,
        segredo_sufixo = excluded.segredo_sufixo,
        atualizado_por = excluded.atualizado_por,
        atualizado_em = excluded.atualizado_em;

  -- Devolve so o sufixo: o segredo nunca volta para quem gravou.
  return jsonb_build_object('sufixo', v_sufixo, 'atualizado_em', now());
end $$;

-- Leitura para a EDGE (service_role). Sessao de usuario nao passa: a checagem e por papel do
-- JWT, entao o front nunca consegue puxar o token da integracao para o navegador.
create or replace function public.integration_credencial_ler(p_configuracao_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_chave text := (select s.decrypted_secret from vault.decrypted_secrets s where s.name = 'integration_secret_key');
  v_segredo bytea;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'sem_permissao' using errcode = '42501';
  end if;
  if v_chave is null or length(v_chave) < 32 then
    raise exception 'chave_de_cifra_ausente: falta integration_secret_key no Vault (>= 32 caracteres)'
      using errcode = '22023';
  end if;

  select segredo into v_segredo
    from public.integration_credenciais
   where configuracao_id = p_configuracao_id;
  if v_segredo is null then return null; end if;

  return extensions.pgp_sym_decrypt(v_segredo, v_chave);
end $$;

-- Credencial e endereco andam juntos: mudou para onde ela seria mandada, ela deixa de valer.
-- SECURITY DEFINER porque o administrador altera a configuracao pela API e nao enxerga o segredo.
create or replace function public.integration_configuracao_trocou_destino()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- old e new: trocar o numero entre duas linhas levaria a credencial para o endereco da outra.
  delete from public.integration_credenciais where configuracao_id in (old.id, new.id);
  return null;
end $$;

drop trigger if exists trg_integration_configuracao_trocou_destino on public.integration_configuracoes;
create trigger trg_integration_configuracao_trocou_destino
  after update on public.integration_configuracoes
  for each row
  when (old.base_url is distinct from new.base_url
        or old.provedor is distinct from new.provedor
        or old.tenant_id is distinct from new.tenant_id
        or old.id is distinct from new.id)
  execute function public.integration_configuracao_trocou_destino();

revoke all on function public.integration_configuracao_trocou_destino() from public, anon, authenticated, service_role;
revoke all on function public.integration_credencial_salvar(uuid, text) from public, anon, authenticated;
-- Funcao nova neste banco nasce aberta a `authenticated` (gatilho fechar_execute_anon_funcao_nova):
-- sem citar o papel aqui, qualquer administrador logado leria o segredo pela API.
revoke all on function public.integration_credencial_ler(uuid) from public, anon, authenticated;
grant execute on function public.integration_credencial_salvar(uuid, text) to service_role;
grant execute on function public.integration_credencial_ler(uuid) to service_role;
