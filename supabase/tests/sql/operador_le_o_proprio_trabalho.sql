-- 20270126000000_FIX_operador_volta_a_ler_tarefa_posicao_saldo: o operador le o que as telas dele
-- mostram, da propria empresa, e continua sem gravar o que nao e dele.
-- Rodar como postgres num banco de ensaio com o baseline aplicado (nunca em producao).
\set ON_ERROR_STOP on
begin;
do $$
declare
  v_t uuid := gen_random_uuid();
  v_outra uuid := gen_random_uuid();
  v_op uuid := gen_random_uuid();
  v_sup uuid := gen_random_uuid();
  v_nada uuid := gen_random_uuid();
  v_prod uuid;
  v_pos uuid;
  v_minha uuid;
  v_livre uuid;
  v_n int;
  v_caso record;
begin
  insert into public.tenants (id, nome, slug) values
    (v_t, 'Empresa teste', 'empresa-teste-' || v_t), (v_outra, 'Outra', 'outra-' || v_outra);
  insert into auth.users (id, email) values
    (v_op, 'op@teste.local'), (v_sup, 'sup@teste.local'), (v_nada, 'nada@teste.local');
  insert into public.profiles (id, nome) values (v_op, 'Operador') on conflict do nothing;
  execute format('alter table public.audit_log alter column tenant_id set default %L::uuid', v_t);
  insert into public.tenant_members (tenant_id, user_id, papel) values
    (v_t, v_op, 'member'), (v_t, v_sup, 'member'), (v_t, v_nada, 'member');
  insert into public.user_roles (user_id, role, tenant_id) values
    (v_op, 'operador', v_t), (v_sup, 'supervisor', v_t) on conflict do nothing;

  insert into public.produtos (nome, sku, tenant_id) values ('Caneta', 'SKU-OP', v_t)
    returning id into v_prod;
  insert into public.posicoes_estoque (codigo, tipo, tenant_id)
    values ('OP-01', (enum_range(null::public.tipo_posicao))[1], v_t) returning id into v_pos;
  insert into public.estoque_posicao (produto_id, posicao_id, quantidade, tenant_id)
    values (v_prod, v_pos, 10, v_t);
  insert into public.tarefas (status, operador_id, produto_id, tenant_id)
    values ('atribuida', v_op, v_prod, v_t) returning id into v_minha;
  insert into public.tarefas (status, produto_id, tenant_id)
    values ('pendente', v_prod, v_t) returning id into v_livre;
  insert into public.tarefas (status, produto_id, tenant_id) values ('pendente', v_prod, v_outra);

  for v_caso in
    select * from (values (v_op, 'operador', 2, 1), (v_sup, 'supervisor', 2, 1), (v_nada, 'sem papel', 0, 0))
      as c(usuario, papel, tarefas, saldos)
  loop
    perform set_config('request.jwt.claims', json_build_object('sub', v_caso.usuario)::text, true);
    set local role authenticated;
    select count(*) into v_n from public.tarefas;
    if v_n <> v_caso.tarefas then
      raise exception '% leu % tarefa(s), esperado %', v_caso.papel, v_n, v_caso.tarefas;
    end if;
    select count(*) into v_n
      from public.estoque_posicao e join public.posicoes_estoque p on p.id = e.posicao_id;
    if v_n <> v_caso.saldos then
      raise exception '% leu % saldo(s), esperado %', v_caso.papel, v_n, v_caso.saldos;
    end if;
    reset role;
  end loop;

  -- Metas e regras de alerta: as telas abrem para admin e supervisor; so admin altera.
  insert into public.metas_kpi (nome, tipo, metrica, valor_meta, tenant_id)
    values ('Meta teste', 'producao', 'teste', 90, v_t), ('Meta alheia', 'producao', 'teste', 90, v_outra);
  insert into public.alertas_config (tipo, tenant_id)
    values ((enum_range(null::public.tipo_alerta))[1], v_t);
  for v_caso in
    select * from (values (v_sup, 'supervisor', 1), (v_op, 'operador', 0)) as c(usuario, papel, linhas)
  loop
    perform set_config('request.jwt.claims', json_build_object('sub', v_caso.usuario)::text, true);
    set local role authenticated;
    select count(*) into v_n from public.metas_kpi;
    if v_n <> v_caso.linhas then
      raise exception '% leu % meta(s), esperado %', v_caso.papel, v_n, v_caso.linhas;
    end if;
    select count(*) into v_n from public.alertas_config;
    if v_n <> v_caso.linhas then
      raise exception '% leu % regra(s) de alerta, esperado %', v_caso.papel, v_n, v_caso.linhas;
    end if;
    update public.metas_kpi set valor_meta = 1;
    get diagnostics v_n = row_count;
    if v_n <> 0 then raise exception '% alterou meta', v_caso.papel; end if;
    reset role;
  end loop;

  -- Leitura aberta nao abre escrita: o operador mexe na tarefa dele e em mais nada.
  perform set_config('request.jwt.claims', json_build_object('sub', v_op)::text, true);
  set local role authenticated;
  update public.tarefas set observacoes = 'peguei' where id in (v_minha, v_livre);
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'operador alterou % tarefa(s), esperado so a dele', v_n; end if;
  update public.estoque_posicao set quantidade = 99;
  get diagnostics v_n = row_count;
  if v_n <> 0 then raise exception 'operador alterou saldo direto na tabela'; end if;
  reset role;
end $$;
rollback;
\echo OK operador_le_o_proprio_trabalho
