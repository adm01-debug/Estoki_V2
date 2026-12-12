-- F470: escrita forjada fora de audit_log.
--
-- O mesmo padrao do F467 (policy de INSERT/ALL com WITH CHECK (true) + grant de escrita para
-- todo authenticated) ainda valia em tres tabelas, todas sem tenant_id:
--
--   login_logs  -> policy de INSERT aceitava o proprio user_id; o log de sucesso/falha de login
--                  e evidencia de seguranca e era forjavel pelo usuario logado. Nenhum caminho
--                  do app escreve nela pelo cliente (0 linhas de falha; 18 linhas no total),
--                  entao a escrita fica com a service role.
--   job_queue   -> fila de execucao da automacao: um usuario logado enfileirava job de outro
--                  setor com created_by proprio. Passa a ser escrita so da service role.
--   feature_flags -> flag e configuracao global do produto: quem troca e o admin do sistema,
--                  e o unico papel que nao pertence a tenant nenhum. Passa a exigir admin de
--                  tenant (is_tenant_admin sobre o tenant efetivo), como tenants_update_admins.

begin;

-- O replay em Postgres descartavel nao tem as tres tabelas (login_logs foi
-- dropada por uma migration posterior e nunca e' recriada no replay): sem o
-- guarda o arquivo aborta o replay inteiro e vira regressao do gate do CI.

-- login_logs: leitura por dono/admin continua; escrita so da service role.
do $$
begin
  if to_regclass('public.login_logs') is not null then
    drop policy if exists "System and users can insert login logs" on public.login_logs;
    revoke insert, update, delete, truncate on public.login_logs from anon, authenticated;
  end if;
end
$$;

-- job_queue: "Service role manages job_queue" (ALL) ja cobre a fila.
drop policy if exists "Admins can enqueue jobs" on public.job_queue;
revoke insert, update, delete, truncate on public.job_queue from anon, authenticated;

-- feature_flags: admin de tenant em vez de role global.
drop policy if exists feature_flags_insercao on public.feature_flags;
drop policy if exists feature_flags_atualizacao on public.feature_flags;
drop policy if exists feature_flags_exclusao on public.feature_flags;
create policy feature_flags_insercao on public.feature_flags
  for insert to authenticated
  with check (public.is_tenant_admin(public.effective_tenant_id(), auth.uid()));
create policy feature_flags_atualizacao on public.feature_flags
  for update to authenticated
  using (public.is_tenant_admin(public.effective_tenant_id(), auth.uid()))
  with check (public.is_tenant_admin(public.effective_tenant_id(), auth.uid()));
create policy feature_flags_exclusao on public.feature_flags
  for delete to authenticated
  using (public.is_tenant_admin(public.effective_tenant_id(), auth.uid()));

commit;