-- F178 (continuacao): o worker da fila `job_queue` existe, funciona e ninguem o aciona.
--
-- `supabase/functions/queue-process/index.ts` executa os jobs por `_shared/fila.ts`
-- (`send_email` via Resend, `generate_report`, `sync_inventory`) e faz backoff exponencial.
-- Nenhum `cron.schedule`, workflow ou chamada do front aponta para ele: job enfileirado em
-- `job_queue` fica `pending` para sempre. `cron-daily` tambem nao o chama (so chama
-- `alert-stock-low` e `reorder-check`).
--
-- A cada 5 minutos, porque fila e trabalho de curta duracao (e-mail, relatorio, sync) e nao
-- rotina diaria. Mesmo padrao das outras rotinas agendadas: `net.http_post` com service_role +
-- `x-cron-secret` do Vault, idempotente pelo jobname. O worker e seguro para rodar em paralelo
-- porque cada job e reservado antes de executar.
do $cron$
declare
  v_jobid bigint;
begin
  if not exists (select 1 from vault.secrets where name = 'cron_secret') then
    raise exception 'vault.secrets.cron_secret ausente: sem ele a edge recusa a chamada';
  end if;
  if not exists (select 1 from vault.secrets where name = 'service_role_key') then
    raise exception 'vault.secrets.service_role_key ausente: sem ele o gateway recusa antes do codigo';
  end if;

  select jobid into v_jobid from cron.job where jobname = 'queue-process-5min';
  if v_jobid is not null then
    perform cron.unschedule(v_jobid);
  end if;

  perform cron.schedule(
    'queue-process-5min', '*/5 * * * *',
    $job$select net.http_post(
      url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/queue-process',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key'),
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 120000
    );$job$
  );
end;
$cron$;
