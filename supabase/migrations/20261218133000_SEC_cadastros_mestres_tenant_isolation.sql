-- Isolamento de tenant nas duas tabelas de cadastro mestre (Singu).
--
-- Causa: `20261206160000_SYNC_mestres_singu_dp.sql` criou `cadastros_contatos` e
-- `cadastros_parceiros` DEPOIS de `20261122134000_WMS9_fase2_tenant_isolation.sql`.
-- O bloco DO daquela migracao so alcanca tabela que ja existia (`relname = ANY`),
-- entao as duas nasceram sem a policy `tenant_isolation` que as outras 72 tabelas
-- de negocio tem. A unica policy delas e um SELECT PERMISSIVE com
-- `auth.uid() IS NOT NULL`: qualquer usuario logado de qualquer tenant enxerga os
-- contatos e parceiros de todos os tenants.
--
-- Correcao minima: a mesma policy RESTRICTIVE ja usada nas outras 72 -- combina por
-- AND com a permissiva existente, sem reescrever nem remover nada. Predicado igual
-- ao endurecido em producao (`tenant_id = effective_tenant_id()`); nao aceita NULL,
-- e as duas colunas sao NOT NULL DEFAULT effective_tenant_id().
--
-- Medido em 18/12/2026: 0 linhas em ambas as tabelas, entao nao ha linha historica
-- que a policy possa esconder. `anon` nao tem grant nenhum; `authenticated` tem
-- apenas SELECT. Falta indice em `cadastros_contatos(tenant_id)` (parceiros ja tem).

CREATE INDEX IF NOT EXISTS idx_cadastros_contatos_tenant
  ON public.cadastros_contatos (tenant_id);

DROP POLICY IF EXISTS tenant_isolation ON public.cadastros_contatos;
CREATE POLICY tenant_isolation ON public.cadastros_contatos
  AS RESTRICTIVE FOR ALL TO authenticated
  USING (tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id = public.effective_tenant_id());

DROP POLICY IF EXISTS tenant_isolation ON public.cadastros_parceiros;
CREATE POLICY tenant_isolation ON public.cadastros_parceiros
  AS RESTRICTIVE FOR ALL TO authenticated
  USING (tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id = public.effective_tenant_id());

-- Verificacao: as duas policies tem de existir como RESTRICTIVE e sair do catalogo
-- com USING == WITH CHECK == tenant_id = effective_tenant_id().
DO $do$
DECLARE
  v_ok int;
BEGIN
  SELECT count(*) INTO v_ok
  FROM pg_policy p
  JOIN pg_class c ON c.oid = p.polrelid
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relname IN ('cadastros_contatos', 'cadastros_parceiros')
    AND p.polname = 'tenant_isolation'
    AND p.polpermissive = false
    AND pg_get_expr(p.polqual, p.polrelid) = pg_get_expr(p.polwithcheck, p.polrelid);
  IF v_ok <> 2 THEN
    RAISE EXCEPTION 'esperava 2 policies tenant_isolation restritivas, encontrou %', v_ok;
  END IF;
  RAISE NOTICE 'cadastros: 2 policies tenant_isolation restritivas confirmadas';
END
$do$;