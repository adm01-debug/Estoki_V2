-- Etapa 090 (achado F674): a leitura de integration_logs estava aberta a todo usuario logado.
--
-- Estado do repo: 20261121161500_ERP01_integration_backbone.sql:28 criou
-- "integration_logs_read_authenticated" FOR SELECT TO authenticated USING (true) e :32 deu
-- GRANT SELECT. A fase WMS-9 (20261122134000:50-92) acrescentou a RESTRICTIVE tenant_isolation,
-- que separa empresas mas nao papeis dentro da mesma empresa. As colunas request/response
-- guardam a resposta bruta do parceiro (nome, telefone, endereco de consumidor final).
--
-- Consumidor conferido antes de restringir: a tabela so e lida por
-- src/pages/admin/AutomacoesPage.tsx:131,144, e a rota admin/automacoes esta protegida por
-- <ProtectedRoute allowedRoles={["admin"]}> em src/routes/adminRoutes.tsx:229-233. Nenhuma tela
-- de operador le essa tabela, entao o predicado admin nao quebra tela nenhuma.
--
-- O SELECT de authenticated NAO e revogado de proposito: o PostgREST executa como esse papel,
-- logo revogar derrubaria tambem o admin e a propria tela de automacoes. Fail-closed aqui e a
-- policy por papel, nao a remocao do grant de leitura. Os verbos de escrita, esses sim, nao tem
-- policy nenhuma (negados por RLS) e o grant correspondente e letra morta: sai por higiene.
--
-- service_role nao e tocado (as Edge Functions gravam com ele).
--
-- Reverter = nova migration recriando "integration_logs_read_authenticated" com USING (true) e
-- concedendo de volta os verbos de escrita a authenticated (append-only).

DROP POLICY IF EXISTS "integration_logs_read_authenticated" ON public.integration_logs;
DROP POLICY IF EXISTS integration_logs_read_admin ON public.integration_logs;

CREATE POLICY integration_logs_read_admin ON public.integration_logs
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

REVOKE INSERT, UPDATE, DELETE ON public.integration_logs FROM authenticated;
REVOKE SELECT ON public.integration_logs FROM anon;

COMMENT ON POLICY integration_logs_read_admin ON public.integration_logs IS
  'Etapa 090/F674: leitura dos logs de integracao restrita a admin (payload traz dado pessoal de terceiro).';