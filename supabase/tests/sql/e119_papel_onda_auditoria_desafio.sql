-- 20270120000000_E119_papel_onda_auditoria_e_desafio: quem pode escrever.
--
-- Antes desta mudanca, medido em producao em 31/12/2026, qualquer pessoa logada
-- recalculava onda de separacao de OUTRA empresa (a funcao roda por baixo da RLS)
-- e gravava linha na trilha de auditoria com o conteudo que quisesse.
--
-- Casos, em cada uma das tres funcoes:
--   1. sem papel nenhum            -> recusado
--   2. operador                    -> passa
--   3. operador de OUTRA empresa   -> recusado na onda, passa na trilha da propria
--   4. supervisor e admin          -> passam
--   5. sem login (anon)            -> recusado
--
-- Rodar como postgres num banco de ensaio (nunca em producao).
\set ON_ERROR_STOP on
begin;
-- O ensaio roda via socket sem claims JWT; auth.uid() le request.jwt.claims::jsonb
-- e quebra com string vazia. Deixa um JSON valido de sessao como o PostgREST faria.
select set_config('request.jwt.claims', '{}', false);

do $$
declare
  v_t1 uuid := gen_random_uuid();
  v_t2 uuid := gen_random_uuid();
  v_op uuid := gen_random_uuid();
  v_sup uuid := gen_random_uuid();
  v_adm uuid := gen_random_uuid();
  v_nada uuid := gen_random_uuid();
  v_outro uuid := gen_random_uuid();
  v_onda_t1 uuid := gen_random_uuid();
  v_onda_t2 uuid := gen_random_uuid();
  v_status text;
  v_n integer;
begin
  insert into public.tenants (id, nome, slug) values
    (v_t1, 'Empresa A', 'empresa-a-' || v_t1),
    (v_t2, 'Empresa B', 'empresa-b-' || v_t2);

  insert into auth.users (id, email) values
    (v_op,   'op@teste.local'),
    (v_sup,  'sup@teste.local'),
    (v_adm,  'adm@teste.local'),
    (v_nada, 'nada@teste.local'),
    (v_outro,'outro@teste.local');

  -- A trilha e a propria coisa testada: no ensaio o tenant vem da empresa montada.
  execute format('alter table public.audit_log alter column tenant_id set default %L::uuid', v_t1);

  insert into public.tenant_members (tenant_id, user_id, papel) values
    (v_t1, v_op, 'member'), (v_t1, v_sup, 'member'), (v_t1, v_adm, 'admin'),
    (v_t1, v_nada, 'member'), (v_t2, v_outro, 'member');

  insert into public.user_roles (user_id, role, tenant_id) values
    (v_op, 'operador', v_t1), (v_sup, 'supervisor', v_t1), (v_outro, 'operador', v_t2)
  on conflict do nothing;

  insert into public.ondas_separacao (id, codigo, tenant_id) values
    (v_onda_t1, 'ONDA-A1', v_t1),
    (v_onda_t2, 'ONDA-B1', v_t2);

  -- 5) sem login
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, false);
  begin
    perform public.sincronizar_onda_separacao(v_onda_t1);
    raise exception 'CASO 5 onda: sem login conseguiu sincronizar';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.log_audit_event('forjado', 'teste');
    raise exception 'CASO 5 trilha: sem login conseguiu gravar';
  exception when insufficient_privilege then null;
  end;

  -- 1) sem papel nenhum
  perform set_config('request.jwt.claims', json_build_object('sub', v_nada, 'role', 'authenticated')::text, false);
  begin
    perform public.sincronizar_onda_separacao(v_onda_t1);
    raise exception 'CASO 1 onda: sem papel conseguiu sincronizar';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.log_audit_event('forjado', 'teste');
    raise exception 'CASO 1 trilha: sem papel conseguiu gravar';
  exception when insufficient_privilege then null;
  end;

  -- 2) operador da propria empresa
  perform set_config('request.jwt.claims', json_build_object('sub', v_op, 'role', 'authenticated')::text, false);
  v_status := public.sincronizar_onda_separacao(v_onda_t1);
  if v_status is null then raise exception 'CASO 2 onda: operador nao sincronizou'; end if;
  select count(*) into v_n from public.audit_log where user_id = v_op;
  perform public.log_audit_event('conferencia', 'teste');
  select count(*) into v_n from public.audit_log where user_id = v_op;
  if v_n = 0 then raise exception 'CASO 2 trilha: operador nao gravou'; end if;

  -- 3) operador de OUTRA empresa nao mexe na onda da empresa A
  perform set_config('request.jwt.claims', json_build_object('sub', v_outro, 'role', 'authenticated')::text, false);
  begin
    perform public.sincronizar_onda_separacao(v_onda_t1);
    raise exception 'CASO 3 onda: operador de outra empresa sincronizou onda alheia';
  exception when insufficient_privilege then null;  -- mensagem 'Onda nao encontrada'
  end;
  -- e nao recebe desafio de outra empresa
  declare
    v_d uuid := gen_random_uuid();
  begin
    insert into public.desafios_diarios (id, titulo, descricao, tipo, meta, data_ativo, tenant_id)
    values (v_d, 'Desafio A', 'x', 'estoque', 1, current_date, v_t1);
    insert into public.desafios_usuarios (user_id, desafio_id, concluido, tenant_id)
    values (v_outro, v_d, true, v_t1);
    if (public.collect_challenge_reward(v_d)) ->> 'success' = 'true' then
      raise exception 'CASO 3 desafio: coleta de recompensa de outra empresa passou';
    end if;
  end;

  -- 4) supervisor e admin
  perform set_config('request.jwt.claims', json_build_object('sub', v_sup, 'role', 'authenticated')::text, false);
  v_status := public.sincronizar_onda_separacao(v_onda_t1);
  if v_status is null then raise exception 'CASO 4 onda: supervisor nao sincronizou'; end if;
  perform public.log_audit_event('conferencia', 'teste');

  perform set_config('request.jwt.claims', json_build_object('sub', v_adm, 'role', 'authenticated')::text, false);
  v_status := public.sincronizar_onda_separacao(v_onda_t2);
  raise exception 'CASO 4 onda: admin da empresa A sincronizou onda da empresa B';
