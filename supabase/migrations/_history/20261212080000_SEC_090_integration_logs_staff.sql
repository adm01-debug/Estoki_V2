-- Etapa 090 (F683): leitura de integration_logs restrita a admin/supervisor.
-- Estado anterior: supabase/migrations/20261121161500_ERP01_integration_backbone.sql:28
-- criou a policy "integration_logs_read_authenticated" com USING (true) e a linha 32 deu
-- GRANT SELECT em public.integration_logs para authenticated, expondo payload de integracao
-- (JSON de ERP/pedido) a qualquer conta logada, inclusive operador de empilhadeira.
-- Nenhuma migration posterior corrige: a tabela so reaparece no array de isolamento por tenant
-- (20261122134000_WMS9_fase2_tenant_isolation.sql:54), que limita tenant mas nao papel.
-- Unico consumidor no front: src/pages/admin/AutomacoesPage.tsx:131 e :144 (rota admin).
-- O GRANT SELECT e mantido de proposito: revogar privilégio quebraria a propria tela de admin,
-- e a fronteira de papel fica na policy (RLS), que e o caminho reverisvel por migration.

do $mig$
begin
  if to_regclass('public.integration_logs') is null then
    raise notice 'Etapa 090: public.integration_logs ausente; nada a fazer';
    return;
  end if;

  drop policy if exists "integration_logs_read_authenticated" on public.integration_logs;
  drop policy if exists integration_logs_select_staff on public.integration_logs;

  create policy integration_logs_select_staff on public.integration_logs
    for select to authenticated
    using (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'supervisor'));

  if not exists (
    select 1 from pg_policies
     where schemaname = 'public' and tablename = 'integration_logs'
       and policyname = 'integration_logs_select_staff'
  ) then
    raise exception 'Etapa 090: policy integration_logs_select_staff nao foi criada';
  end if;

  raise notice 'Etapa 090: OK - integration_logs somente staff';
end
$mig$;