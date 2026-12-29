-- pedido.formalizado (20270105310000): o aviso do Champions vira uma linha em pedidos_esperados, e so.
-- Roda sobre o banco com todas as migrations (psql -v ON_ERROR_STOP=1 -Atq -f ...). Dado simulado; desfaz tudo no fim.
-- Saida: "ok   ..." por caso que passou e "FALHA ..." por caso que nao passou.
begin;
insert into public.tenants (nome, slug, plano) values ('Prova', 'default', 'pro') on conflict (slug) do nothing;
insert into public.tenants (id, nome, slug, plano) values ('99999999-0000-4000-8000-000000000002', 'Outra', 'prova-outra', 'pro');
insert into auth.users (id, email, raw_user_meta_data) values
  ('99999999-0000-4000-8000-00000000000a', 'daqui@prova.invalid', '{"nome":"Daqui"}'),
  ('99999999-0000-4000-8000-00000000000b', 'defora@prova.invalid', '{"nome":"De fora"}');
delete from public.tenant_members where user_id::text like '99999999-0000-4000-8000-00000000000_';
insert into public.tenant_members (tenant_id, user_id, papel) values
  (public.default_tenant_id(), '99999999-0000-4000-8000-00000000000a', 'member'),
  ('99999999-0000-4000-8000-000000000002', '99999999-0000-4000-8000-00000000000b', 'member');

