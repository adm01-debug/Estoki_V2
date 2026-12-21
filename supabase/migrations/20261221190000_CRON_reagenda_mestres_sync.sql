-- Reagenda o cron `mestres-sync-cadastros`.
--
-- Contexto: a migration 20261209140000_CRON_desagenda_mestres_sync.sql removeu este job porque a
-- edge `mestres-sync` nao estava deployada (projeto no teto de 100 funcoes do plano free) e o job
-- gravava 404 em net._http_response a cada hora. A medicao de 21/12/2026 na Management API mostra
-- `mestres-sync` ACTIVE na versao 9 e as credenciais Singu/DP (SINGU_SUPABASE_URL,
-- SINGU_SERVICE_KEY, DP_SUPABASE_URL, DP_SERVICE_KEY) presentes nos secrets do projeto, entao a
-- causa da remocao deixou de existir.
--
-- Efeito: os cadastros-mestre (clientes, fornecedores, transportadoras, colaboradores) voltam a
-- descer do Singu e do DP para o WMS a cada hora. O job autentica pelo segredo do Vault, igual as
-- outras edges de cron; o job existente nao e recriado duas vezes.
do $sec$
declare
  v_jobid bigint;
begin
  if not exists (select 1 from vault.secrets where name = 'cron_secret') then
    raise exception 'vault.secrets.cron_secret ausente: rode o workflow edges-guarda-cron (confirmacao=IMPLANTAR) antes desta migration';
  end if;

  select jobid into v_jobid from cron.job where jobname = 'mestres-sync-cadastros';
  if v_jobid is not null then
    perform cron.unschedule(v_jobid);
  end if;

  perform cron.schedule(
    'mestres-sync-cadastros', '15 * * * *',
    $job$select net.http_post(
      url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/mestres-sync',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
      ),
      body := '{"tema":"todos","modo":"incremental","limite":5000}'::jsonb
    );$job$
  );
end $sec$;
