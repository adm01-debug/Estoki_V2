-- Etapa 266 (F548): trocar EXISTS inline em user_roles por has_role() nas 12 policies de cadastros.
-- Estado anterior lido: 20260520120000_create_cadastros_tables.sql usa
-- "EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN (...))" em
-- categorias (:16,19,22), armazens (:45,48,51), clientes (:79,82,85) e serial_numbers (:106,109,112).
-- 20261122141000_WMS9_fase3_rbac_por_tenant.sql:48-61 colocou o filtro por tenant DENTRO de
-- has_role(); as policies com EXISTS inline ficaram cegas a tenant. Um admin de outro tenant
-- administrava cadastro de qualquer tenant.
-- Cada policy e recriada com o MESMO nome e o MESMO papel que o nome declara; nas de UPDATE
-- entra WITH CHECK com o mesmo predicado (antes so tinham USING).
-- Policies *_select_all nao mudam: leitura de cadastro e de todo autenticado.

do $mig$
declare
  r record;
begin
  for r in
    select * from (values
      ('categorias',     'categorias_insert_supervisor_admin',            'insert', '(public.has_role(auth.uid(), ''admin'') or public.has_role(auth.uid(), ''supervisor''))'),
      ('categorias',     'categorias_update_supervisor_admin',            'update', '(public.has_role(auth.uid(), ''admin'') or public.has_role(auth.uid(), ''supervisor''))'),
      ('categorias',     'categorias_delete_admin',                       'delete', '(public.has_role(auth.uid(), ''admin''))'),
      ('armazens',       'armazens_insert_admin',                         'insert', '(public.has_role(auth.uid(), ''admin''))'),
      ('armazens',       'armazens_update_admin',                         'update', '(public.has_role(auth.uid(), ''admin''))'),
      ('armazens',       'armazens_delete_admin',                         'delete', '(public.has_role(auth.uid(), ''admin''))'),
      ('clientes',       'clientes_insert_supervisor_admin',              'insert', '(public.has_role(auth.uid(), ''admin'') or public.has_role(auth.uid(), ''supervisor''))'),
      ('clientes',       'clientes_update_supervisor_admin',              'update', '(public.has_role(auth.uid(), ''admin'') or public.has_role(auth.uid(), ''supervisor''))'),
      ('clientes',       'clientes_select_staff',                         'select', '(public.has_role(auth.uid(), ''admin'') or public.has_role(auth.uid(), ''supervisor''))'),
      ('clientes',       'clientes_delete_admin',                         'delete', '(public.has_role(auth.uid(), ''admin''))'),
      ('serial_numbers', 'serial_numbers_insert_operador_supervisor_admin','insert', '(public.has_role(auth.uid(), ''admin'') or public.has_role(auth.uid(), ''supervisor'') or public.has_role(auth.uid(), ''operador''))'),
      ('serial_numbers', 'serial_numbers_update_admin_supervisor',        'update', '(public.has_role(auth.uid(), ''admin'') or public.has_role(auth.uid(), ''supervisor''))'),
      ('serial_numbers', 'serial_numbers_delete_admin_supervisor',        'delete', '(public.has_role(auth.uid(), ''admin'') or public.has_role(auth.uid(), ''supervisor''))')
    ) as v(tabela, policy, cmd, expressao)
  loop
    if to_regclass('public.' || r.tabela) is null then
      raise notice 'Etapa 266: % ausente; % ignorada', r.tabela, r.policy;
      continue;
    end if;

    execute format('drop policy if exists %I on public.%I', r.policy, r.tabela);

    if r.cmd = 'select' then
      execute format('create policy %I on public.%I for select to authenticated using %s', r.policy, r.tabela, r.expressao);
    elsif r.cmd = 'insert' then
      execute format('create policy %I on public.%I for insert to authenticated with check %s', r.policy, r.tabela, r.expressao);
    elsif r.cmd = 'update' then
      execute format('create policy %I on public.%I for update to authenticated using %s with check %s', r.policy, r.tabela, r.expressao, r.expressao);
    else
      execute format('create policy %I on public.%I for delete to authenticated using %s', r.policy, r.tabela, r.expressao);
    end if;
  end loop;

  if exists (
    select 1 from pg_policies
     where schemaname = 'public'
       and tablename in ('categorias', 'armazens', 'clientes', 'serial_numbers')
       and (coalesce(qual, '') ilike '%from user_roles%' or coalesce(with_check, '') ilike '%from user_roles%')
  ) then
    raise exception 'Etapa 266: sobrou policy com EXISTS inline em user_roles nos cadastros';
  end if;

  raise notice 'Etapa 266: OK - cadastros por has_role (tenant-aware)';
end
$mig$;