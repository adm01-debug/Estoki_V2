-- F712: os KPIs operacionais nao tinham quem os calculasse.
--
-- F710 (PR #709) arrumou a GRAVACAO da `calculate-kpis` (as colunas estavam
-- erradas e a ocupacao saia 0%), mas nada chama essa funcao: medido em 07/12/2026,
-- `cron.job` tinha 7 jobs e nenhum apontava para ela, e no repo so
-- `src/pages/admin/SimulationPage.tsx:42` e os testes de `health-check` a invocam.
-- Resultado: `metricas_operacionais` parou em 2026-08-13 (30 linhas, de 15/07 a
-- 13/08) e duas telas leem essa tabela —
-- `src/features/analytics/hooks/useKPIsOperacionais/index.ts:28` e
-- `src/features/analytics/pages/RealtimeDashboardPage.tsx:146` — mostrando numero
-- de quatro meses atras como se fosse de hoje.
--
-- Este job fecha o ciclo. Usa `x-cron-secret` + `exigirSessaoOuCron`, o par que
-- comprovadamente funciona nas edges de cron deste projeto (`reorder-check`,
-- `stock-alert`, `alert-expiration`): o comentario em
-- `supabase/functions/_shared/auth.ts:55-62` registra que `Authorization: Bearer`
-- com API key devolve 401 antes de chegar ao codigo.
--
-- Horario: minuto 5 de cada hora. A funcao recalcula a linha do dia corrente
-- (UNIQUE (data) + upsert), entao rodar de hora em hora atualiza o painel sem
-- duplicar linha. Minuto 5 nao colide com os jobs de :10 e :30 ja existentes.
--
-- Idempotente (reescreve o job). Falha alto sem mexer em job nenhum se o segredo
-- do cron nao existir, para nao deixar agendamento quebrado em silencio.

do $cron$
declare
  v_jobid bigint;
begin
  if not exists (select 1 from vault.secrets where name = 'cron_secret') then
    raise exception 'vault.secrets.cron_secret ausente: sem ele o job chamaria calculate-kpis sem credencial e tomaria 401';
  end if;

  select jobid into v_jobid from cron.job where jobname = 'calculate-kpis-hourly';
  if v_jobid is not null then
    perform cron.unschedule(v_jobid);
  end if;

  perform cron.schedule(
    'calculate-kpis-hourly', '5 * * * *',
    $job$select net.http_post(
      url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/calculate-kpis',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
      ),
      body := '{}',
      timeout_milliseconds := 120000
    );$job$
  );
end;
$cron$;
