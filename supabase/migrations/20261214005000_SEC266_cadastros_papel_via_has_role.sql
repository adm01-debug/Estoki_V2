-- Etapa 266 (F548): troca o EXISTS inline em user_roles por public.has_role() nas
-- policies de cadastros, para que o filtro por tenant de has_role() alcance essas
-- tabelas. As policies antigas nasceram em 20260520120000_create_cadastros_tables.sql
-- antes da fase 3 de RBAC por tenant (20261122141000_WMS9_fase3_rbac_por_tenant.sql),
-- que centralizou o filtro dentro de has_role() e deixou estas de fora do raio.
--
-- Nomes e papeis preservados exatamente como estao hoje. Nas quatro de UPDATE o
-- WITH CHECK passa a ser declarado explicitamente com o mesmo predicado; antes so
-- havia USING e o Postgres reusava a expressao na linha nova.
--
-- Inclui clientes_select_staff (20261202142000_SEC_clientes_leitura_staff.sql),
-- unica policy de leitura de cadastro que tambem usa EXISTS inline.

DO $mig$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT *
    FROM (VALUES
      ('categorias', 'categorias_insert_supervisor_admin', 'INSERT',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)'),
      ('categorias', 'categorias_update_supervisor_admin', 'UPDATE',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)'),
      ('categorias', 'categorias_delete_admin', 'DELETE',
       'public.has_role(auth.uid(), ''admin''::public.app_role)'),
      ('armazens', 'armazens_insert_admin', 'INSERT',
       'public.has_role(auth.uid(), ''admin''::public.app_role)'),
      ('armazens', 'armazens_update_admin', 'UPDATE',
       'public.has_role(auth.uid(), ''admin''::public.app_role)'),
      ('armazens', 'armazens_delete_admin', 'DELETE',
       'public.has_role(auth.uid(), ''admin''::public.app_role)'),
      ('clientes', 'clientes_select_staff', 'SELECT',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)'),
      ('clientes', 'clientes_insert_supervisor_admin', 'INSERT',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)'),
      ('clientes', 'clientes_update_supervisor_admin', 'UPDATE',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)'),
      ('clientes', 'clientes_delete_admin', 'DELETE',
       'public.has_role(auth.uid(), ''admin''::public.app_role)'),
      ('serial_numbers', 'serial_numbers_insert_operador_supervisor_admin', 'INSERT',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role) OR public.has_role(auth.uid(), ''operador''::public.app_role)'),
      ('serial_numbers', 'serial_numbers_update_admin_supervisor', 'UPDATE',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)'),
      ('serial_numbers', 'serial_numbers_delete_admin_supervisor', 'DELETE',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)')
    ) AS t(tabela, policy, comando, predicado)
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = r.tabela
    ) THEN
      RAISE NOTICE 'etapa 266: tabela public.% ausente, pulando', r.tabela;
      CONTINUE;
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policy, r.tabela);

    IF r.comando = 'INSERT' THEN
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK (%s)',
        r.policy, r.tabela, r.predicado);
    ELSIF r.comando = 'UPDATE' THEN
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING (%s) WITH CHECK (%s)',
        r.policy, r.tabela, r.predicado, r.predicado);
    ELSIF r.comando = 'DELETE' THEN
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (%s)',
        r.policy, r.tabela, r.predicado);
    ELSE
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (%s)',
        r.policy, r.tabela, r.predicado);
    END IF;
  END LOOP;
END
$mig$;

COMMENT ON POLICY categorias_insert_supervisor_admin ON public.categorias IS
  'Etapa 266: papel via public.has_role(), que aplica o filtro por tenant.';
COMMENT ON POLICY clientes_select_staff ON public.clientes IS
  'Etapa 266: leitura de clientes so por admin/supervisor do mesmo tenant.';
COMMENT ON POLICY serial_numbers_insert_operador_supervisor_admin ON public.serial_numbers IS
  'Etapa 266: papel via public.has_role(), que aplica o filtro por tenant.';