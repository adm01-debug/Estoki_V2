-- Etapa 264 (achado F547): "Operadores podem atualizar recebimentos/triagens" nasceu sem WITH CHECK.
--
-- 20251220114459_create_recebimentos_table.sql:80-83 e 20251220114813_create_triagens_table.sql:99-102
-- criaram FOR UPDATE TO authenticated USING (true) e nada mais: sem WITH CHECK o Postgres reusa
-- USING (true) na linha nova, ou seja qualquer usuario logado reescreve qualquer recebimento ou
-- triagem, inclusive mudando o tenant. Nenhuma migration posterior tocou essas policies.
--
-- A guarda de existencia segue o padrao de 20261121201000_QUAL01_carrier_track_shipments.sql:17-28:
-- as tabelas PT-BR (recebimentos/triagens) nao estao entre as 70 da fase WMS-9 e podem nao existir
-- em producao; sem a guarda a migration abortaria. receivings/receiving_items (EN) sao outras
-- tabelas e nao sao escopo aqui.
--
-- Predicado: o nome da policy diz "Operadores", e operador e o papel correto para recebimento e
-- triagem (app_role = operador|supervisor|admin, 20251216141003:2). Supervisor e admin entram
-- porque a etapa 092 ja deu a eles a escrita das tabelas operacionais equivalentes.
--
-- CREATE POLICY nao e comando plpgsql: dentro do bloco vai por EXECUTE format().
-- Reverter = nova migration recriando as policies com USING (true) e sem WITH CHECK.

DO $$
DECLARE
  v_tabela text;
  v_papel text := $p$public.has_role(auth.uid(), 'operador')
                   OR public.has_role(auth.uid(), 'supervisor')
                   OR public.has_role(auth.uid(), 'admin')$p$;
BEGIN
  FOREACH v_tabela IN ARRAY ARRAY['recebimentos', 'triagens'] LOOP
    IF EXISTS (
      SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = v_tabela
    ) THEN
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I',
        'Operadores podem atualizar ' || v_tabela, v_tabela);

      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I',
        'Staff update ' || v_tabela, v_tabela);

      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING (%s) WITH CHECK (%s)',
        'Staff update ' || v_tabela, v_tabela, v_papel, v_papel);

      EXECUTE format(
        'COMMENT ON POLICY %I ON public.%I IS %L',
        'Staff update ' || v_tabela, v_tabela,
        'Etapa 264/F547: UPDATE por papel (operador, supervisor, admin) com WITH CHECK; antes era USING (true) sem WITH CHECK.');
    ELSE
      RAISE NOTICE 'recebimentos/triagens: tabela % ausente em public, etapa 264 nao se aplica', v_tabela;
    END IF;
  END LOOP;
END $$;