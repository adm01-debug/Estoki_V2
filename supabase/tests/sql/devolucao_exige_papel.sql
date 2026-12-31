-- 20270120000000_FIX_devolucao_exige_papel: quem pode registrar e quem pode mover.
-- Espelha as policies de trocas_devolucoes: registrar = operador, supervisor ou admin;
-- mover status = supervisor ou admin; sem papel, recusado nas duas.
-- Rodar como postgres num banco de ensaio com o baseline aplicado (nunca em producao).
\set ON_ERROR_STOP on
begin;
do $$
declare
  v_t uuid := gen_random_uuid();
  v_op uuid := gen_random_uuid();
  v_sup uuid := gen_random_uuid();
  v_adm uuid := gen_random_uuid();
  v_nada uuid := gen_random_uuid();
  v_reg uuid;
  v_ok boolean;
begin
  insert into public.tenants (id, nome, slug) values (v_t, 'Empresa teste', 'empresa-teste-' || v_t);
  insert into auth.users (id, email) values
    (v_op, 'op@teste.local'), (v_sup, 'sup@teste.local'),
    (v_adm, 'adm@teste.local'), (v_nada, 'nada@teste.local');

  -- Os gatilhos de user_roles gravam audit_log sem tenant_id (campo obrigatorio) e a
  -- trilha nao interessa a este teste; no ensaio o campo herda a empresa montada.
  execute format('alter table public.audit_log alter column tenant_id set default %L::uuid', v_t);
  insert into public.tenant_members (tenant_id, user_id, papel) values
    (v_t, v_op, 'member'), (v_t, v_sup, 'member'), (v_t, v_adm, 'admin'), (v_t, v_nada, 'member');
  -- O gatilho de vinculo so promove owner para admin; supervisor, operador e a
  -- falta de papel vivem em user_roles.
  insert into public.user_roles (user_id, role, tenant_id) values
    (v_op, 'operador', v_t), (v_sup, 'supervisor', v_t)
  on conflict do nothing;

  -- 1) sem papel nenhum: recusado nas duas
  perform set_config('request.jwt.claim.sub', v_nada::text, true);
  begin
    perform public.registrar_devolucao('devolucao', 'T1', 'Caneca', 1, 'defeito', 'x', 'SKU-T1', 'Cliente');
    raise exception 'sem papel conseguiu registrar';
  exception when insufficient_privilege then null;
  end;

  -- 2) operador: registra, mas nao move
  perform set_config('request.jwt.claim.sub', v_op::text, true);
  v_reg := public.registrar_devolucao('devolucao', 'T2', 'Caneca', 1, 'defeito', 'x', 'SKU-T2', 'Cliente');
  begin
    perform public.mover_status_devolucao(v_reg, 'em_analise');
    raise exception 'operador conseguiu mover';
  exception when insufficient_privilege then null;
  end;

  -- 3) supervisor: registra e move
  perform set_config('request.jwt.claim.sub', v_sup::text, true);
  v_reg := public.registrar_devolucao('devolucao', 'T3', 'Caneca', 1, 'defeito', 'x', 'SKU-T3', 'Cliente');
  perform public.mover_status_devolucao(v_reg, 'em_analise');
  select status = 'em_analise' into v_ok from public.trocas_devolucoes where id = v_reg;
  if not v_ok then raise exception 'supervisor moveu e o status nao mudou'; end if;

  -- 4) admin: registra e move
  perform set_config('request.jwt.claim.sub', v_adm::text, true);
  v_reg := public.registrar_devolucao('devolucao', 'T4', 'Caneca', 1, 'defeito', 'x', 'SKU-T4', 'Cliente');
  perform public.mover_status_devolucao(v_reg, 'em_analise');
  select status = 'em_analise' into v_ok from public.trocas_devolucoes where id = v_reg;
  if not v_ok then raise exception 'admin moveu e o status nao mudou'; end if;

  raise notice 'TODOS OS CASOS PASSARAM';
end $$;
rollback;
