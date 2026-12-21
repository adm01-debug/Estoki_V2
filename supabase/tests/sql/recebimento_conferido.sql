-- Prova de `recebimento.conferido` (20261226100000). Depende de precondicao.sql e
-- precedentes.sql. Banco DESCARTAVEL.
select set_config('request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","tenant_id":"11111111-1111-1111-1111-111111111111"}', false);
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          quantidade_pedida, status, tenant_id, supply_pedido_compra_id,
                          champions_pedido_id, champions_item_id)
select ('99999999-0000-0000-0000-00000000000' || n)::uuid, '33333333-3333-3333-3333-333333333333',
       'L-RC-' || n, 5, 5, 5, 'em_conferencia', '11111111-1111-1111-1111-111111111111', oc, 'cp-rc', 'ci-rc-' || n
  from (values (1, 'oc-rc-1'), (2, 'oc-rc-1'), (3, 'oc-rc-1'), (4, 'oc-rc-2'), (5, null)) v(n, oc);

update public.lotes set status = 'conferido', data_conferencia = now(), volumes_conferencia = '[{"id":1},{"id":2}]'
 where id = '99999999-0000-0000-0000-000000000001';
select ok(1, 'OC com lote ainda aberto nao avisa',
  not exists (select 1 from public.outbox where tipo = 'recebimento.conferido'));

update public.lotes set status = 'divergencia', quantidade_atual = 3, data_conferencia = now(),
       volumes_conferencia = '[{"id":1}]' where id = '99999999-0000-0000-0000-000000000002';
update public.lotes set status = 'cancelado' where id = '99999999-0000-0000-0000-000000000003';
select ok(2, 'divergencia aberta segura o aviso',
  not exists (select 1 from public.outbox where tipo = 'recebimento.conferido'));

update public.lotes set status = 'conferido' where id = '99999999-0000-0000-0000-000000000002';
select ok(3, 'divergencia resolvida: um aviso, no contrato, so para o Finance',
  (select count(*) = 1
      and bool_and(o.ids = '{"supply_pedido_compra_id":"oc-rc-1","estoki_recebimento_id":"99999999-0000-0000-0000-000000000002","champions_pedido_id":"cp-rc"}'::jsonb)
      and bool_and(o.dados - 'conferido_em' = '{"com_divergencia":false,"volumes_recebidos":3}'::jsonb)
      and bool_and((o.dados ->> 'conferido_em')::timestamptz is not null)
      and bool_and((select array_agg(e.destino) from public.outbox_entregas e where e.evento_id = o.evento_id) = array['finance'])
     from public.outbox o where o.tipo = 'recebimento.conferido'));

update public.lotes set status = 'cancelado' where id = '99999999-0000-0000-0000-000000000004';
update public.lotes set status = 'conferido' where id = '99999999-0000-0000-0000-000000000005';
select ok(4, 'OC toda cancelada e lote sem OC nao avisam',
  (select count(*) from public.outbox where tipo = 'recebimento.conferido') = 1);

select ok(5, 'usuario logado nao executa a publicadora',
  not has_function_privilege('authenticated', 'public.publicar_recebimento_conferido(uuid)', 'execute')
  and not has_function_privilege('anon', 'public.publicar_recebimento_conferido(uuid)', 'execute'));
\echo 'PROVA DE recebimento.conferido: 5/5'