exception when insufficient_privilege then
  -- esperado: admin pertence a A, a onda e da B
  null;
end $$;

-- 4b) admin da propria empresa passa
do $$
declare
  v_t uuid := gen_random_uuid();
  v_adm uuid := gen_random_uuid();
  v_onda uuid := gen_random_uuid();
  v_status text;
begin
  insert into public.tenants (id, nome, slug) values (v_t, 'Empresa C', 'empresa-c-' || v_t);
  insert into auth.users (id, email) values (v_adm, 'adm-c@teste.local');
  execute format('alter table public.audit_log alter column tenant_id set default %L::uuid', v_t);
  insert into public.tenant_members (tenant_id, user_id, papel) values (v_t, v_adm, 'admin');
  insert into public.ondas_separacao (id, codigo, tenant_id) values (v_onda, 'ONDA-C1', v_t);

  perform set_config('request.jwt.claims', json_build_object('sub', v_adm, 'role', 'authenticated')::text, false);
  v_status := public.sincronizar_onda_separacao(v_onda);
  if v_status is null then raise exception 'CASO 4b: admin da propria empresa nao sincronizou'; end if;
  perform public.log_audit_event('conferencia', 'teste');
end $$;

-- 5b) visitante nao executa as tres, mesmo com o grant antigo
do $$
begin
  if has_function_privilege('anon', 'public.sincronizar_onda_separacao(uuid)', 'EXECUTE') then
    raise exception 'anon executa sincronizar_onda_separacao';
  end if;
  if has_function_privilege('anon', 'public.log_audit_event(text,text,text,text,jsonb,jsonb,jsonb)', 'EXECUTE') then
    raise exception 'anon executa log_audit_event';
  end if;
  if has_function_privilege('anon', 'public.collect_challenge_reward(uuid)', 'EXECUTE') then
    raise exception 'anon executa collect_challenge_reward';
  end if;
end $$;

\echo 'TODOS OS CASOS PASSARAM'
rollback;