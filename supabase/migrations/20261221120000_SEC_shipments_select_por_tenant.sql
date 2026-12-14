-- Etapa 270 (onda RLS) — medido em producao em 14/12/2026.
--
-- Defeito: a policy `shipments_select_authenticated` e `FOR SELECT TO authenticated USING (true)`.
-- Policies permissivas se somam por OR, entao ela anula a `tenant_isolation`
-- (`tenant_id = effective_tenant_id()`): qualquer usuario autenticado de QUALQUER tenant le a
-- tabela `shipments` inteira (destinatario, endereco, telefone, tracking, custo de frete).
--
-- Impacto medido hoje: `shipments` tem 0 linhas e um unico tenant, ou seja nao ha vazamento em
-- curso — o defeito abre no primeiro rastreio gravado ou no segundo tenant.
--
-- Nenhum consumidor de browser le `shipments`: os 12 pontos de leitura do repo estao em edge
-- functions (`carrier-track`, `carrier-label`, `label-print`, `shipping-label`,
-- `shipping-manifest`, `create-shipment`, `carrier-webhooks`, `reports`), todas com service_role,
-- que ignora RLS. A policy pode portanto exigir papel sem quebrar tela nenhuma.

DROP POLICY IF EXISTS shipments_select_authenticated ON public.shipments;
DROP POLICY IF EXISTS shipments_select_tenant ON public.shipments;

CREATE POLICY shipments_select_tenant ON public.shipments
  FOR SELECT TO authenticated
  USING (
    tenant_id = effective_tenant_id()
    AND (
      has_role(auth.uid(), 'operador'::app_role)
      OR has_role(auth.uid(), 'supervisor'::app_role)
      OR has_role(auth.uid(), 'admin'::app_role)
    )
  );

COMMENT ON POLICY shipments_select_tenant ON public.shipments IS
  'SELECT restrito ao tenant do chamador e a papeis operacionais; substitui shipments_select_authenticated (USING true) que vazava entre tenants.';
