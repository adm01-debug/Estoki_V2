-- E150 · Nada apaga de vez: tabelas de negocio exigem admin/supervisor para excluir
--
-- Causa: as tabelas abaixo tinham SO a policy `tenant_isolation` (cmd ALL), que inclui
-- DELETE e filtra apenas por empresa (tenant_id = effective_tenant_id()). Nenhuma tinha
-- policy DELETE propria, entao QUALQUER usuario logado da empresa apagava linhas.
-- Medido em producao: 7 das 11 tabelas de negocio nao tinham nenhuma policy cmd='DELETE'.
--
-- ARMADILHA QUE ESTA MIGRATION EVITA: em Postgres, policy permissiva e OU. Criar uma
-- policy DELETE restritiva NAO fecha o buraco, porque o `tenant_isolation` (ALL) continua
-- autorizando. Provado em Postgres descartavel: com a policy extra o `delete` ainda
-- apagava (DELETE 1). Por isso o ALL e SUBSTITUIDO por SELECT/INSERT/UPDATE separados,
-- sem a policy ALL. O DELETE fica com uma policy propria de admin/supervisor.
--
-- Nao apaga dado nenhum: so restringe quem apaga. O front ja exige admin/supervisor
-- para chegar nas telas de escrita (/import-export, featureRoutes.tsx:225).

-- 1) Troca o `tenant_isolation` (ALL) por SELECT/INSERT/UPDATE + DELETE com papel.
do $$
declare
  t text;
  tabelas text[] := array[
    'lotes', 'orders', 'order_items', 'estoque_posicao',
    'posicoes_estoque', 'romaneios', 'romaneio_itens'
  ];
  tem_tenant boolean;
begin
  foreach t in array tabelas loop
    -- tabela pode nao existir em algum ambiente; nao e erro
    if to_regclass('public.' || t) is null then
      raise warning 'e150: tabela public.% nao existe, pulando', t;
      continue;
    end if;

    execute format('drop policy if exists e150_sem_exclusao on public.%I', t);
    execute format('drop policy if exists tenant_isolation on public.%I', t);
    execute format('drop policy if exists tenant_isolation_select on public.%I', t);
    execute format('drop policy if exists tenant_isolation_insert on public.%I', t);
    execute format('drop policy if exists tenant_isolation_update on public.%I', t);
    execute format('drop policy if exists e150_delete_admin on public.%I', t);
    execute format('drop policy if exists e150_delete_papel on public.%I', t);

    -- as tres de leitura/escrita continuam valendo para a empresa inteira
    execute format(
      'create policy tenant_isolation_select on public.%I for select using (tenant_id = effective_tenant_id())', t);
    execute format(
      'create policy tenant_isolation_insert on public.%I for insert with check (tenant_id = effective_tenant_id())', t);
    execute format(
      'create policy tenant_isolation_update on public.%I for update using (tenant_id = effective_tenant_id()) with check (tenant_id = effective_tenant_id())', t);

    -- exclusao por papel. order_items e romaneio_itens tambem aceitam operador porque
    -- a tela permite: /romaneios exige RoleRoute operador|supervisor|admin
    -- (wmsRoutes.tsx:311) e o operador remove item do romaneio pelo caminho normal;
    -- order_items e apagado pelo proprio servico ao desfazer pedido sem itens
    -- (orderService.ts:123). As outras cinco guardam registro e ficam com admin/supervisor.
    if t in ('order_items', 'romaneio_itens') then
      execute format(
        'create policy e150_delete_papel on public.%I for delete using (tenant_id = effective_tenant_id() and (has_role(auth.uid(), ''admin''::app_role) or has_role(auth.uid(), ''supervisor''::app_role) or has_role(auth.uid(), ''operador''::app_role)))', t);
    else
      execute format(
        'create policy e150_delete_admin on public.%I for delete using (tenant_id = effective_tenant_id() and (has_role(auth.uid(), ''admin''::app_role) or has_role(auth.uid(), ''supervisor''::app_role)))', t);
    end if;
  end loop;
end $$;

-- 2) Arquiva em vez de apagar: as duas tabelas de cadastro ganham a marca de arquivamento.
alter table public.clientes add column if not exists arquivado_em timestamptz;
alter table public.suppliers add column if not exists arquivado_em timestamptz;

create index if not exists clientes_arquivado_idx on public.clientes (tenant_id) where arquivado_em is null;
create index if not exists suppliers_arquivado_idx on public.suppliers (tenant_id) where arquivado_em is null;

comment on column public.clientes.arquivado_em is 'E150: preenchido = cliente arquivado (sai das listas, nao e apagado)';
comment on column public.suppliers.arquivado_em is 'E150: preenchido = fornecedor arquivado (sai das listas, nao e apagado)';

-- 3) Toda exclusao de negocio fica registrada. Trigger generica; nunca impede a operacao.
create or replace function public.e150_registrar_exclusao()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_log (user_id, action, entity_type, entity_id, old_values, metadata)
  values (auth.uid(), 'delete', TG_TABLE_NAME, coalesce(old.id::text, '(sem id)'),
          to_jsonb(old),
          jsonb_build_object('e150', true, 'tabela', TG_TABLE_NAME, 'quando', now()));
  return old;
exception when others then
  raise warning 'e150: falha ao auditar delete em %: %', TG_TABLE_NAME, SQLERRM;
  return old;
end;
$$;

revoke all on function public.e150_registrar_exclusao() from public, anon;
grant execute on function public.e150_registrar_exclusao() to authenticated, service_role;

drop trigger if exists e150_audit_delete on public.clientes;
create trigger e150_audit_delete before delete on public.clientes
  for each row execute function public.e150_registrar_exclusao();

drop trigger if exists e150_audit_delete on public.suppliers;
create trigger e150_audit_delete before delete on public.suppliers
  for each row execute function public.e150_registrar_exclusao();

drop trigger if exists e150_audit_delete on public.produtos;
create trigger e150_audit_delete before delete on public.produtos
  for each row execute function public.e150_registrar_exclusao();

drop trigger if exists e150_audit_delete on public.categorias;
create trigger e150_audit_delete before delete on public.categorias
  for each row execute function public.e150_registrar_exclusao();