-- F467: audit_log aceitava INSERT de qualquer usuario autenticado.
--
-- A policy de INSERT por papel ("Only service role can insert audit logs") era anulada pela policy
-- generica "tenant_isolation" (FOR ALL, TO public, WITH CHECK tenant_id = effective_tenant_id()),
-- que vale tambem para INSERT. Somado ao GRANT de INSERT ao role authenticated, qualquer operador
-- podia gravar ou forjar trilha de auditoria no proprio tenant.
--
-- A trilha nasce de triggers e funcoes SECURITY DEFINER (rodam como owner, ignoram policy de RLS),
-- e de edges com service_role. Nao existe caminho legitimo de INSERT por authenticated.

drop policy if exists "tenant_isolation" on public.audit_log;

-- Leitura continua isolada por tenant para quem nao e admin.
create policy "audit_log_select_por_tenant"
  on public.audit_log
  for select
  to authenticated
  using (tenant_id = public.effective_tenant_id());

revoke insert, update, delete, truncate on public.audit_log from authenticated, anon;
