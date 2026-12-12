-- SEC090: a policy integration_logs_read_authenticated tinha USING (true) para authenticated,
-- expondo request/response jsonb (dados de consumidor final de marketplace) a qualquer usuario
-- logado do tenant. O unico consumidor no front e src/pages/admin/AutomacoesPage.tsx:131,144,
-- que roda sob ProtectedRoute allowedRoles={[admin]} e usa o client autenticado — logo o GRANT
-- de SELECT para authenticated precisa ficar; quem restringe e a policy.
--
-- Diferenca em relacao ao plano: o plano pedia REVOKE SELECT FROM authenticated, o que quebraria
-- a tela de admin (policy nao substitui GRANT). Revoga-se de anon, que nao tem consumidor.
-- As Edge Functions gravam com service_role; nada muda para elas.

drop policy if exists integration_logs_read_authenticated on public.integration_logs;

do $mig$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'integration_logs' and policyname = 'integration_logs_read_admin'
  ) then
    create policy integration_logs_read_admin on public.integration_logs
      for select to authenticated
      using (public.has_role(auth.uid(), 'admin'));
  end if;
end
$mig$;

revoke select on public.integration_logs from anon;
