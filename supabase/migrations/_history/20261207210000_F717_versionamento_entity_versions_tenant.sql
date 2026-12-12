-- F717: criar ou editar produto falhava sempre para usuario logado.
--
-- Medido em producao 07/12/2026 (admin, transacao revertida): `insert into produtos`
--   -> 42703 column "tenant_id" of relation "entity_versions" does not exist
-- O gatilho `trg_versao_produtos` (`registrar_versao_entidade`) e a funcao
-- `restore_entity_version` gravam/filtram `entity_versions.tenant_id`, mas a tabela
-- nunca teve essa coluna. Sem sessao (service role, migrations) o gatilho sai antes,
-- por isso a replicacao do catalogo nao era afetada; qualquer tela de cadastro era.
--
-- Outros defeitos no mesmo ponto:
--  - `entity_versions` tem RLS ligada e ZERO policies: a tela de historico nunca
--    mostra nada;
--  - `restore_entity_version` e SECURITY DEFINER sem guarda de papel: qualquer usuario
--    logado reescreve produto (preco, dados) ignorando a RLS de `produtos`.
--
-- A tabela esta vazia (0 linhas): sem backfill. Aditiva e idempotente.

alter table public.entity_versions
  add column if not exists tenant_id uuid default effective_tenant_id();

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conrelid = 'public.entity_versions'::regclass
       and conname = 'entity_versions_tenant_id_fkey'
  ) then
    alter table public.entity_versions
      add constraint entity_versions_tenant_id_fkey
      foreign key (tenant_id) references public.tenants (id) on delete restrict;
  end if;
end
$$;

create index if not exists idx_entity_versions_tenant_id
  on public.entity_versions (tenant_id);

-- Leitura do historico: admin/supervisor (traz preco e cadastro). Escrita so pelo
-- gatilho SECURITY DEFINER; nenhum GRANT de escrita para authenticated.
grant select on public.entity_versions to authenticated;
revoke all on public.entity_versions from anon;

drop policy if exists "Staff read entity_versions" on public.entity_versions;
create policy "Staff read entity_versions" on public.entity_versions
  for select to authenticated
  using (
    has_role((select auth.uid()), 'admin'::app_role)
    or has_role((select auth.uid()), 'supervisor'::app_role)
  );

drop policy if exists tenant_isolation on public.entity_versions;
create policy tenant_isolation on public.entity_versions
  as restrictive
  for all to authenticated
  using (tenant_id = effective_tenant_id())
  with check (tenant_id = effective_tenant_id());

-- Restauracao: so admin/supervisor. O resto do corpo e identico ao anterior.
create or replace function public.restore_entity_version(
  p_entity_type text,
  p_entity_id uuid,
  p_version_number integer
)
returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog', 'public'
as $function$
declare
  v_dados    jsonb;
  v_colunas  text;
  v_afetadas integer;
  v_allow    text[] := array['produtos'];
begin
  if auth.uid() is null then
    raise exception 'sessao obrigatoria' using errcode = '42501';
  end if;

  if not (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    or public.has_role(auth.uid(), 'supervisor'::public.app_role)
  ) then
    raise exception 'restaurar versao exige admin ou supervisor' using errcode = '42501';
  end if;

  if not (p_entity_type = any (v_allow)) then
    raise exception 'restauracao nao habilitada para %', p_entity_type using errcode = '22023';
  end if;

  select data
    into v_dados
    from public.entity_versions
   where entity_type = p_entity_type
     and entity_id = p_entity_id
     and version_number = p_version_number
     and tenant_id = public.effective_tenant_id();

  if v_dados is null then
    raise exception 'versao nao encontrada' using errcode = 'P0002';
  end if;

  select string_agg(quote_ident(c.column_name), ', ' order by c.ordinal_position)
    into v_colunas
    from information_schema.columns c
   where c.table_schema = 'public'
     and c.table_name = p_entity_type
     and c.column_name not in ('id', 'tenant_id', 'created_at')
     and v_dados ? c.column_name;

  if v_colunas is null then
    raise exception 'versao sem colunas restauraveis' using errcode = '22023';
  end if;

  -- Marca a transacao para o trigger classificar a versao gerada como 'restore'.
  perform set_config('app.versao_restaurada', 'true', true);

  execute format(
    'update public.%I t set (%s) = (select %s from jsonb_populate_record(null::public.%I, $1)) '
    'where t.id = $2 and t.tenant_id = public.effective_tenant_id()',
    p_entity_type, v_colunas, v_colunas, p_entity_type
  ) using v_dados, p_entity_id;

  get diagnostics v_afetadas = row_count;

  perform set_config('app.versao_restaurada', 'false', true);

  if v_afetadas = 0 then
    raise exception 'registro inexistente ou fora do seu tenant' using errcode = 'P0002';
  end if;

  return v_dados;
end
$function$;
