-- Achado da etapa 266: quatro policies de outras tabelas continuavam com
-- EXISTS (SELECT 1 FROM user_roles ...) inline — o mesmo padrao que a fase 3 de
-- RBAC por tenant (20261122141000_WMS9_fase3_rbac_por_tenant.sql) deixou fora do
-- raio ao centralizar o filtro por tenant dentro de public.has_role().
--
-- O efeito: um usuario que tem papel de admin/supervisor em um tenant e apenas
-- operador em outro recebe poder de gestao no tenant onde e operador, desde que
-- apresente o claim daquele tenant. has_role() resolve porque compara o papel com
-- effective_tenant_id().
--
-- Nomes, comandos e papeis preservados exatamente como estao hoje. Em orders a
-- policy e FOR ALL e nao tinha WITH CHECK explicito: o Postgres reusava o USING
-- na linha nova, entao ele passa a ser declarado com o mesmo predicado.
--
-- Fica de fora 'Apenas admins e supervisores podem atualizar status de ajuste'
-- (ajustes_estoque), que ja usa has_role() desde 20261122141000.

DO $mig$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT *
    FROM (VALUES
      ('ajustes_estoque', 'Ajustes são visíveis para admins e supervisores', 'SELECT',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)'),
      ('audit_logs', 'Admins podem ver todos os logs', 'SELECT',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)'),
      ('colaboradores_espelho', 'colaboradores_espelho_select_gestao', 'SELECT',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)'),
      ('orders', 'Gestão para supervisores e admins', 'ALL',
       'public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)')
    ) AS t(tabela, policy, comando, predicado)
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = r.tabela
    ) THEN
      RAISE NOTICE 'policies tenant-conscientes: tabela public.% ausente, pulando', r.tabela;
      CONTINUE;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_policy p JOIN pg_class c ON c.oid = p.polrelid
      WHERE c.relname = r.tabela AND p.polname = r.policy
    ) THEN
      RAISE NOTICE 'policies tenant-conscientes: policy % em % nao existe, pulando', r.policy, r.tabela;
      CONTINUE;
    END IF;

    EXECUTE format('DROP POLICY %I ON public.%I', r.policy, r.tabela);

    IF r.comando = 'ALL' THEN
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (%s) WITH CHECK (%s)',
        r.policy, r.tabela, r.predicado, r.predicado);
    ELSE
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (%s)',
        r.policy, r.tabela, r.predicado);
    END IF;
  END LOOP;
END
$mig$;

DO $cmt$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policy p JOIN pg_class c ON c.oid = p.polrelid
             WHERE c.relname = 'audit_logs' AND p.polname = 'Admins podem ver todos os logs') THEN
    EXECUTE 'COMMENT ON POLICY "Admins podem ver todos os logs" ON public.audit_logs IS '
      || quote_literal('Achado da 266: papel via public.has_role(), que aplica o filtro por tenant.');
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policy p JOIN pg_class c ON c.oid = p.polrelid
             WHERE c.relname = 'colaboradores_espelho' AND p.polname = 'colaboradores_espelho_select_gestao') THEN
    EXECUTE 'COMMENT ON POLICY colaboradores_espelho_select_gestao ON public.colaboradores_espelho IS '
      || quote_literal('Achado da 266: papel via public.has_role(), que aplica o filtro por tenant.');
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policy p JOIN pg_class c ON c.oid = p.polrelid
             WHERE c.relname = 'orders' AND p.polname = 'Gestão para supervisores e admins') THEN
    EXECUTE 'COMMENT ON POLICY "Gestão para supervisores e admins" ON public.orders IS '
      || quote_literal('Achado da 266: papel via public.has_role(); WITH CHECK explicito igual ao USING.');
  END IF;
END
$cmt$;