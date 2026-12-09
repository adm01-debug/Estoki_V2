-- O cron mestres-sync-cadastros chama a edge `mestres-sync`, que nao esta deployada porque o
-- projeto atingiu o limite de 100 funcoes do plano free (HTTP 402 entitlement_required,
-- function.max_count). Medido em producao: net._http_response registrava 404
-- {"code":"NOT_FOUND"} a cada hora desde a criacao do job.
--
-- O job e' removido para parar o erro recorrente. A migration 20261206160000_SYNC_mestres_singu_dp
-- continua sendo a fonte do schema (tabelas mestres_sync_estado, cadastros_parceiros,
-- cadastros_contatos, colaboradores_espelho) e o reagendamento esta documentado em
-- docs/pendencias/_ordem.md (item DEPLOY-01): depois do deploy da edge, reagende com cron.schedule identico ao
-- daquela migration.
DO $bloco$
DECLARE
  v_jobid bigint;
BEGIN
  SELECT jobid INTO v_jobid FROM cron.job WHERE jobname = 'mestres-sync-cadastros';
  IF v_jobid IS NOT NULL THEN
    PERFORM cron.unschedule(v_jobid);
    RAISE NOTICE 'cron mestres-sync-cadastros removido: edge mestres-sync nao esta deployada';
  END IF;
END
$bloco$;