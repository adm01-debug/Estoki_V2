-- WMS-9 (etapa 071): public.products entra no isolamento por tenant.
--
-- Causa raiz medida no repo: `products` nao esta na ARRAY de 72 tabelas da Fase 2
-- (supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54), logo nao tem coluna
-- tenant_id nem a RESTRICTIVE `tenant_isolation`. As 4 policies dela seguem abertas:
--   supabase/migrations/20260619150429_bd079333-b6ad-46bc-90a1-a8292d5abecb.sql:27
--     CREATE POLICY "Authenticated read products" ... FOR SELECT TO authenticated USING (true)
--   :28-30  INSERT/UPDATE/DELETE com `auth.uid() IS NOT NULL`
-- `grep -rn products supabase/migrations/*.sql | grep -iE 'tenant_id|tenant_isolation'` = 0 linhas.
-- Efeito: qualquer usuario logado le e escreve o catalogo `products` de todos os tenants.
--
-- As 4 permissivas de 20260619150429 NAO sao tocadas: PERMISSIVE combina por OR e a RESTRICTIVE
-- nova combina por AND com elas. Quem e do tenant continua lendo e escrevendo igual.
--
-- O predicado NAO copia o da Fase 2 (`tenant_id IS NULL OR ...`): o endurecimento de
-- supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql:16-22 tirou o `is null` de
-- toda `tenant_isolation` e tornou tenant_id NOT NULL em public, e o bloco de prova dele (:140-150)
-- levanta excecao se sobrar QUALQUER coluna tenant_id nullable. Por isso a coluna nasce aqui ja
-- NOT NULL apos backfill — assim o arquivo fica correto tenha ou nao 20261127090000 sido aplicado.
--
-- Efeito esperado apos o apply: nenhuma linha desaparece. Producao tem 21 linhas em products e 1
-- tenant, e o backfill joga as 21 no tenant default. As 8 edge functions que leem products usam
-- service_role (BYPASSRLS) e seguem funcionando — por isso o teste de leitura tem de ser com JWT de
-- usuario, nao pela function. 0 usos em src/.
--
-- FORA DE ESCOPO, de proposito: as outras 10 tabelas do mesmo buraco (audit_logs, entity_versions,
-- feature_flags, import_logs, inventory_count_items, inventory_counts, notifications, recebimentos,
-- stock_reservations, triagens). `products` vem primeiro porque tem a chave UNIQUE global que a
-- etapa 219 precisa reescopar.
--
-- NAO renomear nem unificar com `produtos` (20.860 linhas, 23 usos em src/): sao tabelas distintas.
--
-- NAO APLICADA por esta PR (apply de DDL e manual neste repo).
-- Reversao: DROP POLICY tenant_isolation ON public.products;
--           ALTER TABLE public.products ALTER COLUMN tenant_id DROP NOT NULL;

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS tenant_id uuid REFERENCES public.tenants(id) ON DELETE RESTRICT;

UPDATE public.products SET tenant_id = public.default_tenant_id() WHERE tenant_id IS NULL;

ALTER TABLE public.products ALTER COLUMN tenant_id SET DEFAULT public.effective_tenant_id();
ALTER TABLE public.products ALTER COLUMN tenant_id SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_products_tenant_id ON public.products (tenant_id);

DROP POLICY IF EXISTS tenant_isolation ON public.products;
CREATE POLICY tenant_isolation ON public.products
  AS RESTRICTIVE
  FOR ALL
  TO authenticated
  USING (tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id = public.effective_tenant_id());

COMMENT ON COLUMN public.products.tenant_id IS
  'Tenant dono da linha (etapa 071). NOT NULL com DEFAULT effective_tenant_id(), igual as 72 tabelas da Fase 2.';
