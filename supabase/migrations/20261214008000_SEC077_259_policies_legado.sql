-- Duas etapas de limpeza de policies permissivas antigas.
--
-- Etapa 077 (F470): a tabela trocas_devolucoes nasceu duas vezes, com dois
-- conjuntos de nomes de policy, e o endurecimento posterior dropou so um deles.
-- Os tres nomes abaixo sao os que sobreviveram na 20251220120926 e que nunca
-- foram dropados; DROP ... IF EXISTS cobre o caso de producao ter o conjunto e o
-- replay do repo nao ter (naquele arquivo a migration aborta antes).
--
-- Etapa 259 (F545): reorder_suggestions e stock_alerts receberam em
-- 20261207160000_F711_isolamento_tenant_policies.sql uma policy FOR ALL
-- PERMISSIVE para todo authenticated. Somada ao GRANT de escrita que as duas
-- tabelas ja tem (authenticated=arwd), ela deixa qualquer membro do tenant criar,
-- alterar e apagar sugestao de reposicao e alerta de ruptura sem ter papel.
-- suppliers ja esta restrita desde 20260317222353 (Staff insert/update/delete com
-- has_role admin/supervisor) e nao muda aqui.
--
-- A leitura continua por "Authenticated users can view ..." (SELECT true,
-- PERMISSIVE) e o corte por tenant continua na tenant_isolation RESTRICTIVE.

DO $mig$
DECLARE
  r record;
BEGIN
  -- Etapa 077: nomes mortos. So o primeiro conjunto de policies de trocas_devolucoes
  -- esta no banco (os nomes abaixo so existem no arquivo morto), entao no replay
  -- nao ha nada a dropar: os NOTICEs abaixo sao o esperado.
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'trocas_devolucoes') THEN
    FOR r IN
      SELECT *
      FROM (VALUES
        ('Todos podem ver trocas'),
        ('Operadores podem inserir trocas'),
        ('Supervisores podem atualizar trocas')
      ) AS t(policy)
    LOOP
      IF EXISTS (
        SELECT 1 FROM pg_policy p JOIN pg_class c ON c.oid = p.polrelid
        WHERE c.relname = 'trocas_devolucoes' AND p.polname = r.policy
      ) THEN
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.trocas_devolucoes', r.policy);
        RAISE NOTICE 'etapa 077: policy morta % dropada', r.policy;
      END IF;
    END LOOP;
  END IF;

  -- Etapa 259: escrita de reorder_suggestions e stock_alerts so por papel de gestao.
  FOR r IN
    SELECT *
    FROM (VALUES
      ('reorder_suggestions', 'reorder_suggestions_tenant'),
      ('stock_alerts', 'stock_alerts_tenant')
    ) AS t(tabela, policy_larga)
  LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = r.tabela) THEN
      RAISE NOTICE 'etapa 259: tabela public.% ausente, pulando', r.tabela;
      CONTINUE;
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policy_larga, r.tabela);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.tabela || '_admin_supervisor', r.tabela);

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR ALL TO authenticated '
      'USING (public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)) '
      'WITH CHECK (public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role))',
      r.tabela || '_admin_supervisor', r.tabela);
  END LOOP;
END
$mig$;