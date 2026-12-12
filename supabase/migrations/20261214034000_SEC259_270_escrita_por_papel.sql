-- Etapas 259 e 270 -- ------------------------------------------------------- reorder_suggestions (etapa 259)
drop policy if exists reorder_suggestions_tenant on public.reorder_suggestions;

create policy reorder_suggestions_insert_staff on public.reorder_suggestions
  for insert to authenticated
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

create policy reorder_suggestions_update_staff on public.reorder_suggestions
  for update to authenticated
  using (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'))
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

create policy reorder_suggestions_delete_staff on public.reorder_suggestions
  for delete to authenticated
  using (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

-- ------------------------------------------------------------- stock_alerts (etapa 259)
drop policy if exists stock_alerts_tenant on public.stock_alerts;

create policy stock_alerts_insert_staff on public.stock_alerts
  for insert to authenticated
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

create policy stock_alerts_update_staff on public.stock_alerts
  for update to authenticated
  using (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'))
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

create policy stock_alerts_delete_staff on public.stock_alerts
  for delete to authenticated
  using (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

-- ---------------------------------------------------------------- shipments (etapa 270)
drop policy if exists shipments_insert_tenant on public.shipments;
drop policy if exists shipments_update_tenant on public.shipments;

create policy shipments_insert_staff on public.shipments
  for insert to authenticated
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

create policy shipments_update_staff on public.shipments
  for update to authenticated
  using (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'))
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

create policy shipments_delete_admin on public.shipments
  for delete to authenticated
  using (has_role(auth.uid(), 'admin'));