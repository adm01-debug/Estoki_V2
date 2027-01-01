-- volta da E150: restaura o `tenant_isolation` (ALL) e remove arquivamento
do $$
declare
  t text;
  tabelas text[] := array[
    'lotes', 'orders', 'order_items', 'estoque_posicao',
    'posicoes_estoque', 'romaneios', 'romaneio_itens'
  ];
begin
  foreach t in array tabelas loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop policy if exists e150_delete_admin on public.%I', t);
    execute format('drop policy if exists e150_delete_papel on public.%I', t);
    execute format('drop policy if exists tenant_isolation_select on public.%I', t);
    execute format('drop policy if exists tenant_isolation_insert on public.%I', t);
    execute format('drop policy if exists tenant_isolation_update on public.%I', t);
    execute format('drop policy if exists e150_sem_exclusao on public.%I', t);
    execute format('drop policy if exists tenant_isolation on public.%I', t);
    execute format(
      'create policy tenant_isolation on public.%I for all using (tenant_id = effective_tenant_id())', t);
  end loop;
end $$;

drop trigger if exists e150_audit_delete on public.clientes;
drop trigger if exists e150_audit_delete on public.suppliers;
drop trigger if exists e150_audit_delete on public.produtos;
drop trigger if exists e150_audit_delete on public.categorias;
drop function if exists public.e150_registrar_exclusao();

drop index if exists public.clientes_arquivado_idx;
drop index if exists public.suppliers_arquivado_idx;
alter table public.clientes drop column if exists arquivado_em;
alter table public.suppliers drop column if exists arquivado_em;