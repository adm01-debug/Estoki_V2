-- CT-087: user_roles sem request autenticado ainda precisa auditar.
-- Falha se o trigger nao gravar audit_log (o NOT NULL de tenant_id abortava
-- a transacao inteira e o Admin API devolvia 500 ao criar usuario).
begin;
do $$
declare
  v_uid uuid := gen_random_uuid();
  v_tenant uuid;
  v_antes bigint;
  v_depois bigint;
begin
  select count(*) into v_antes from public.audit_log;

  -- simula o contexto do handle_new_user: sem auth.uid() e sem claim
  perform set_config('request.jwt.claims', '', true);

  select coalesce(
    (select tm.tenant_id from public.tenant_members tm limit 1),
    public.default_tenant_id()
  ) into v_tenant;

  insert into public.user_roles (user_id, role, tenant_id)
  values (v_uid, 'operador', v_tenant);

  select count(*) into v_depois from public.audit_log;
  if v_depois <= v_antes then
    raise exception 'CT-087 FALHOU: trigger nao gravou audit_log';
  end if;

  if exists (select 1 from public.audit_log where tenant_id is null) then
    raise exception 'CT-087 FALHOU: audit_log com tenant_id nulo';
  end if;

  if not exists (
    select 1 from public.audit_log
    where entity_type = 'user_roles' and entity_id = v_uid::text and action = 'role_grant'
  ) then
    raise exception 'CT-087 FALHOU: auditoria do papel nao registrada';
  end if;

  raise notice 'CT-087 ok';
end $$;
rollback;
