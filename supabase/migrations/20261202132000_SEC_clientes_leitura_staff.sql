-- SEC (etapa 093): leitura de public.clientes deixa de ser para todo usuario logado.
--
-- Causa raiz medida no repo: supabase/migrations/20260520120000_create_cadastros_tables.sql:78
--   CREATE POLICY "clientes_select_all" ON public.clientes FOR SELECT TO authenticated USING (true);
-- contra :79-87, onde INSERT/UPDATE/DELETE da MESMA tabela exigem admin/supervisor. Ou seja: o
-- operador nao pode editar cliente, mas le cpf_cnpj, email, telefone, endereco, cep, cidade e
-- estado de todos (colunas confirmadas em src/integrations/supabase/types.ts).
--
-- A policy sobreviveu ao endurecimento de 20261127090000_SEC_tenant_isolation_endurecer.sql:99-127
-- porque aquele bloco so dropa permissiva de predicado `true` quando OUTRA permissiva nao-`true`
-- cobre o mesmo comando — e `clientes` nao tem segunda policy de SELECT.
--
-- Correcao: o predicado NAO e inventado, e o mesmo que as 3 policies de escrita da propria tabela
-- ja usam (20260520120000:79-87) — admin ou supervisor em public.user_roles.
--
-- O que NAO muda: as 3 policies de escrita ficam intactas, e a RESTRICTIVE `tenant_isolation`
-- (clientes esta na ARRAY da Fase 2, 20261122134000:54) continua valendo por AND.
--
-- Consequencia de UX a tratar fora desta migration: a rota /clientes nao tem guarda de papel
-- (src/routes/featureRoutes.tsx:56-65 monta CustomersPage sem ProtectedRoute/allowedRoles), logo
-- apos o apply o operador abre a tela e ve lista VAZIA em vez de 403 — parece bug. O arquivo de
-- rotas esta em PR aberta de outro agente (#506) e por isso NAO foi tocado aqui.
--
-- Levantamento de leitores (feito, nao presumido): `grep -rn 'from("clientes")' src supabase/functions`
-- = 6 linhas, todas em src/pages/customers/CustomersPage.tsx (:80,:90,:96,:114,:130) e
-- src/pages/customers/CustomerDetailPage.tsx:63. Nenhuma tela de picking, expedicao ou recebimento
-- le clientes — por isso NAO existe view `clientes_operacional` nesta migration.
--
-- Producao: 6 linhas em clientes. `npm run qa:rls` fica verde antes e depois (o script e estatico).
-- NAO APLICADA por esta PR (apply de DDL e manual).
-- Reversao: DROP POLICY clientes_select_staff; CREATE POLICY "clientes_select_all" ... USING (true).

DROP POLICY IF EXISTS "clientes_select_all" ON public.clientes;
DROP POLICY IF EXISTS "clientes_select_staff" ON public.clientes;

CREATE POLICY "clientes_select_staff" ON public.clientes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor')
    )
  );

COMMENT ON POLICY "clientes_select_staff" ON public.clientes IS
  'Etapa 093: dado pessoal de cliente (cpf_cnpj, email, telefone, endereco) so para admin/supervisor — mesmo predicado das 3 policies de escrita da tabela.';
