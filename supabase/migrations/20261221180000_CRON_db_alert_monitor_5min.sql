-- P2 #27 / M2 da auditoria de jobs: `db-alert-monitor` nunca rodou.
--
-- A edge mede WAL, taxa de rollback e deadlocks pela RPC
-- `check_db_alert_thresholds` (SECURITY DEFINER, com dedupe de 6h em
-- `alertas_historico`). A propria auditoria registra que nao havia
-- `cron.schedule` em migration nem workflow chamando a funcao, e a funcao esta
-- publicada desde entao sem nenhum chamador: saude do Postgres nao era medida.
--
-- Duas coisas faltavam, e as duas estao nesta PR:
--   1. `authorize()` aceitava o Bearer do `METRICS_TOKEN` e JWT de admin, mas nao
--      o `x-cron-secret`. Job do pg_cron manda o service role lido do Vault, que
--      nao e a mesma copia que a funcao ve em `SUPABASE_SERVICE_ROLE_KEY` — o
--      mesmo defeito que o F713 mediu em `relatorios-agendados-enviar` (401 em
--      toda chamada). O codigo passa a aceitar `x-cron-secret`.
--   2. o job em si, abaixo.
--
-- Cadencia de 5 minutos, como a auditoria define (M2). O dedupe de 6h fica na RPC,
-- entao rodar de 5 em 5 minutos nao gera alerta repetido.
--
-- Headers: `Authorization` do `vault.service_role_key` vai junto porque
-- `db-alert-monitor` nao esta em `config.toml` com `verify_jwt = false` — sem ele o
-- gateway recusa antes do codigo.
--
-- Idempotente. Falha alto sem mexer em job nenhum se faltar segredo no Vault.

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

  select jobid into v_jobid from cron.job where jobname = 'db-alert-monitor-5min';
  if v_jobid is not null then
    perform cron.unschedule(v_jobid);
  end if;

  perform cron.schedule(
    'db-alert-monitor-5min', '*/5 * * * *',
    $job$select net.http_post(
      url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/db-alert-monitor',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key'),
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
      ),
      body := '{}',
      timeout_milliseconds := 120000
    );$job$
  );
end;
$cron$;
