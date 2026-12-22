-- Etapa F081 (09-alta): /admin/integracoes nao persiste credencial no servidor.
--
-- Antes: os campos de URL/token/API key viviam so em `useState` da aba e sumiam ao recarregar.
-- Quem quisesse testar a integracao depois de um F5 precisava procurar o token no cofre e
-- digitar tudo de novo -- e a "credencial de producao" era um secret da edge, que o admin nao
-- tem como conferir nem rotacionar pela tela.
--
-- Desenho:
--   * `integration_configuracoes` guarda o que NAO e segredo (rotulo, URL base, marketplace id,
--     ativo). Leitura para admin do tenant.
--   * `integration_credenciais` guarda o SEGREDO, cifrado com pgcrypto
--     (`pgp_sym_encrypt`/`pgp_sym_decrypt`) usando a chave `app.integration_secret_key`, que vem
--     do secret do Postgres (`ALTER DATABASE ... SET app.integration_secret_key`). Sem a chave,
--     gravar e ler falham -- de proposito: melhor erro do que credencial em texto claro.
--     Nenhuma coluna de segredo e legivel pelo navegador: a tabela nao tem SELECT para
--     `authenticated` e a unica leitura vem da RPC `integration_credencial_ler`, que e
--     SECURITY DEFINER e so devolve a credencial para `service_role` (edge) -- nunca para
--     sessao de usuario. A edge `integration-credenciais` faz o papel de intermediaria.
--
-- Reaplicavel: tudo `if not exists` / `create or replace` / bloco `do` com guarda.

create extension if not exists pgcrypto with schema extensions;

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
  'Segredo das integracoes cifrado com pgp_sym_encrypt (chave app.integration_secret_key). Sem SELECT para authenticated; leitura so pela RPC integration_credencial_ler, restrita a service_role. F081.';

create index if not exists integration_configuracoes_tenant_idx
  on public.integration_configuracoes (tenant_id);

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
-- de `current_setting`, que nao deve ser lida direto pelo chamador.
create or replace function public.integration_credencial_salvar(
  p_configuracao_id uuid,
  p_segredo text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_chave text := current_setting('app.integration_secret_key', true);
  v_tenant uuid;
  v_sufixo text;
begin
  if v_chave is null or length(v_chave) < 32 then
    raise exception 'chave_de_cifra_ausente: defina app.integration_secret_key (>= 32 chars)'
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

  v_sufixo := right(btrim(p_segredo), 4);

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
  v_chave text := current_setting('app.integration_secret_key', true);
  v_segredo bytea;
begin
  if not public.has_role(auth.uid(), 'admin')
     and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'sem_permissao' using errcode = '42501';
  end if;
  if v_chave is null or length(v_chave) < 32 then
    raise exception 'chave_de_cifra_ausente: defina app.integration_secret_key (>= 32 chars)'
      using errcode = '22023';
  end if;

  select segredo into v_segredo
    from public.integration_credenciais
   where configuracao_id = p_configuracao_id;
  if v_segredo is null then return null; end if;

  return extensions.pgp_sym_decrypt(v_segredo, v_chave);
end $$;

revoke all on function public.integration_credencial_salvar(uuid, text) from public, anon, authenticated;
revoke all on function public.integration_credencial_ler(uuid) from public, anon;
grant execute on function public.integration_credencial_salvar(uuid, text) to service_role;
grant execute on function public.integration_credencial_ler(uuid) to service_role;
