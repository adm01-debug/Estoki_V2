-- F178: `cron-daily` existe e funciona, mas nada agendava.
--
-- A edge `cron-daily` (`supabase/functions/cron-daily/index.ts:20`) e a rotina diaria do
-- estoque: chama `alert-stock-low` e `reorder-check`. Nenhum `cron.schedule`, workflow ou
-- chamada do front referencia ela — os alertas de estoque baixo e as sugestoes de reposicao
-- nunca rodaram sozinhos.
--
-- Mesmo padrao das outras rotinas agendadas (ex.: 20261226090000_CRON_gera_desafios_diarios):
-- `net.http_post` com service_role + `x-cron-secret` do Vault, idempotente pelo jobname.
-- Horario 06:00 UTC = 03:00 em Brasilia: antes do horario comercial e depois da geracao de
-- desafios (04:00 UTC), sem duas rotinas pesadas ao mesmo tempo.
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

  select jobid into v_jobid from cron.job where jobname = 'cron-daily-diario';
  if v_jobid is not null then
    perform cron.unschedule(v_jobid);
  end if;

  perform cron.schedule(
    'cron-daily-diario', '0 6 * * *',
    $job$select net.http_post(
      url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/cron-daily',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key'),
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 60000
    );$job$
  );
end;
$cron$;