create function pg_temp.ok(caso text, passou boolean, obs text default null) returns text language sql as
$$ select case when coalesce(passou, false) then 'ok   ' else 'FALHA ' end || caso || coalesce(' :: ' || obs, '') $$;
create function pg_temp.dados(numero text, prazo text default '2027-02-10', itens jsonb default null) returns jsonb language sql as $$
  select jsonb_build_object('numero', numero, 'formalizado_em', '2026-12-29T14:00:00-03:00', 'meio', 'email_link', 'tipo', 'padrao',
    'valor_total', 1500, 'cliente', jsonb_build_object('razao_social', 'TESTE Ltda', 'cnpj', '00000000000000'),
    'prazo', jsonb_build_object('entrega_prometida_ate', prazo, 'prioridade', 'normal'),
    'entregas', '[{"entrega_ref":"1","logradouro":"Rua","numero":"1","bairro":"B","cidade":"C","uf":"SP","cep":"01000000"}]'::jsonb,
    'itens', coalesce(itens, '[{"champions_item_id":"I1","gifts_produto_id":"G1","nome":"Garrafa","sku":"GAR-1","cor":"azul","fornecimento":"liso","quantidade":100,"valor_unitario":10,"valor_total":1000},
      {"champions_item_id":"I2","gifts_produto_id":"G2","nome":"Caneca","fornecimento":"fabricado","gravacao_externa":true,"quantidade":50,"valor_unitario":10}]'::jsonb)) $$;
-- Entra pela caixa de entrada, como na producao: o gatilho da caixa ja processa. Diz se foi aceito ou o erro.
create function pg_temp.chega(ev uuid, pedido text, dados jsonb, origem text default 'promo_champions', quando timestamptz default '2026-12-29 14:00-03')
returns text language plpgsql as $$
declare e text;
begin
  insert into public.evento_inbox (evento_id, tipo, origem, ocorrido_em, ids, dados)
  values (ev, 'pedido.formalizado', origem, quando, jsonb_strip_nulls(jsonb_build_object('champions_pedido_id', pedido, 'singu_empresa_id', 'E1')), dados)
  on conflict (evento_id) do nothing;
  perform public.evento_inbox_processar(ev);
  select x.erro into e from public.evento_inbox_erros x where x.evento_id = ev and x.resolvido_em is null;
  return coalesce('ERRO ' || e, 'aceito');
end $$;
create function pg_temp.como(quem text, q text) returns text language plpgsql as $$
declare n bigint; r text;
begin
  perform set_config('request.jwt.claims', case quem when 'servidor' then '{"role":"service_role"}' when 'visitante' then '{"role":"anon"}'
    else json_build_object('sub', '99999999-0000-4000-8000-00000000000' || quem, 'role', 'authenticated')::text end, true);
  perform set_config('role', case quem when 'servidor' then 'service_role' when 'visitante' then 'anon' else 'authenticated' end, true);
  begin execute q; get diagnostics n = row_count; r := 'ok ' || n;
  exception when others then r := sqlstate; end;
  perform set_config('role', 'none', true); perform set_config('request.jwt.claims', '', true);
  return r;
end $$;
create temp table antes as select (select count(*) from public.lotes) lotes, (select count(*) from public.rastreamento_historico) movs,
  (select count(*) from public.outbox) saida;

select pg_temp.ok('aceita o pedido', x = 'aceito', x) from pg_temp.chega('99999999-1111-4000-8000-000000000001', 'P1', pg_temp.dados('TESTE-0001')) x;
select pg_temp.ok('guarda numero, prazo, itens e a marca de teste', count(*) = 1 and bool_and(numero = 'TESTE-0001' and entrega_prometida_ate = '2027-02-10' and jsonb_array_length(itens) = 2 and eh_teste))
  from public.pedidos_esperados where champions_pedido_id = 'P1';
select pg_temp.ok('nao guarda preco nem dado do cliente', to_jsonb(p)::text !~ 'valor|razao|cnpj|logradouro') from public.pedidos_esperados p where champions_pedido_id = 'P1';
select pg_temp.ok('o item vem inteiro no que o Estoque usa', p.itens -> 1 = '{"champions_item_id":"I2","gifts_produto_id":"G2","nome":"Caneca","fornecimento":"fabricado","gravacao_externa":true,"quantidade":50}'::jsonb, p.itens ->> 1)
  from public.pedidos_esperados p where champions_pedido_id = 'P1';
select pg_temp.ok('o aviso sai da fila', processado_em is not null and motivo is null) from public.evento_inbox where evento_id = '99999999-1111-4000-8000-000000000001';
create temp table foto as select * from public.pedidos_esperados where champions_pedido_id = 'P1';
select pg_temp.ok('o mesmo aviso de novo nao muda nada', x = 'aceito' and (select to_jsonb(f) from foto f) = (select to_jsonb(p) from public.pedidos_esperados p where champions_pedido_id = 'P1'), x)
  from pg_temp.chega('99999999-1111-4000-8000-000000000001', 'P1', pg_temp.dados('TESTE-0001')) x;
select pg_temp.ok('reprocessado a forca, diz que repetiu', r ->> 'resultado' = 'repetido', r::text)
  from public.registrar_pedido_formalizado('99999999-1111-4000-8000-000000000001', '2026-12-29 14:00-03', '{"champions_pedido_id":"P1"}', pg_temp.dados('TESTE-0001', '2030-01-01')) r;
select pg_temp.ok('aviso mais novo e aceito', x = 'aceito', x)
  from pg_temp.chega('99999999-1111-4000-8000-000000000002', 'P1', pg_temp.dados('TESTE-0001', '2027-03-01'), quando => '2026-12-30 09:00-03') x;
select pg_temp.ok('aviso atrasado e aceito', x = 'aceito', x)
  from pg_temp.chega('99999999-1111-4000-8000-000000000003', 'P1', pg_temp.dados('TESTE-0001', '2027-01-05'), quando => '2026-12-29 15:00-03') x;
select pg_temp.ok('continua uma linha so, com o prazo do aviso mais novo', count(*) = 1 and min(entrega_prometida_ate) = '2027-03-01') from public.pedidos_esperados where champions_pedido_id = 'P1';
select pg_temp.ok('aceita o nome curto da origem', x = 'aceito', x) from pg_temp.chega('99999999-1111-4000-8000-000000000004', 'P2', pg_temp.dados('10001'), 'champions') x;
select pg_temp.ok('pedido comum nao e marcado como teste', not eh_teste) from public.pedidos_esperados where champions_pedido_id = 'P2';

select pg_temp.ok('recusa outra origem', x like 'ERRO pedido.formalizado de origem não aceita: supply', x) from pg_temp.chega('99999999-1111-4000-8000-000000000011', 'R1', pg_temp.dados('TESTE-R'), 'supply') x;
select pg_temp.ok('recusa sem o pedido', x like 'ERRO %sem champions_pedido_id', x) from pg_temp.chega('99999999-1111-4000-8000-000000000012', null, pg_temp.dados('TESTE-R')) x;
select pg_temp.ok('recusa sem numero', x like 'ERRO %sem número', x) from pg_temp.chega('99999999-1111-4000-8000-000000000013', 'R3', pg_temp.dados(' ')) x;
select pg_temp.ok('recusa data que nao existe', x like 'ERRO %prazo de entrega inválido: 2027-02-31', x) from pg_temp.chega('99999999-1111-4000-8000-000000000014', 'R4', pg_temp.dados('TESTE-R', '2027-02-31')) x;
select pg_temp.ok('recusa sem prazo', x like 'ERRO %prazo de entrega inválido: (vazio)', x) from pg_temp.chega('99999999-1111-4000-8000-000000000015', 'R5', pg_temp.dados('TESTE-R') - 'prazo') x;
select pg_temp.ok('recusa a versao 1, que nao tem itens', x like 'ERRO %sem itens', x) from pg_temp.chega('99999999-1111-4000-8000-000000000016', 'R6', pg_temp.dados('TESTE-R') - 'itens') x;
select pg_temp.ok('recusa lista vazia', x like 'ERRO %sem itens', x) from pg_temp.chega('99999999-1111-4000-8000-000000000017', 'R7', pg_temp.dados('TESTE-R', itens => '[]')) x;
select pg_temp.ok('recusa item sem id e diz qual', x like 'ERRO %item 2 sem champions_item_id%', x)
  from pg_temp.chega('99999999-1111-4000-8000-000000000018', 'R8', pg_temp.dados('TESTE-R', itens => '[{"champions_item_id":"A","quantidade":1},{"quantidade":1}]')) x;
select pg_temp.ok('recusa quantidade ' || q, x like 'ERRO %item 1 sem champions_item_id ou com quantidade inválida', x)
  from (values (21, '0'), (22, '-5'), (23, '"dez"'), (24, 'null')) v(n, q),
       lateral pg_temp.chega(('99999999-1111-4000-8000-0000000000' || n)::uuid, 'R' || n, pg_temp.dados('TESTE-R', itens => ('[{"champions_item_id":"A","quantidade":' || q || '}]')::jsonb)) x;
select pg_temp.ok('nenhum recusado virou linha', count(*) = 0) from public.pedidos_esperados where champions_pedido_id like 'R%';
select pg_temp.ok('e todos ficaram guardados, com erro aberto', count(*) = 12, count(*)::text)
  from public.evento_inbox i join public.evento_inbox_erros e using (evento_id) where i.evento_id::text like '99999999-1111-%' and i.processado_em is null and e.resolvido_em is null;

select pg_temp.ok('nao cria lote, movimento nem aviso de saida', a.lotes = (select count(*) from public.lotes) and a.movs = (select count(*) from public.rastreamento_historico)
  and a.saida = (select count(*) from public.outbox)) from antes a;

select pg_temp.ok('quem e da empresa ve', x = 'ok 2', x) from pg_temp.como('a', 'select 1 from public.pedidos_esperados') x;
select pg_temp.ok('quem e de outra empresa nao ve', x = 'ok 0', x) from pg_temp.como('b', 'select 1 from public.pedidos_esperados') x;
select pg_temp.ok('visitante nao le', x = '42501', x) from pg_temp.como('visitante', 'select 1 from public.pedidos_esperados') x;
select pg_temp.ok(quem || ' nao ' || oque, x = '42501', x)
  from (values ('a'), ('servidor')) p(quem),
       (values ('grava', $q$insert into public.pedidos_esperados (tenant_id, champions_pedido_id, numero, entrega_prometida_ate, itens, evento_id, ocorrido_em) values (public.default_tenant_id(), 'X', 'X', '2027-01-01', '[]', gen_random_uuid(), now())$q$),
               ('altera', $q$update public.pedidos_esperados set numero = 'X'$q$), ('apaga', $q$delete from public.pedidos_esperados$q$),
               ('chama a funcao', $q$select public.registrar_pedido_formalizado(gen_random_uuid(), now(), '{}', '{}')$q$)) a(oque, q),
       lateral pg_temp.como(p.quem, a.q) x;

-- O que ja funcionava segue igual.
insert into public.evento_inbox (evento_id, tipo, origem, ids, dados) values ('99999999-1111-4000-8000-000000000031', 'kit.rota.teste', 'x', '{}', '{}'),
  ('99999999-1111-4000-8000-000000000032', 'compra.emitida', 'promo_champions', '{}', '{}');
select pg_temp.ok('o teste de rota segue igual', processado_em is not null) from public.evento_inbox where evento_id = '99999999-1111-4000-8000-000000000031';
select pg_temp.ok('e o tratador responde como antes', r ->> 'resultado' = 'teste_de_rota', r::text) from public.eventos_tratador_do_sistema('99999999-1111-4000-8000-000000000031') r;
select pg_temp.ok('a compra segue so do Supply', erro like 'compra.emitida de origem não aceita%', erro)
  from (select public.evento_inbox_processar('99999999-1111-4000-8000-000000000032')) p, public.evento_inbox_erros where evento_id = '99999999-1111-4000-8000-000000000032';
rollback;
