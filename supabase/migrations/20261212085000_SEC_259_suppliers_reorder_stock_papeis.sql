-- Etapa 259 (F545): escrita em reorder_suggestions e stock_alerts restrita a admin/supervisor.
-- Estado anterior lido na cadeia completa de migrations (ensaio em banco vazio):
--  * 20261121210700_SEC_rls_policies_suppliers_reorder_stock.sql:8-10,19-21,30-32 criou
--    "Authenticated users can manage ..." FOR ALL USING (true) WITH CHECK (true).
--  * 20261207160000_F711_isolamento_tenant_policies.sql:69-87 dropou as "manage" e criou
--    suppliers_tenant / reorder_suggestions_tenant / stock_alerts_tenant FOR ALL apenas com
--    predicado de tenant (sem papel).
--  * 20261207190000_F715_pedidos_compra.sql:53-81 ja resolveu `suppliers`: dropou
--    suppliers_tenant e criou "Staff insert/update/delete suppliers" (DELETE so admin).
--    Por isso esta migration NAO toca em suppliers - trabalho ja feito por outro agente.
-- Leitura (SELECT) continua liberada para autenticado dentro do tenant, agora numa policy
-- propria; a antiga "Authenticated users can view ..." USING (true) e dropada porque o
-- tenant_isolation RESTRICTIVE ja limita a leitura ao tenant e ela mascarava a auditoria.
-- Consumidores com service_role (RLS ignorada, nao afetados): supabase/functions/reorder-check
-- e supabase/functions/batch-import.

do $mig$
declare
  t text;
  tabelas text[] := array['reorder_suggestions', 'stock_alerts'];
  tem_tenant boolean;
  pred_tenant text := '(tenant_id = public.effective_tenant_id())';
  pred_staff text := '((tenant_id = public.effective_tenant_id()) and (public.has_role(auth.uid(), ''admin'') or public.has_role(auth.uid(), ''supervisor'')))';
begin
  foreach t in array tabelas loop
    if to_regclass('public.' || t) is null then
      raise notice 'Etapa 259: % ausente; ignorada', t;
      continue;
    end if;

    select exists (
      select 1 from information_schema.columns
       where table_schema = 'public' and table_name = t and column_name = 'tenant_id'
    ) into tem_tenant;

    if not tem_tenant then
      raise notice 'Etapa 259: % sem tenant_id; ignorada', t;
      continue;
    end if;

    execute format('drop policy if exists %I on public.%I', t || '_tenant', t);
    execute format('drop policy if exists %I on public.%I', t || '_tenant_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_tenant_insert', t);
    execute format('drop policy if exists %I on public.%I', t || '_tenant_update', t);
    execute format('drop policy if exists %I on public.%I', t || '_tenant_delete', t);

    if t = 'reorder_suggestions' then
      execute format('drop policy if exists %I on public.%I', 'Authenticated users can view reorder suggestions', t);
    else
      execute format('drop policy if exists %I on public.%I', 'Authenticated users can view stock alerts', t);
    end if;

    execute format('create policy %I on public.%I for select to authenticated using %s', t || '_tenant_select', t, pred_tenant);
    execute format('create policy %I on public.%I for insert to authenticated with check %s', t || '_tenant_insert', t, pred_staff);
    execute format('create policy %I on public.%I for update to authenticated using %s with check %s', t || '_tenant_update', t, pred_staff, pred_staff);
    execute format('create policy %I on public.%I for delete to authenticated using %s', t || '_tenant_delete', t, pred_staff);

    raise notice 'Etapa 259: % - escrita restrita a admin/supervisor', t;
  end loop;

  if exists (
    select 1 from pg_policies
     where schemaname = 'public'
       and tablename = any(tabelas)
       and policyname in ('reorder_suggestions_tenant', 'stock_alerts_tenant')
  ) then
    raise exception 'Etapa 259: sobrou policy _tenant FOR ALL (sem papel) nas tabelas alvo';
  end if;

  raise notice 'Etapa 259: OK - reorder_suggestions e stock_alerts por papel';
end
$mig$;