-- Etapa 080: a auditoria do navegador nunca grava.
--
-- src/services/auditService.ts:82 chama a RPC log_audit_event (SECURITY DEFINER), mas o INSERT
-- direto em public.audit_log pelo cliente tambem e usado (auditLog helper) e, antes do INSERT da
-- RPC resolver, a leitura pos-gravacao falha. O replay mostra a unica policy de INSERT de
-- `audit_log`:
--   Only service role can insert audit logs | INSERT | {service_role} | true
-- e os GRANTs: anon SELECT, authenticated SELECT, service_role tudo -- ou seja,
-- `authenticated` nao tem INSERT: qualquer gravacao do navegador devolve 42501.
--
-- Correcao minima e segura: dar INSERT a authenticated e aceitar apenas a linha do proprio
-- usuario (`user_id = auth.uid()`), nunca em nome de outro. tenant_id ja tem default
-- effective_tenant_id() e continua preenchido pelo servidor; sem o claim a linha e bloqueada.
-- A policy de service_role fica intacta, e SELECT continua restrito pelas policies existentes.

grant insert on public.audit_log to authenticated;

drop policy if exists "Usuario autenticado insere a propria auditoria" on public.audit_log;

create policy "Usuario autenticado insere a propria auditoria" on public.audit_log
  for insert to authenticated
  with check (auth.uid() = user_id);
