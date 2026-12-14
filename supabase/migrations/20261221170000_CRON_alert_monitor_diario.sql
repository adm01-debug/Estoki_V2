-- Etapa 171: o `alert-monitor` existia e nunca rodava.
--
-- A edge (`supabase/functions/alert-monitor/index.ts`, 100 linhas) cria alerta em
-- `alertas_historico` quando a ultima execucao bem-sucedida de `reorder-check` ou
-- `stock-alert` em `integration_logs` passou de 26 horas. Ela aceita sessao de
-- admin/supervisor e cron interno por `x-cron-secret`, mas nao havia job em
-- `cron.job` chamando-a: os dois crons podiam parar de rodar (funcao fora do ar,
-- segredo trocado, timeout) e ninguem recebia aviso — o vigia existia no codigo e
-- nunca era acionado.
--
-- Posicao no dia: `reorder-check` roda 06:30 e `stock-alert` roda 06:45, logo 09:00
-- da duas horas de folga para as duas terminarem antes de o vigia julgar atraso.
-- O limite de 26h da edge pressupoe cadencia diaria; rodar o vigia uma vez ao dia
-- basta.
--
-- Headers: `alert-monitor` nao esta em `config.toml` com `verify_jwt = false`, ou
-- seja o gateway exige JWT antes do codigo — mesmo caso de
-- `relatorios-agendados-enviar` (F713). Vai o `Authorization` do
-- `vault.service_role_key` alem do `x-cron-secret`, que a guarda compara com
-- `CRON_SECRET` em tempo constante.
--
-- Idempotente (reescreve o job). Falha alto sem mexer em job nenhum se faltar
-- segredo no Vault.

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

  select jobid into v_jobid from cron.job where jobname = 'alert-monitor-daily';
  if v_jobid is not null then
    perform cron.unschedule(v_jobid);
  end if;

  perform cron.schedule(
    'alert-monitor-daily', '0 9 * * *',
    $job$select net.http_post(
      url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/alert-monitor',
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
