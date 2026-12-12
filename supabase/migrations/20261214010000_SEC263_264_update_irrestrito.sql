-- Etapas 263 e 264 (F547): policies de UPDATE com USING (true) e sem WITH CHECK.
--
-- O padrao de dezembro criava UPDATE com predicado `true` em vez do papel que o nome
-- da policy anunciasse, e sem WITH CHECK o Postgres reusa USING na linha nova.
-- Como PERMISSIVE combina por OR, a policy aberta anula a policy de papel criada
-- depois (20260317222353:119-126).
--
-- 263 -- trocas_devolucoes:
--   'Supervisores podem atualizar trocas' (20251220120926:84-87) sobreviveu porque o
--   endurecimento dropou so pelos nomes em ingles. Qualquer logado alterava qualquer
--   troca, inclusive aprovar -- processo que da credito ao cliente e devolve ao estoque.
--   'Admins and supervisors can update trocas_devolucoes' so tinha USING: ganha WITH CHECK.
--   SELECT e INSERT ficam como estao: abrir a troca e do operador, aprovar e do gestor.
--
-- 264 -- recebimentos e triagens: mesmo defeito, com guarda de existencia porque as duas
--   tabelas nao existem em producao -- no dia em que forem criadas a policy ja nasceria
--   aberta. Recebimento e triagem sao operacao de armazem: operador, supervisor e admin.

DO $mig$
DECLARE
  r record;
BEGIN
  -- 263
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'trocas_devolucoes') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Supervisores podem atualizar trocas" ON public.trocas_devolucoes';
    EXECUTE 'DROP POLICY IF EXISTS "Admins and supervisors can update trocas_devolucoes" ON public.trocas_devolucoes';
    EXECUTE 'CREATE POLICY "Admins and supervisors can update trocas_devolucoes" ON public.trocas_devolucoes '
         || 'FOR UPDATE TO authenticated '
         || 'USING (public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role)) '
         || 'WITH CHECK (public.has_role(auth.uid(), ''admin''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role))';
    RAISE NOTICE 'etapa 263: UPDATE de trocas_devolucoes restrito a gestao, com WITH CHECK';
  ELSE
    RAISE NOTICE 'etapa 263: tabela trocas_devolucoes ausente, pulando';
  END IF;

  -- 264
  FOR r IN
    SELECT *
    FROM (VALUES
      ('recebimentos', 'Operadores podem atualizar recebimentos'),
      ('triagens',     'Operadores podem atualizar triagens')
    ) AS t(tabela, policy)
  LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = r.tabela) THEN
      RAISE NOTICE 'etapa 264: tabela public.% ausente, pulando', r.tabela;
      CONTINUE;
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policy, r.tabela);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated '
      'USING (public.has_role(auth.uid(), ''operador''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role) OR public.has_role(auth.uid(), ''admin''::public.app_role)) '
      'WITH CHECK (public.has_role(auth.uid(), ''operador''::public.app_role) OR public.has_role(auth.uid(), ''supervisor''::public.app_role) OR public.has_role(auth.uid(), ''admin''::public.app_role))',
      r.policy, r.tabela);
    RAISE NOTICE 'etapa 264: UPDATE de public.% restrito a operador/supervisor/admin, com WITH CHECK', r.tabela;
  END LOOP;
END
$mig$;