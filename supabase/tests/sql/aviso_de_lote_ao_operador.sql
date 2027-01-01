-- Prova do aviso de lote dirigido ao operador (20270126000000). Banco DESCARTAVEL.
\set ON_ERROR_STOP on

-- Limpa o que possa existir das fixtures e cria tres usuarios: operador da filial A,
-- operador da filial B e supervisor sem filial.
insert into public.profiles (id, nome, email, warehouse_id) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Op A', 'opa@invalid', 'aaaaaaaa-1111-1111-1111-111111111111'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'Op B', 'opb@invalid', 'aaaaaaaa-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000003', 'Sup',  'sup@invalid', null)
on conflict (id) do update set warehouse_id = excluded.warehouse_id;

insert into public.user_roles (user_id, role, tenant_id) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'operador',   '11111111-1111-1111-1111-111111111111'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'operador',   '11111111-1111-1111-1111-111111111111'),
  ('aaaaaaaa-0000-0000-0000-000000000003', 'supervisor', '11111111-1111-1111-1111-111111111111')
on conflict do nothing;

-- 1) Lote recebido, sem destinatario semantico ainda.
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual, status, tenant_id, warehouse_id)
values ('bbbbbbbb-0000-0000-0000-000000000001', '33333333-3333-3333-3333-333333333333', 'L-NOTIF-1', 5, 5, 'aguardando',
        '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-1111-1111-1111-111111111111')
on conflict (id) do nothing;

delete from public.notificacoes where referencia_id = 'bbbbbbbb-0000-0000-0000-000000000001';
update public.lotes set status = 'recebido' where id = 'bbbbbbbb-0000-0000-0000-000000000001';

select ok(1, 'lote recebido avisa o operador da filial',
  exists (select 1 from public.notificacoes
           where referencia_id = 'bbbbbbbb-0000-0000-0000-000000000001'
             and user_id = 'aaaaaaaa-0000-0000-0000-000000000001'));

select ok(2, 'lote recebido nao avisa operador de outra filial',
  not exists (select 1 from public.notificacoes
               where referencia_id = 'bbbbbbbb-0000-0000-0000-000000000001'
                 and user_id = 'aaaaaaaa-0000-0000-0000-000000000002'));

select ok(3, 'lote recebido avisa o supervisor sem filial',
  exists (select 1 from public.notificacoes
           where referencia_id = 'bbbbbbbb-0000-0000-0000-000000000001'
             and user_id = 'aaaaaaaa-0000-0000-0000-000000000003'));

-- 4) Conferido por um usuario especifico: o aviso vai para ele.
delete from public.notificacoes where referencia_id = 'bbbbbbbb-0000-0000-0000-000000000001';
update public.lotes set status = 'conferido', conferido_por = 'aaaaaaaa-0000-0000-0000-000000000002'
 where id = 'bbbbbbbb-0000-0000-0000-000000000001';

select ok(4, 'conferido avisa quem conferiu',
  (select count(*) = 1 and bool_and(user_id = 'aaaaaaaa-0000-0000-0000-000000000002')
     from public.notificacoes where referencia_id = 'bbbbbbbb-0000-0000-0000-000000000001'));

-- 5) Aviso geral nao e mais produzido quando existe destinatario (regressao: operador voltar a nao ver).
select ok(5, 'sem linha de aviso geral quando ha destinatario',
  not exists (select 1 from public.notificacoes
               where referencia_id = 'bbbbbbbb-0000-0000-0000-000000000001' and user_id is null));

-- 6) Sem destinatario aplicavel (filial sem operador/supervisor) cai no aviso geral.
delete from public.notificacoes where referencia_id = 'bbbbbbbb-0000-0000-0000-000000000002';
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual, status, tenant_id, warehouse_id)
values ('bbbbbbbb-0000-0000-0000-000000000002', '33333333-3333-3333-3333-333333333333', 'L-NOTIF-2', 5, 5, 'aguardando',
        '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-3333-3333-3333-333333333333')
on conflict (id) do nothing;
update public.lotes set status = 'recebido' where id = 'bbbbbbbb-0000-0000-0000-000000000002';

select ok(6, 'filial sem gente cai no aviso geral',
  (select count(*) = 1 and bool_and(user_id is null) from public.notificacoes
    where referencia_id = 'bbbbbbbb-0000-0000-0000-000000000002'));

-- 7) Usuario logado nao executa a funcao de destinatarios.
select ok(7, 'authenticated nao executa notificar_destinatarios_do_lote',
  not has_function_privilege('authenticated', 'public.notificar_destinatarios_do_lote(uuid, uuid, public.app_role[])', 'execute')
  and not has_function_privilege('anon', 'public.notificar_destinatarios_do_lote(uuid, uuid, public.app_role[])', 'execute'));

\echo 'PROVA DE aviso_de_lote_ao_operador: 7/7'
