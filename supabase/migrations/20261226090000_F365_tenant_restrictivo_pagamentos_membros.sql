-- F365: fechamento do isolamento multi-tenant nas 2 tabelas que ficaram de fora.
--
-- Estado do baseline (00000000000000_baseline_public.sql):
--   :14865  pagamentos_leitura_autenticada  SELECT  (tenant_id = effective_tenant_id()) OR has_role(uid,'admin')
--   :15746  tenant_members_select_self      SELECT  user_id = uid OR is_tenant_admin(tenant_id,uid) OR has_role(uid,'admin')
--   :15739  tenant_members_manage_admin     ALL     is_tenant_admin(tenant_id,uid) OR has_role(uid,'admin')
--
-- O OR com has_role(uid,'admin') anula o recorte de tenant: um admin de qualquer
-- tenant enumera/le pagamentos e membros de TODOS os tenants. As 76 outras tabelas
-- com tenant_id ja tem policy RESTRICTIVE de tenant (audit_log entrou em
-- 20261223190000_SEC_audit_log_tenant_e_insert.sql); estas duas ficaram de fora.
--
-- Correcao: policy RESTRICTIVE de tenant. Permissivas somam por OR, restritivas
-- multiplicam por AND, entao o predicado de tenant passa a valer para qualquer
-- combinacao de policies. Nenhuma policy existente e removida: quem ja enxergava
-- o proprio tenant continua enxergando.

-- 1. pagamentos ------------------------------------------------------------
drop policy if exists tenant_isolation on public.pagamentos;
create policy tenant_isolation on public.pagamentos
  as restrictive
  to authenticated
  using (tenant_id = public.effective_tenant_id())
  with check (tenant_id = public.effective_tenant_id());

-- 2. tenant_members --------------------------------------------------------
-- supabase_auth_admin (hook 072) nao e "authenticated": segue lendo via
-- tenant_members_auth_hook_072, que nao e afetada por esta restritiva.
drop policy if exists tenant_isolation on public.tenant_members;
create policy tenant_isolation on public.tenant_members
  as restrictive
  to authenticated
  using (tenant_id = public.effective_tenant_id())
  with check (tenant_id = public.effective_tenant_id());

comment on policy tenant_isolation on public.pagamentos is
  'F365: impede admin de um tenant ler/gravar pagamentos de outro tenant.';
comment on policy tenant_isolation on public.tenant_members is
  'F365: impede admin de um tenant ver/gerir membros de outro tenant.';