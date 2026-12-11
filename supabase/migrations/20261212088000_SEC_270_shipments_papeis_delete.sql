-- Etapa 270 (F549): WITH CHECK por papel e policy de DELETE em shipments.
-- Estado anterior lido:
--  * 20261121201000_QUAL01_carrier_track_shipments.sql:20,23,26 criou SELECT/INSERT/UPDATE com
--    predicado true e a linha 30 concedeu SELECT, INSERT, UPDATE, DELETE a authenticated, sem
--    nenhuma policy FOR DELETE (DELETE negado por RLS = GRANT morto).
--  * 20261207160000_F711_isolamento_tenant_policies.sql:90-99 dropou as policies antigas e
--    criou shipments_insert_tenant / shipments_update_tenant com predicado apenas de tenant.
-- Por isso esta migration recria os nomes _tenant incluindo papel, e cria shipments_delete_admin.
-- SELECT fica aberto a authenticated (leitura de rastreio), como o plano pede.

do $mig$
declare
  tem_tenant boolean;
  pred text := '((tenant_id = public.effective_tenant_id()) and (public.has_role(auth.uid(), ''operador'') or public.has_role(auth.uid(), ''supervisor'') or public.has_role(auth.uid(), ''admin'')))';
begin
  if to_regclass('public.shipments') is null then
    raise notice 'Etapa 270: public.shipments ausente; nada a fazer';
    return;
  end if;

  select exists (
    select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'shipments' and column_name = 'tenant_id'
  ) into tem_tenant;

  if not tem_tenant then
    raise notice 'Etapa 270: shipments sem tenant_id; nada a fazer';
    return;
  end if;

  drop policy if exists "shipments_insert_authenticated" on public.shipments;
  drop policy if exists "shipments_update_authenticated" on public.shipments;
  drop policy if exists shipments_insert_tenant on public.shipments;
  drop policy if exists shipments_update_tenant on public.shipments;
  drop policy if exists shipments_delete_admin on public.shipments;

  create policy shipments_insert_tenant on public.shipments
    for insert to authenticated with check (((tenant_id = public.effective_tenant_id()) and (public.has_role(auth.uid(), 'operador') or public.has_role(auth.uid(), 'supervisor') or public.has_role(auth.uid(), 'admin'))));
  create policy shipments_update_tenant on public.shipments
    for update to authenticated using (((tenant_id = public.effective_tenant_id()) and (public.has_role(auth.uid(), 'operador') or public.has_role(auth.uid(), 'supervisor') or public.has_role(auth.uid(), 'admin'))))
    with check (((tenant_id = public.effective_tenant_id()) and (public.has_role(auth.uid(), 'operador') or public.has_role(auth.uid(), 'supervisor') or public.has_role(auth.uid(), 'admin'))));
  create policy shipments_delete_admin on public.shipments
    for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

  if not exists (
    select 1 from pg_policies
     where schemaname = 'public' and tablename = 'shipments'
       and policyname = 'shipments_delete_admin' and cmd = 'DELETE'
  ) then
    raise exception 'Etapa 270: policy shipments_delete_admin nao foi criada';
  end if;

  raise notice 'Etapa 270: OK - INSERT/UPDATE por papel e DELETE para admin';
end
$mig$;