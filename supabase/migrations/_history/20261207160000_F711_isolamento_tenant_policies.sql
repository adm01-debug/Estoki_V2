-- F711 — fecha os escapes de isolamento multi-empresa na RLS (DB-06 e DB-07).
--
-- Estado medido em producao 07/12/2026. Existe **1 tenant** ("Default"), entao
-- nada disto e vazamento ativo hoje: e furo latente, que vira vazamento no dia que
-- o segundo cliente entrar. Por isso a correcao e barata agora e cara depois.
--
-- DB-06 — escape por `tenant_id IS NULL` em duas policies:
--   `pagamentos_escrita_gestor` (ALL, PERMISSIVE, authenticated):
--      has_role(admin) AND (tenant_id IS NULL OR tenant_id = effective_tenant_id())
--      -> qualquer admin le e escreve toda linha de pagamento sem tenant.
--      `pagamentos` tem 0 linhas e 0 sem tenant: apertar nao esconde nada.
--   `user_roles_tenant_isolation` (ALL, RESTRICTIVE, authenticated):
--      tenant_id IS NULL OR tenant_id = effective_tenant_id() OR user_id = auth.uid()
--      -> com a PERMISSIVE "Admins can insert roles" (so exige has_role admin), um
--      admin de um tenant consegue criar papel global (tenant_id NULL) ou para si
--      em outro tenant. `user_roles` tem 7 linhas, 0 sem tenant.
--      A clausula `user_id = auth.uid()` fica **so no SELECT**: sem ela, usuario cujo
--      effective_tenant_id() volte NULL perderia a leitura do proprio papel. Nas
--      escritas ela sai, que e exatamente o furo.
--
-- DB-07 — escrita `WITH CHECK (true)` para authenticated em 4 tabelas:
--   reorder_suggestions, stock_alerts, suppliers, shipments. Qualquer usuario
--   autenticado grava linha de qualquer tenant. Linhas hoje: reorder_suggestions 2
--   (1 sem tenant), stock_alerts 0, suppliers 0, shipments 0.
--
-- Todas as policies novas declaram `TO authenticated` e, nas de escrita, `WITH CHECK`
-- — o passivo do scripts/rls-audit.mjs nao cresce. `auth.uid()` vai como
-- `(select auth.uid())` para o planner avaliar uma vez por query, nao por linha.

-- Sobre a unica linha sem tenant das 4 tabelas (reorder_suggestions de 06/12):
-- NAO ha backfill aqui. Tentei carimbar no tenant Default e bateu em
-- `23505 duplicate key ... uq_reorder_tenant_product`: ela e duplicata do mesmo
-- `product_id` que ja tem sugestao `pending` no tenant Default, criada em 05/12.
-- A causa esta na edge `reorder-check`, corrigida no mesmo PR: o cron roda com
-- service_role, o DEFAULT `effective_tenant_id()` volta NULL e o
-- `onConflict: tenant_id,product_id` nunca casava a linha existente, entao cada
-- execucao criava uma orfa nova. Com a edge passando `tenant_id`, a proxima execucao
-- atualiza a linha certa. A orfa de 06/12 fica invisivel para a tela (duplicata da
-- que aparece); apagar linha de producao e decisao do dono, nao deste PR.

-- ---------------------------------------------------------------- pagamentos
DROP POLICY IF EXISTS pagamentos_escrita_gestor ON public.pagamentos;
CREATE POLICY pagamentos_escrita_gestor ON public.pagamentos
  FOR ALL TO authenticated
  USING (has_role((select auth.uid()), 'admin'::app_role) AND tenant_id = public.effective_tenant_id())
  WITH CHECK (has_role((select auth.uid()), 'admin'::app_role) AND tenant_id = public.effective_tenant_id());

-- ---------------------------------------------------------------- user_roles
DROP POLICY IF EXISTS user_roles_tenant_isolation ON public.user_roles;

CREATE POLICY user_roles_tenant_isolation_select ON public.user_roles
  AS RESTRICTIVE FOR SELECT TO authenticated
  USING (tenant_id = public.effective_tenant_id() OR user_id = (select auth.uid()));

CREATE POLICY user_roles_tenant_isolation_insert ON public.user_roles
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (tenant_id = public.effective_tenant_id());

CREATE POLICY user_roles_tenant_isolation_update ON public.user_roles
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id = public.effective_tenant_id());

CREATE POLICY user_roles_tenant_isolation_delete ON public.user_roles
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (tenant_id = public.effective_tenant_id());

-- ------------------------------------------------------- reorder_suggestions
DROP POLICY IF EXISTS "Authenticated users can manage reorder suggestions" ON public.reorder_suggestions;
CREATE POLICY reorder_suggestions_tenant ON public.reorder_suggestions
  FOR ALL TO authenticated
  USING (tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id = public.effective_tenant_id());

-- ------------------------------------------------------------- stock_alerts
DROP POLICY IF EXISTS "Authenticated users can manage stock alerts" ON public.stock_alerts;
CREATE POLICY stock_alerts_tenant ON public.stock_alerts
  FOR ALL TO authenticated
  USING (tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id = public.effective_tenant_id());

-- ---------------------------------------------------------------- suppliers
DROP POLICY IF EXISTS "Authenticated users can manage suppliers" ON public.suppliers;
CREATE POLICY suppliers_tenant ON public.suppliers
  FOR ALL TO authenticated
  USING (tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id = public.effective_tenant_id());

-- ---------------------------------------------------------------- shipments
DROP POLICY IF EXISTS shipments_insert_authenticated ON public.shipments;
DROP POLICY IF EXISTS shipments_update_authenticated ON public.shipments;
CREATE POLICY shipments_insert_tenant ON public.shipments
  FOR INSERT TO authenticated
  WITH CHECK (tenant_id = public.effective_tenant_id());
CREATE POLICY shipments_update_tenant ON public.shipments
  FOR UPDATE TO authenticated
  USING (tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id = public.effective_tenant_id());
