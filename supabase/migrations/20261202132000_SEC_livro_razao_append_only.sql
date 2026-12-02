-- stock_movements e lot_movements sao o livro-razao da movimentacao, e qualquer usuario logado
-- pode apagar linha dele.
--
-- Evidencia: 20260619150429_bd079333-b6ad-46bc-90a1-a8292d5abecb.sql:18
-- ("Authenticated delete lot_movements" FOR DELETE TO authenticated USING (auth.uid() IS NOT NULL))
-- e :60 (o mesmo para stock_movements). Nenhuma migration posterior restringe: grep por
-- stock_movements|lot_movements combinado com policy/delete/revoke/grant em
-- supabase/migrations/*.sql devolve apenas 20260522135907:138-139 e esse arquivo.
-- Nenhum consumidor apaga: em src/ e supabase/functions/ os usos sao insert/select
-- (supabase/functions/lot-tracking/index.ts:54,79,88, supabase/functions/reports/index.ts:219,429,602,
-- src/pages/admin/AuditoriaCriticaPage.tsx:222). Ou seja, retirar o DELETE nao quebra nada
-- conhecido no repo.
--
-- O mecanismo previsto para corrigir movimentacao errada e ESTORNO (lancamento contrario), nao
-- DELETE. Por isso nenhuma policy de DELETE entra no lugar — nao reabrir.
-- service_role nao e tocado: rotina administrativa continua podendo apagar.
--
-- NAO VERIFICADO se as duas policies ainda existem em producao: inventario/estado/banco.json
-- registra 323 policies no total, sem discriminar por comando. Conferir depois de aplicar:
--   SELECT tablename, policyname, cmd FROM pg_policies
--    WHERE schemaname='public' AND tablename IN ('stock_movements','lot_movements');
--   SELECT table_name, privilege_type FROM information_schema.role_table_grants
--    WHERE grantee='authenticated' AND table_name IN ('stock_movements','lot_movements');
-- NAO aplicada em producao nesta sessao. Aplicar e manual.

DROP POLICY IF EXISTS "Authenticated delete stock_movements" ON public.stock_movements;
DROP POLICY IF EXISTS "Authenticated delete lot_movements" ON public.lot_movements;

REVOKE DELETE ON public.stock_movements FROM authenticated;
REVOKE DELETE ON public.lot_movements FROM authenticated;

-- RESTRICTIVE combina com AND: nega de fato mesmo que alguem recrie uma permissiva depois.
-- Mesmo padrao de 20261202032000_SEC_fecha_policies_de_anon_e_denies_restritivos.sql:96-98.
DROP POLICY IF EXISTS stock_movements_sem_delete ON public.stock_movements;
CREATE POLICY stock_movements_sem_delete ON public.stock_movements
  AS RESTRICTIVE FOR DELETE TO authenticated, anon USING (false);

DROP POLICY IF EXISTS lot_movements_sem_delete ON public.lot_movements;
CREATE POLICY lot_movements_sem_delete ON public.lot_movements
  AS RESTRICTIVE FOR DELETE TO authenticated, anon USING (false);
