-- Sincronizacao dos cadastros-mestre: Singu (clientes, fornecedores, transportadoras)
-- e Departamento Pessoal (colaboradores e cargos) passam a ter espelho no WMS.
--
-- Por que espelho e nao leitura direta: o WMS precisa de FK em lotes/recebimentos,
-- busca por nome no PostgREST e funcionamento mesmo com a origem fora. A origem
-- continua sendo a unica verdade de cadastro; aqui so se copia.
--
-- Sem grant para anon/authenticated: escrita e da edge `mestres-sync` (service role),
-- leitura passa por RLS de admin/supervisor/operador do tenant.

-- ---------------------------------------------------------------- estado do cursor
create table if not exists public.mestres_sync_estado (
  tema text primary key,
  tenant_id uuid default public.effective_tenant_id()
    references public.tenants(id) on delete restrict,
  origem text not null,
  origem_atualizada_ate timestamptz,
  origem_id text,
  ultima_execucao timestamptz,
  ultima_duracao_ms integer,
  ultimo_resultado jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.mestres_sync_estado is
  'Cursor da sincronizacao dos cadastros-mestre para o WMS (edge mestres-sync).';

alter table public.mestres_sync_estado enable row level security;

drop policy if exists tenant_isolation on public.mestres_sync_estado;
create policy tenant_isolation on public.mestres_sync_estado as restrictive for all to authenticated
  using (tenant_id is null or tenant_id = public.effective_tenant_id())
  with check (tenant_id is null or tenant_id = public.effective_tenant_id());

revoke all on public.mestres_sync_estado from anon, authenticated;
grant all on public.mestres_sync_estado to service_role;

-- ---------------------------------------------------------------- parceiros
create table if not exists public.cadastros_parceiros (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid default public.effective_tenant_id()
    references public.tenants(id) on delete restrict,
  origem text not null check (origem in ('singu')),
  origem_id uuid not null,
  origem_atualizada_em timestamptz,
  papel text not null check (papel in ('cliente', 'fornecedor', 'transportadora')),
  nome text not null,
  razao_social text,
  nome_fantasia text,
  documento text,
  inscricao_estadual text,
  situacao_cadastral text,
  logo_url text,
  ativo boolean not null default true,
  sincronizado_em timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cadastros_parceiros_origem_unica unique (origem, origem_id, papel)
);

comment on table public.cadastros_parceiros is
  'Espelho de clientes/fornecedores/transportadoras do Singu. A origem e a unica verdade.';

create index if not exists idx_cadastros_parceiros_papel_nome
  on public.cadastros_parceiros (papel, nome);
create index if not exists idx_cadastros_parceiros_documento
  on public.cadastros_parceiros (documento);
create index if not exists idx_cadastros_parceiros_tenant
  on public.cadastros_parceiros (tenant_id);

alter table public.cadastros_parceiros enable row level security;

drop policy if exists "cadastros_parceiros_select_logado" on public.cadastros_parceiros;
create policy "cadastros_parceiros_select_logado"
  on public.cadastros_parceiros for select to authenticated
  using (auth.uid() is not null);

revoke all on public.cadastros_parceiros from anon, authenticated;
grant select on public.cadastros_parceiros to authenticated;
grant all on public.cadastros_parceiros to service_role;

-- ---------------------------------------------------------------- contatos
create table if not exists public.cadastros_contatos (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid default public.effective_tenant_id()
    references public.tenants(id) on delete restrict,
  origem text not null check (origem in ('singu')),
  origem_id uuid not null,
  origem_atualizada_em timestamptz,
  empresa_origem_id uuid not null,
  nome text not null,
  cargo text,
  email text,
  telefone text,
  celular text,
  ativo boolean not null default true,
  sincronizado_em timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cadastros_contatos_origem_unica unique (origem, origem_id)
);

comment on table public.cadastros_contatos is
  'Espelho de contatos (pessoas) das empresas do Singu.';

create index if not exists idx_cadastros_contatos_empresa
  on public.cadastros_contatos (empresa_origem_id);

alter table public.cadastros_contatos enable row level security;

drop policy if exists "cadastros_contatos_select_logado" on public.cadastros_contatos;
create policy "cadastros_contatos_select_logado"
  on public.cadastros_contatos for select to authenticated
  using (auth.uid() is not null);

revoke all on public.cadastros_contatos from anon, authenticated;
grant select on public.cadastros_contatos to authenticated;
grant all on public.cadastros_contatos to service_role;

-- ---------------------------------------------------------------- colaboradores
create table if not exists public.colaboradores_espelho (
  id uuid primary key default gen_random_uuid(),
  origem text not null check (origem in ('dp')),
  origem_id uuid not null,
  origem_atualizada_em timestamptz,
  empresa_origem_id uuid not null,
  matricula text,
  nome text not null,
  nome_social text,
  cpf text,
  email text,
  telefone text,
  cargo text,
  departamento text,
  data_admissao date,
  data_demissao date,
  tipo_contrato text,
  ativo boolean not null default true,
  sincronizado_em timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint colaboradores_espelho_origem_unica unique (origem, origem_id)
);

comment on table public.colaboradores_espelho is
  'Espelho de colaboradores e cargos do Departamento Pessoal. A origem e a unica verdade.';

create index if not exists idx_colaboradores_espelho_nome
  on public.colaboradores_espelho (nome);
create index if not exists idx_colaboradores_espelho_ativo
  on public.colaboradores_espelho (ativo);

alter table public.colaboradores_espelho enable row level security;

drop policy if exists "colaboradores_espelho_select_gestao" on public.colaboradores_espelho;
create policy "colaboradores_espelho_select_gestao"
  on public.colaboradores_espelho for select to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      where ur.user_id = auth.uid()
        and ur.role in ('admin', 'supervisor')
    )
  );

revoke all on public.colaboradores_espelho from anon, authenticated;
grant select on public.colaboradores_espelho to authenticated;
grant all on public.colaboradores_espelho to service_role;

-- ---------------------------------------------------------------- cron
-- Autentica pelo segredo do Vault, igual as outras edges de cron. O segredo e lido
-- dentro do job em tempo de execucao, nunca guardado no comando do cron.
do $sec$
declare
  v_jobid bigint;
begin
  if not exists (select 1 from vault.secrets where name = 'cron_secret') then
    raise exception 'vault.secrets.cron_secret ausente: rode o workflow edges-guarda-cron (confirmacao=IMPLANTAR) antes desta migration';
  end if;

  select jobid into v_jobid from cron.job where jobname = 'mestres-sync-cadastros';
  if v_jobid is not null then
    perform cron.unschedule(v_jobid);
  end if;

  perform cron.schedule(
    'mestres-sync-cadastros', '15 * * * *',
    $job$select net.http_post(
      url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/mestres-sync',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
      ),
      body := '{"tema":"todos","modo":"incremental","limite":5000}'::jsonb
    );$job$
  );
end $sec$;