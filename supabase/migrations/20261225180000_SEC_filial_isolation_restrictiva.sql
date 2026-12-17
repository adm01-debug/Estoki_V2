-- Fecha um vazamento entre filiais: a 20261224140000 criou `filial_isolation` em `locations` sem
-- `AS RESTRICTIVE`. Em `locations` existem policies permissivas (`Authenticated read locations`,
-- `Staff insert/update/delete`) com `USING (true)` — e policy permissiva se soma por OR. Resultado:
-- dentro do tenant, qualquer autenticado lia enderecos de todas as filiais, e a regra de filial
-- nunca era aplicada.
--
-- Postgres nao altera `permissive` de policy existente: precisa recriar. Espelha o que ja vale em
-- `lotes`, `orders`, `posicoes_estoque` e `tarefas`: `tenant_isolation` permissiva (filtra o tenant)
-- e `filial_isolation` restritiva (filtra a filial dentro do tenant, somando por AND).

DROP POLICY IF EXISTS filial_isolation ON public.locations;

CREATE POLICY filial_isolation ON public.locations
  AS RESTRICTIVE
  FOR ALL
  TO authenticated
  USING (
    (warehouse_id IS NULL)
    OR (warehouse_id = user_warehouse_id())
    OR has_role((SELECT auth.uid()), 'admin'::app_role)
  )
  WITH CHECK (
    (warehouse_id IS NULL)
    OR (warehouse_id = user_warehouse_id())
    OR has_role((SELECT auth.uid()), 'admin'::app_role)
  );

COMMENT ON POLICY filial_isolation ON public.locations IS
  'RESTRICTIVE: dentro do tenant, so a propria filial (warehouse_id nulo serve todas). '
  'Permissiva desde a 20261224140000, o que anulava o filtro por OR com as policies de USING true. '
  'Corrigida na 20261225180000_SEC_filial_isolation_restrictiva.sql.';

-- Prova da migration: em producao a policy precisa ser RESTRICTIVE, senao o filtro por filial nao vale.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'locations'
      AND policyname = 'filial_isolation' AND permissive = 'RESTRICTIVE'
  ) THEN
    RAISE EXCEPTION 'filial_isolation em locations nao ficou RESTRICTIVE';
  END IF;
END $$;