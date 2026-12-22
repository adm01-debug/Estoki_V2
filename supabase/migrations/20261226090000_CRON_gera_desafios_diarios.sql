-- Agenda a geracao diaria dos desafios (`gerar-desafios-diarios`).
--
-- Contexto (F188): a edge `gerar-desafios-diarios` foi deployada sem agendador e
-- `desafios_diarios` parou em 2026-11-28. A funcao so rodava se alguem chamasse na mao.
-- A PR de codigo (branch copilot/fix-desafios-diarios-cron-261222) faz o app pedir a geracao
-- quando o dia carrega vazio e corrige tenant/data na funcao; este job garante que o dia
-- nasce com desafios mesmo sem ninguem abrir a tela.
--
-- Horario: 04:00 UTC = 01:00 em Brasilia (UTC-3). Nesse horario o dia UTC ja e o mesmo dia
-- local, e o corpo vazio faz a funcao usar o dia UTC (`resolverDataAtivo`). Se o app ja gerou
-- antes (entre 00:00 e 01:00 BRT), a funcao e idempotente e nao duplica.
--
-- Idempotente (recria o job pelo nome). Falha alto sem mexer em job nenhum se faltar segredo
-- no Vault; a chamada leva o service_role (o gateway exige JWT) e o `x-cron-secret`.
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

  select jobid into v_jobid from cron.job where jobname = 'gerar-desafios-diarios-daily';
  if v_jobid is not null then
    perform cron.unschedule(v_jobid);
  end if;

  perform cron.schedule(
    'gerar-desafios-diarios-daily', '0 4 * * *',
    $job$select net.http_post(
      url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/gerar-desafios-diarios',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key'),
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 30000
    );$job$
  );
end;
$cron$;
