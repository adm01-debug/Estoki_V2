-- F667: dispara o envio dos relatorios agendados.
--
-- A tela `RelatoriosAgendados` gravava em `relatorios_agendados` (nome, tipo,
-- frequencia, destinatarios, proximo_envio) mas NENHUMA edge lia essa tabela: o
-- envio agendado nunca existiu e o botao "Enviar Agora" chamava `send-email-alert`
-- com um payload que o schema dela recusa (400 sempre).
--
-- Agora a edge `relatorios-agendados-enviar` processa os vencidos (body {}) e este
-- job horario a chama com o service role do Vault. A edge so regrava
-- `ultimo_envio`/`proximo_envio` depois de o e-mail sair, entao rodar de novo nao
-- perde o que falhou nem duplica o que foi enviado na mesma janela.
--
-- Idempotente (reescreve o job). Falha alto sem alterar job nenhum enquanto o
-- segredo nao existir, para nao deixar cron quebrado em silencio.

do $cron$
declare
  v_jobid bigint;
begin
  if not exists (select 1 from vault.secrets where name = 'service_role_key') then
    raise exception 'vault.secrets.service_role_key ausente: rode o workflow edges-guarda-cron (confirmacao=IMPLANTAR) antes desta migration';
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
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key')
      ),
      body := '{}'
    );$job$
  );
end;
$cron$;