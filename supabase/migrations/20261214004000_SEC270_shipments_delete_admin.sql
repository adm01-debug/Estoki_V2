-- Etapa 270 (achado F549): GRANT DELETE em shipments sem nenhuma policy de DELETE.
--
-- 20261121201000_QUAL01_carrier_track_shipments.sql:30 concede SELECT, INSERT, UPDATE, DELETE a
-- authenticated, mas o bloco de policies das linhas 17-28 cobriu apenas SELECT/INSERT/UPDATE.
-- Com RLS ligada e sem policy o DELETE e negado: o privilegio concedido e letra morta e qualquer
-- rotina de limpeza de rastreio escrita contando com ele falha em silencio.
--
-- O lado aberto (INSERT/UPDATE com true) ja foi fechado depois por shipments_insert_tenant e
-- shipments_update_tenant (tenant_id = effective_tenant_id()), conferido em pg_policies. Falta
-- so o verbo sem policy. Nao existe rotina de limpeza no repo, entao a opcao reversivel e criar
-- a policy restrita a admin em vez de revogar o privilegio (caminho recomendado da etapa).
--
-- SELECT fica intocado: leitura de rastreio e de todo usuario autenticado. tenant_isolation
-- (RESTRICTIVE) continua valendo e limita o DELETE ao tenant do admin.
--
-- Consumidor conferido: nenhuma escrita em shipments parte do front (grep por shipments em src/
-- fora de types.ts devolve 0 linha); as Edge Functions usam service_role, que nao passa por policy.
--
-- Reverter = nova migration com DROP POLICY shipments_delete_admin.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'shipments'
  ) THEN
    EXECUTE 'DROP POLICY IF EXISTS shipments_delete_admin ON public.shipments';
    EXECUTE $p$CREATE POLICY shipments_delete_admin ON public.shipments
      FOR DELETE TO authenticated
      USING (public.has_role(auth.uid(), 'admin'))$p$;
    EXECUTE $p$COMMENT ON POLICY shipments_delete_admin ON public.shipments IS
      'Etapa 270/F549: DELETE de embarque restrito a admin; fecha a divergencia entre o GRANT e as policies.'$p$;
  ELSE
    RAISE NOTICE 'shipments: tabela ausente em public, etapa 270 nao se aplica';
  END IF;
END $$;