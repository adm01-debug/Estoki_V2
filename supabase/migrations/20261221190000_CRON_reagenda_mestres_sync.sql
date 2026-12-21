-- Reagenda o cron `mestres-sync-cadastros`.
--
-- Contexto: a migration 20261214000000 (job que rodava a cada hora) nao existe no repo -- o job vivo
-- em producao (jobid 76) nao tem `timeout_milliseconds`, e o pg_net aborta o HTTP em 5 s. Medido em
-- 21/12/2026: o job 76 grava `timed_out: true / "Timeout of 5000 ms reached"` a cada hora, enquanto o
-- mesmo payload (`tema: todos, limite: 5000`) respondido em ~3 s por tema passa quando o timeout e
-- maior. Ou seja: o cron existe e dispara, mas a edge e abandonada antes de terminar a sincronizacao.
--
-- A edge `mestres-sync` esta ACTIVE (v9) e os secrets SINGU_*/DP_*/CRON_SECRET existem. A corrida
-- contra o teto de funcoes do plano free, que motivou a remocao em 20261209140000, ja nao se aplica.
--
-- Efeito:
--   1. recria o job `mestres-sync-cadastros` (idempotente) com `timeout_milliseconds := 120000`,
--      `Authorization` do service_role lido do Vault (o gateway exige JWT) e `x-cron-secret`;
--   2. corrige o cursor de `companies`, que usava `nome_crm_atualizado_em` (data de atualizacao do
--      CRM, pode ser anterior) enquanto a paginacao da origem e por `created_at`. Com o cursor
--      regredindo, o sync relia sempre a mesma pagina e nunca alcancava os cadastros novos. Os
--      cursores de cliente e fornecedor voltam para o inicio; o upsert e idempotente (onConflict
--      origem, origem_id, papel), entao reprocessar nao duplica nada.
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
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key'),
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
      ),
      body := '{"tema":"todos","modo":"incremental","limite":5000}'::jsonb,
      timeout_milliseconds := 120000
    );$job$
  );

  update public.mestres_sync_estado
     set origem_atualizada_ate = null,
         origem_id = null
   where tema in ('clientes', 'fornecedores');
end;
$cron$;
