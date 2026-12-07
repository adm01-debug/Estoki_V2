-- F713: o envio de relatorios agendados tomava 401 toda hora.
--
-- Medido em producao 07/12/2026, em `net._http_response`: as 6 chamadas do job
-- `relatorios-agendados-enviar-hourly` nas ultimas 12h voltaram
-- `401 {"error":"sessao obrigatoria"}` (ids 650 e 653 entre elas). Nenhum relatorio
-- agendado saiu desde que F667 criou o job.
--
-- Causa: o job manda `Authorization: Bearer <vault.service_role_key>` e a guarda
-- `exigirSessao` aceita o Bearer so quando ele e IGUAL ao `SUPABASE_SERVICE_ROLE_KEY`
-- que a funcao ve no proprio ambiente (`_shared/auth.ts:22-27`, `veioDoInterno`). A
-- copia guardada no Vault nao e essa chave, entao a comparacao falha. Nao inspecionei
-- o valor de nenhum segredo: a prova e comportamental, abaixo.
--
-- Conserto: mandar tambem `x-cron-secret`, que `exigirSessaoOuCron` compara com
-- `CRON_SECRET` em tempo constante. O `Authorization` continua porque esta funcao NAO
-- esta em `config.toml` com `verify_jwt = false` — sem ele o gateway recusa antes do
-- codigo. Mesmo par ja usado por reorder-check, stock-alert e alert-expiration.
--
-- Prova (07/12/2026): a mesma chamada com os dois headers devolveu
-- `200 {"success":true,"enviados":[],"falhas":[],"total":0}` (request id 657), contra
-- 401 com so o Authorization. O `total: 0` e o segundo defeito, consertado no codigo
-- da edge no mesmo PR: nenhuma das 15 linhas de `relatorios_agendados` tinha
-- `proximo_envio`, logo nenhuma vencia.
--
-- Idempotente (reescreve o job). Falha alto sem mexer em job nenhum se faltar segredo.

do $cron$
declare
  v_jobid bigint;
begin
  if not exists (select 1 from vault.secrets where name = 'cron_secret') then
    raise exception 'vault.secrets.cron_secret ausente: sem ele o job continuaria tomando 401';
  end if;
  if not exists (select 1 from vault.secrets where name = 'service_role_key') then
    raise exception 'vault.secrets.service_role_key ausente: sem ele o gateway recusa antes do codigo';
  end if;

  select jobid into v_jobid from cron.job where jobname = 'relatorios-agendados-enviar-hourly';
  if v_jobid is not null then
    perform cron.unschedule(v_jobid);
  end if;

  perform cron.schedule(
    'relatorios-agendados-enviar-hourly', '10 * * * *',
    $job$select net.http_post(
      url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/relatorios-agendados-enviar',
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
