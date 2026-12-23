-- SEC: isolar a trilha de auditoria por tenant e impedir que o cliente a forje.
--
-- Medido em 23/12/2026 sobre 00000000000000_baseline_public.sql (dump do schema de produção).
-- As 5 policies de public.audit_log são todas PERMISSIVE, e permissivas somam por OR:
--
--   :14326  audit_log_select_por_tenant            SELECT authenticated  tenant_id = effective_tenant_id()
--   :14209  "View own or admin audit logs"         SELECT authenticated  user_id = auth.uid() OR has_role(uid,'admin')
--   :13482  "Authenticated users can create own…"  INSERT authenticated  user_id = uid AND user_email IS NULL AND …
--   :14160  "Usuario autenticado insere a propria…" INSERT authenticated  auth.uid() = user_id
--   :13610  "Only service role can insert…"        INSERT service_role   true
--
-- Dois buracos saem dessa soma:
--
-- 1. LEITURA ENTRE EMPRESAS. O filtro de tenant não vale nada porque a policy de admin está
--    em OR com ele e não cita tenant: `has_role(uid,'admin')` é verdadeiro para o admin de
--    QUALQUER tenant, então ele lê a auditoria de todos. Só uma policy RESTRICTIVE fecha
--    isso, porque RESTRICTIVE entra em AND com todas as outras.
--
-- 2. TRILHA FORJÁVEL. A policy de :14160 só exige `auth.uid() = user_id` e, por ser mais
--    frouxa que a de :13482, é ela que decide. Resultado: o cliente escolhe `user_email`,
--    `user_nome`, `ip_address`, `user_agent`, `action` e `tenant_id` da própria linha de
--    auditoria — dá para registrar uma ação em nome de outra pessoa, de outro IP, em outra
--    empresa. Os campos de identidade têm que vir do servidor (a RPC log_audit_event, que é
--    SECURITY DEFINER) ou vir nulos.
--
-- O INSERT de `authenticated` CONTINUA existindo: a migration 20261214043000 o criou porque
-- sem ele a auditoria do navegador falhava com 42501. Aqui ele só fica estreito.
--
-- Reversão: dropar as duas policies criadas abaixo e recriar "Usuario autenticado insere a
-- propria auditoria" com `with check (auth.uid() = user_id)`.

-- 1. Isolamento por tenant que não pode ser anulado por OR.
drop policy if exists audit_log_tenant_restritivo on public.audit_log;

create policy audit_log_tenant_restritivo on public.audit_log
  as restrictive
  for all
  to authenticated
  using (tenant_id = public.effective_tenant_id())
  with check (tenant_id = public.effective_tenant_id());

-- 2. Uma única policy de INSERT para `authenticated`, com os campos de identidade travados.
--    A de :13482 é redundante depois desta e sai junto para não voltar a somar por OR.
drop policy if exists "Usuario autenticado insere a propria auditoria" on public.audit_log;
drop policy if exists "Authenticated users can create own audit logs" on public.audit_log;

create policy "Usuario autenticado insere a propria auditoria" on public.audit_log
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and user_email is null
    and user_nome is null
    and ip_address is null
    and user_agent is null
  );
