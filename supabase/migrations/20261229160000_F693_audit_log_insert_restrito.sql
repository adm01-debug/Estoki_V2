-- F693: a trilha de auditoria e forjavel por qualquer usuario logado.
--
-- `public.audit_log` nasceu com TRES policies de INSERT para `authenticated`, cada uma de uma
-- epoca diferente. O RLS libera o INSERT se QUALQUER policy aprovar, entao a mais frouxa manda:
--
--   baseline:14157  "Usuario autenticado insere a propria auditoria"
--                   WITH CHECK (auth.uid() = user_id)
--
-- Com isso o usuario grava a linha que quiser em nome proprio — `action = 'delete'`,
-- `entity_type = 'usuarios'`, `metadata` inventado — e a tela de auditoria mostra ficcao ao lado
-- do fato. Pior: `tenant_id` tem default `effective_tenant_id()`, entao a linha entra no tenant
-- real do usuario e aparece nos relatorios do tenant.
--
-- Nenhum codigo do app insere direto: `src/` so faz `select` em `audit_log`
-- (AuditoriaCriticaPage.tsx:123, auditService.ts:61) e a gravacao acontece na RPC
-- `public.log_audit_event`, que e `SECURITY DEFINER` e portanto NAO depende de policy de INSERT
-- (roda como dono da funcao). As edges usam service_role, que tem a policy propria
-- "Only service role can insert audit logs" (baseline:13610) — essa fica.
--
-- Correcao: derruba as tres policies de INSERT para `authenticated`. Depois da migration so o
-- caminho server-side (RPC definer e service_role) escreve na trilha.
DROP POLICY IF EXISTS "Authenticated users can create own audit logs" ON public.audit_log;
DROP POLICY IF EXISTS "Usuario autenticado insere a propria auditoria" ON public.audit_log;

-- Prova: nenhuma policy de escrita sobrou para `authenticated`.
do $prova$
declare
  v_sobra text;
begin
  select string_agg(polname, ', ') into v_sobra
  from pg_policy
  where polrelid = 'public.audit_log'::regclass
    and polcmd in ('a', 'w', 'd')          -- INSERT / UPDATE / DELETE
    and exists (
      select 1 from pg_roles r
      where r.oid = any (polroles) and r.rolname = 'authenticated'
    );
  if v_sobra is not null then
    raise exception 'audit_log ainda aceita escrita de authenticated via: %', v_sobra;
  end if;
end;
$prova$;
