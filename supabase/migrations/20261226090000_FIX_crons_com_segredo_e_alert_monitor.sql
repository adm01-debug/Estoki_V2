-- CT-088: 5 dos 10 jobs do pg_cron chamavam a edge sem nenhuma credencial e,
-- como cada edge exige `x-cron-secret` (ou sessao), todas respondiam 401 — mas
-- pg_net nao propaga o HTTP da edge e o `cron.job_run_details` registrava
-- `succeeded` a cada execucao. Medido em 16/12/2026, sem header:
--   alert-expiration 401, reorder-check 401, stock-alert 401,
--   calculate-kpis 401, eventos-despachante 401, produtos-sync-catalogo 404
--   (a edge real chama-se `produtos-sync`).
-- Efeito: KPI horario congelado, sugestao de reposicao e alerta de estoque nunca
-- atualizados, lote vencendo sem alerta e outbox de eventos do ecossistema parada
-- — tudo "verde" no cron. Com o segredo, as 4 primeiras respondem 200.
--
-- Fonte da credencial: vault (mesmo padrao dos jobs que ja funcionam). O valor
-- nao entra no texto da migration: so a referencia ao segredo guardado.
--
-- Os 3 primeiros blocos so reescrevem comando de job (idempotente). O
-- agendamento de `alert-monitor-daily` fica condicionado a edge estar publicada,
-- para o job nao nascer antes da funcao existir.
DO $fix$
DECLARE
  v_ref text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM vault.decrypted_secrets WHERE name = 'cron_secret') THEN
    RAISE NOTICE 'cron_secret ausente no vault: jobs mantidos como estao';
    RETURN;
  END IF;

  v_ref := $j$'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')$j$;

  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'reorder-check-daily') THEN
    PERFORM cron.schedule('reorder-check-daily', '30 6 * * *', format($j$
      select net.http_post(
        url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/reorder-check',
        headers := jsonb_build_object('Content-Type', 'application/json', %s),
        body := '{}',
        timeout_milliseconds := 120000
      );$j$, v_ref));
  END IF;

  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'stock-alert-daily') THEN
    PERFORM cron.schedule('stock-alert-daily', '45 6 * * *', format($j$
      select net.http_post(
        url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/stock-alert',
        headers := jsonb_build_object('Content-Type', 'application/json', %s),
        body := '{}',
        timeout_milliseconds := 120000
      );$j$, v_ref));
  END IF;

  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'alert-expiration-daily') THEN
    PERFORM cron.schedule('alert-expiration-daily', '0 7 * * *', format($j$
      select net.http_post(
        url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/alert-expiration',
        headers := jsonb_build_object('Content-Type', 'application/json', %s),
        body := '{"days_threshold":30}',
        timeout_milliseconds := 120000
      );$j$, v_ref));
  END IF;

  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'calculate-kpis-hourly') THEN
    PERFORM cron.schedule('calculate-kpis-hourly', '5 * * * *', format($j$
      select net.http_post(
        url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/calculate-kpis',
        headers := jsonb_build_object('Content-Type', 'application/json', %s),
        body := '{}',
        timeout_milliseconds := 120000
      );$j$, v_ref));
  END IF;
END
$fix$;

-- Cron apontava para uma edge que nao existe com esse nome. Troca so o caminho,
-- mantendo o resto do comando (inclusive a credencial que ele ja tinha).
UPDATE cron.job
   SET command = replace(command, '/functions/v1/produtos-sync-catalogo', '/functions/v1/produtos-sync')
 WHERE jobname = 'produtos-sync-catalogo'
   AND command LIKE '%/functions/v1/produtos-sync-catalogo%';

-- eventos-despachante tem segredo proprio (entrega assinada por destino).
UPDATE cron.job
   SET command = replace(
         command,
         'jsonb_build_object(''Content-Type'', ''application/json'')',
         $j$jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'PROMO_EVENTOS_CRON_SECRET'))$j$
       )
 WHERE jobname = 'eventos-despachante-1min'
   AND command NOT LIKE '%x-cron-secret%'
   AND EXISTS (SELECT 1 FROM vault.decrypted_secrets WHERE name = 'PROMO_EVENTOS_CRON_SECRET');

-- alertas_historico: tipo/severidade/status sao enums e o detalhe jsonb mora em
-- dados_contexto (o codigo da edge usava 'monitor_cron'/'critical'/'pendente' e
-- uma coluna `metadata` que nao existe — todo INSERT falhava).
INSERT INTO cron.job (jobname, schedule, command)
SELECT 'alert-monitor-daily', '0 9 * * *', format($j$
      select net.http_post(
        url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/alert-monitor',
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          %s
        ),
        body := '{}',
        timeout_milliseconds := 120000
      );$j$, $j$'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')$j$)
WHERE NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'alert-monitor-daily')
  AND EXISTS (SELECT 1 FROM vault.decrypted_secrets WHERE name = 'cron_secret');
