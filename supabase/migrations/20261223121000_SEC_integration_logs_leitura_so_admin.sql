-- Item 090 do plano de 300 etapas — `public.integration_logs` legivel por qualquer autenticado.
--
-- Medido em producao (pg_policies, 16/12): existem duas policies permissivas nesta tabela:
--   * `integration_logs_read_admin`  SELECT  USING has_role(auth.uid(),'admin')
--   * `tenant_isolation`             ALL     USING (tenant_id = effective_tenant_id())
-- Policy permissiva e combinada por OR, entao o `FOR ALL` de tenant reabre a leitura: qualquer
-- usuario do tenant le logs de integracao (payload de request/response, chaves mascaradas,
-- mensagens de erro internas). A intencao registrada na etapa era leitura so de admin.
--
-- As telas que leem a tabela (`AutomacoesPage.tsx:131,144`) estao em rota
-- `ProtectedRoute allowedRoles={["admin"]}` (adminRoutes.tsx:233), entao restringir nao quebra
-- nenhuma tela. Escrita por cliente nao existe no front (as edges gravam com service_role, que
-- ignora RLS); as policies de escrita ficam por tenant para nao bloquear rotinas futuras.
--
-- Idempotente: DROP POLICY IF EXISTS antes de cada CREATE.

ALTER TABLE public.integration_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation ON public.integration_logs;

CREATE POLICY integration_logs_escrita_do_tenant
  ON public.integration_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (tenant_id = public.effective_tenant_id());

CREATE POLICY integration_logs_update_do_tenant
  ON public.integration_logs
  FOR UPDATE
  TO authenticated
  USING (tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id = public.effective_tenant_id());

CREATE POLICY integration_logs_delete_do_tenant
  ON public.integration_logs
  FOR DELETE
  TO authenticated
  USING (tenant_id = public.effective_tenant_id());
