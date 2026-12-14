-- Etapa 127: o expurgo de `integration_logs` existia no codigo e nunca rodava.
--
-- `supabase/functions/cleanup-old-data/index.ts:60-70` apaga `integration_logs`
-- com retencao fixa de 90 dias (prazo de rastreabilidade das integracoes), alem
-- de `alertas_historico` e `notificacoes lidas` pelo parametro `days`. A funcao
-- esta publicada (96 funcoes ativas, medida em 14/12/2026) e nao tem chamador
-- nem agendamento em lugar nenhum do repo: sem este job a tabela cresce sem
-- limite.
--
-- Os tres DELETEs passam pelo `service_role` com BYPASSRLS dentro da edge, entao
-- nao dependem de policy. A guarda da funcao e `exigirAdmin` — que deixa passar
-- cron por `veioDoCron` (`x-cron-secret` comparado com `CRON_SECRET`).
--
-- `cleanup-old-data` nao esta em `config.toml` com `verify_jwt = false`: o
-- gateway exige JWT antes do codigo (F713, mesmo caso de `alert-monitor` e
-- `relatorios-agendados-enviar`), por isso vai tambem o Bearer do
-- `vault.service_role_key`.
--
-- Parametro `days` = 90 para alertas e notificacoes lidas (mesmo horizonte da
-- retencao de log, e o teto do schema `CleanupOldDataSchema` nao permite menos
-- que 1 dia nem mais que 3650).
--
-- Posicao no dia: 03:15, fora das janelas de `stock-alert` (06:45),
-- `reorder-check` (06:30), `alert-monitor` (09:00) e `db-alert-monitor` (5/5 min
-- em :00-:25) para nao disputar conexao com os vigias.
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

  select jobid into v_jobid from cron.job where jobname = 'cleanup-old-data-daily';
  if v_jobid is not null then
    perform cron.unschedule(v_jobid);
  end if;

  perform cron.schedule(
    'cleanup-old-data-daily', '15 3 * * *',
    $job$select net.http_post(
      url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/cleanup-old-data',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key'),
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
      ),
      body := '{"days": 90}',
      timeout_milliseconds := 120000
    );$job$
  );
end;
$cron$;
