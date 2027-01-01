-- E711: compra emitida vira linha em "O que vai chegar" com a data prevista, o reenvio
-- da mesma OC atualiza a mesma linha e o recebimento tira a linha sem apagar o registro.
-- Roda em banco DESCARTAVEL, depois do replay das migrations:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/sql/previsao_chegada_e711.sql
\set ON_ERROR_STOP on

-- Helper do ensaio: levanta excecao quando falha (mesmo padrao dos outros testes).
create or replace function public.ok(n int, descricao text, condicao boolean) returns void
language plpgsql as $f$
begin
  if condicao then raise notice 'OK [%] %', n, descricao;
  else raise exception 'FALHOU [%] %', n, descricao; end if;
end
$f$;

create or replace function pg_temp.como(p_user uuid, p_tenant uuid) returns void
language plpgsql as $f$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', p_user, 'role', 'authenticated', 'tenant_id', p_tenant)::text, false);
end
$f$;

-- Fixtures: dois tenants, operador e admin do A, SKU de cada tenant.
insert into public.tenants (id, nome, slug, plano)
values ('e7110000-0000-0000-0000-0000000000a1', 'Ensaio E711 A', 'ensaio-e711-a', 'free'),
       ('e7110000-0000-0000-0000-0000000000b2', 'Ensaio E711 B', 'ensaio-e711-b', 'free')
on conflict (id) do nothing;

insert into auth.users (id, email) values
  ('e7110000-0000-0000-0000-000000000001', 'e711-operador@invalid'),
  ('e7110000-0000-0000-0000-000000000002', 'e711-admin@invalid'),
  ('e7110000-0000-0000-0000-000000000003', 'e711-sem-papel@invalid')
on conflict (id) do nothing;

insert into public.profiles (id, nome, email) values
  ('e7110000-0000-0000-0000-000000000001', 'Operador E711', 'e711-operador@invalid'),
  ('e7110000-0000-0000-0000-000000000002', 'Admin E711', 'e711-admin@invalid'),
  ('e7110000-0000-0000-0000-000000000003', 'Sem papel E711', 'e711-sem-papel@invalid')
on conflict (id) do nothing;

-- rastreamento_historico.operador_id tem FK para profiles: o profile e a condicao.
insert into public.user_roles (user_id, role, tenant_id) values
  ('e7110000-0000-0000-0000-000000000001', 'operador', 'e7110000-0000-0000-0000-0000000000a1'),
  ('e7110000-0000-0000-0000-000000000002', 'admin',    'e7110000-0000-0000-0000-0000000000a1')
on conflict do nothing;

insert into public.tenant_members (tenant_id, user_id, papel) values
  ('e7110000-0000-0000-0000-0000000000a1', 'e7110000-0000-0000-0000-000000000001', 'member'),
  ('e7110000-0000-0000-0000-0000000000a1', 'e7110000-0000-0000-0000-000000000002', 'admin')
on conflict do nothing;

insert into public.produtos (id, sku, nome, tenant_id) values
  ('e7110000-0000-0000-0000-0000000000c1', 'SKU-E711-01', 'Produto E711 A', 'e7110000-0000-0000-0000-0000000000a1'),
  ('e7110000-0000-0000-0000-0000000000c2', 'SKU-E711-02', 'Produto E711 B', 'e7110000-0000-0000-0000-0000000000b2')
on conflict (id) do nothing;

-- Limpeza de execucao anterior (o teste pode rodar mais de uma vez no mesmo banco).
delete from public.evento_inbox_erros where evento_id::text like 'e711%';
delete from public.evento_inbox where evento_id::text like 'e711%';
delete from public.rastreamento_historico where lote_id in (
  select id from public.lotes where supply_pedido_compra_id like 'E711-OC-%');
delete from public.lotes where supply_pedido_compra_id like 'E711-OC-%';

-- 1. Normal: compra emitida com data vira uma linha com a data certa, dia exato.
select public.eventos_receber('e7110000-0000-0000-0000-0000e7110001', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"E711-OC-1","singu_fornecedor_id":"forn-e711"}'::jsonb,
  '{"numero":"E711-OC-1","fornecedor_nome":"Fornecedor E711",
    "itens":[{"champions_item_id":"I1","champions_pedido_id":"P1","quantidade":5,"sku":"SKU-E711-01","previsao_chegada":"2027-01-10"}]}'::jsonb);

select ok(1, 'compra emitida aparece com a data prevista, dia exato (2027-01-10)',
  (select count(*) = 1 from public.lotes
    where supply_pedido_compra_id = 'E711-OC-1'
      and previsao_chegada = date '2027-01-10'
      and status = 'aguardando'
      and quantidade_pedida = 5
      and tenant_id = 'e7110000-0000-0000-0000-0000000000a1'));

select ok(2, 'a linha gerada e unica para a OC e o evento foi processado',
  (select processado_em is not null from public.evento_inbox where evento_id = 'e7110000-0000-0000-0000-0000e7110001')
  and (select count(*) = 1 from public.lotes where supply_pedido_compra_id = 'E711-OC-1'));

-- 3. Repetido: o mesmo evento de novo nao cria linha nem duplica.
select public.eventos_receber('e7110000-0000-0000-0000-0000e7110001', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"E711-OC-1","singu_fornecedor_id":"forn-e711"}'::jsonb,
  '{"numero":"E711-OC-1","itens":[{"champions_item_id":"I1","champions_pedido_id":"P1","quantidade":5,"sku":"SKU-E711-01","previsao_chegada":"2027-01-10"}]}'::jsonb);
select public.eventos_reprocessar_entrada('e7110000-0000-0000-0000-0000e7110001');
select ok(3, 'evento repetido nao duplica a linha',
  (select count(*) = 1 from public.lotes where supply_pedido_compra_id = 'E711-OC-1'));

-- 4. Mudanca de data: o Supply reenvia a mesma OC com data nova (evento novo).
select public.eventos_receber('e7110000-0000-0000-0000-0000e7110002', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"E711-OC-1","singu_fornecedor_id":"forn-e711"}'::jsonb,
  '{"numero":"E711-OC-1","itens":[{"champions_item_id":"I1","champions_pedido_id":"P1","quantidade":5,"sku":"SKU-E711-01","previsao_chegada":"2027-01-20"}]}'::jsonb);
select ok(4, 'reenvio com data nova atualiza a MESMA linha (contagem igual, data nova)',
  (select count(*) = 1 from public.lotes where supply_pedido_compra_id = 'E711-OC-1')
  and (select previsao_chegada = date '2027-01-20' from public.lotes where supply_pedido_compra_id = 'E711-OC-1'));

-- 5. Limite, virada do ano: carimbo de hora com fuso vira o dia local.
select public.eventos_receber('e7110000-0000-0000-0000-0000e7110003', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"E711-OC-VIRADA","singu_fornecedor_id":"forn-e711"}'::jsonb,
  '{"numero":"E711-OC-VIRADA","itens":[{"champions_item_id":"I9","champions_pedido_id":"P9","quantidade":2,"sku":"SKU-E711-01","previsao_chegada":"2026-12-31T23:30:00-03:00"}]}'::jsonb);
select ok(5, 'carimbo 31/12 23:30 -03:00 fica no dia 31/12',
  (select previsao_chegada = date '2026-12-31' from public.lotes where supply_pedido_compra_id = 'E711-OC-VIRADA'));

-- 6. Sem data: recusa o evento com motivo, sem criar linha e sem sumir calado.
select public.eventos_receber('e7110000-0000-0000-0000-0000e7110004', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"E711-OC-SEMDATA","singu_fornecedor_id":"forn-e711"}'::jsonb,
  '{"numero":"E711-OC-SEMDATA","itens":[{"champions_item_id":"I7","champions_pedido_id":"P7","quantidade":1,"sku":"SKU-E711-01"}]}'::jsonb);
select ok(6, 'compra sem previsao nao inventa data: falha registrada com motivo',
  (select count(*) = 0 from public.lotes where supply_pedido_compra_id = 'E711-OC-SEMDATA')
  and (select erro like '%sem previsao_chegada%' from public.evento_inbox_erros
        where evento_id = 'e7110000-0000-0000-0000-0000e7110004'));

-- 7. Erro: evento sem identificador da compra nao cria linha e deixa o motivo.
select public.eventos_receber('e7110000-0000-0000-0000-0000e7110005', 'compra.emitida', 'promo_supply', now(),
  '{"singu_fornecedor_id":"forn-e711"}'::jsonb,
  '{"numero":"E711-OC-SEMID","itens":[{"champions_item_id":"I8","champions_pedido_id":"P8","quantidade":1,"sku":"SKU-E711-01","previsao_chegada":"2027-02-01"}]}'::jsonb);
select ok(7, 'evento sem id da compra: sem linha e erro aberto com motivo',
  (select count(*) = 0 from public.lotes where pedido_compra = 'E711-OC-SEMID')
  and (select erro like '%supply_pedido_compra_id%' from public.evento_inbox_erros
        where evento_id = 'e7110000-0000-0000-0000-0000e7110005'));

-- 8. Parcial: um item recebido, o outro continua previsto, cada um na sua linha.
select public.eventos_receber('e7110000-0000-0000-0000-0000e7110006', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"E711-OC-2","singu_fornecedor_id":"forn-e711"}'::jsonb,
  '{"numero":"E711-OC-2","itens":[
     {"champions_item_id":"I21","champions_pedido_id":"P2","quantidade":2,"sku":"SKU-E711-01","previsao_chegada":"2027-03-01"},
     {"champions_item_id":"I22","champions_pedido_id":"P2","quantidade":3,"sku":"SKU-E711-01","previsao_chegada":"2027-03-01"}]}'::jsonb);
update public.lotes set status = 'recebido' where supply_pedido_compra_id = 'E711-OC-2' and champions_item_id = 'I21';
select ok(8, 'dois itens: um recebido sai da lista, o outro continua previsto',
  (select count(*) = 1 from public.lotes
    where supply_pedido_compra_id = 'E711-OC-2' and status in ('aguardando', 'em_transito') and champions_item_id = 'I22')
  and (select count(*) = 2 from public.lotes where supply_pedido_compra_id = 'E711-OC-2'));

-- 9. Recebimento: a compra recebida sai da lista e o registro continua no banco.
update public.lotes set status = 'recebido' where supply_pedido_compra_id = 'E711-OC-1';
select ok(9, 'recebida sai da lista do que vai chegar e o registro permanece',
  (select count(*) = 0 from public.lotes
    where supply_pedido_compra_id = 'E711-OC-1' and status in ('aguardando', 'em_transito'))
  and (select count(*) = 1 from public.lotes where supply_pedido_compra_id = 'E711-OC-1'));

-- 10. Fora de ordem: emissao reenviada depois do recebimento nao volta a lista.
select public.eventos_receber('e7110000-0000-0000-0000-0000e7110007', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"E711-OC-1","singu_fornecedor_id":"forn-e711"}'::jsonb,
  '{"numero":"E711-OC-1","itens":[{"champions_item_id":"I1","champions_pedido_id":"P1","quantidade":5,"sku":"SKU-E711-01","previsao_chegada":"2027-02-01"}]}'::jsonb);
select ok(10, 'evento reenviado apos o recebimento nao devolve a compra a lista',
  (select count(*) = 0 from public.lotes
    where supply_pedido_compra_id = 'E711-OC-1' and status in ('aguardando', 'em_transito'))
  and (select count(*) = 1 from public.lotes where supply_pedido_compra_id = 'E711-OC-1'));

-- 11. Mudar a data pela tela: a Coordenacao muda a previsao com motivo, com rastro.
update public.lotes set status = 'aguardando' where supply_pedido_compra_id = 'E711-OC-1';
select pg_temp.como('e7110000-0000-0000-0000-000000000001', 'e7110000-0000-0000-0000-0000000000a1');
create temp table e711_volta as
select public.atualizar_previsao_chegada(
          (select id from public.lotes where supply_pedido_compra_id = 'E711-OC-1'),
          date '2027-01-25', 'fornecedor atrasou') as res;

select ok(11, 'mudar a data: atualiza e devolve de/para',
  (select res ->> 'resultado' = 'atualizada' and res ->> 'de' = '2027-01-20' and res ->> 'para' = '2027-01-25'
     from e711_volta)
  and (select previsao_chegada = date '2027-01-25' from public.lotes where supply_pedido_compra_id = 'E711-OC-1'));

select ok(12, 'mudar a data deixa rastro no historico (de/para e motivo)',
  exists (select 1 from public.rastreamento_historico h
           join public.lotes l on l.id = h.lote_id
          where l.supply_pedido_compra_id = 'E711-OC-1'
            and h.tipo_evento = 'ajuste_estoque'
            and h.detalhes ->> 'campo' = 'previsao_chegada'
            and h.detalhes ->> 'de' = '2027-01-20'
            and h.detalhes ->> 'para' = '2027-01-25'
            and h.detalhes ->> 'motivo' = 'fornecedor atrasou'
            and h.operador_id = 'e7110000-0000-0000-0000-000000000001'));

-- Tentativa que deve ser recusada: devolve a mensagem do banco, ou NULL se passou.
create or replace function pg_temp.recusa(p_lote uuid, p_data date, p_motivo text) returns text
language plpgsql as $f$
begin
  perform public.atualizar_previsao_chegada(p_lote, p_data, p_motivo);
  return 'NAO RECUSOU';
exception when others then
  return sqlerrm;
end
$f$;

select ok(13, 'mesma data de novo devolve sem_mudanca',
  (select public.atualizar_previsao_chegada(
            (select id from public.lotes where supply_pedido_compra_id = 'E711-OC-1'),
            date '2027-01-25', 'conferencia')
   ) ->> 'resultado' = 'sem_mudanca');

select ok(14, 'mudar a data sem motivo e recusado, com mensagem',
  (select pg_temp.recusa((select id from public.lotes where supply_pedido_compra_id = 'E711-OC-1'),
                         date '2027-01-28', '   ')) like '%por que%');

-- 15. Sem permissao: usuario de outra unidade nao muda, e o banco recusa.
select pg_temp.como('e7110000-0000-0000-0000-000000000001', 'e7110000-0000-0000-0000-0000000000b2');
select ok(15, 'usuario de outra unidade nao muda a data (banco recusa)',
  (select pg_temp.recusa((select id from public.lotes where supply_pedido_compra_id = 'E711-OC-1'),
                         date '2027-01-29', 'outra unidade')) like '%outra unidade%'
  and (select previsao_chegada = date '2027-01-25' from public.lotes where supply_pedido_compra_id = 'E711-OC-1'));

-- 16. Sem papel: autenticado sem papel de estoque nao muda.
select pg_temp.como('e7110000-0000-0000-0000-000000000003', 'e7110000-0000-0000-0000-0000000000a1');
select ok(16, 'usuario sem papel nao muda a data (banco recusa)',
  (select pg_temp.recusa((select id from public.lotes where supply_pedido_compra_id = 'E711-OC-1'),
                         date '2027-01-30', 'sem papel')) like '%sem papel%');

-- 17. Lote ja recebido nao muda de data pela tela.
select pg_temp.como('e7110000-0000-0000-0000-000000000001', 'e7110000-0000-0000-0000-0000000000a1');
select ok(17, 'lote ja recebido nao muda de data pela tela',
  (select pg_temp.recusa((select id from public.lotes where supply_pedido_compra_id = 'E711-OC-2' and champions_item_id = 'I21'),
                         date '2027-02-15', 'ja chegou')) like '%já chegou%');

-- 18. Compra de estoque (item sem id do Champions, E265) tambem entra na lista com data.
select public.eventos_receber('e7110000-0000-0000-0000-0000e7110008', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"E711-OC-ESTOQUE","singu_fornecedor_id":"forn-e711"}'::jsonb,
  '{"numero":"E711-OC-ESTOQUE","itens":[{"supply_pedido_item_id":"S1","quantidade":4,"sku":"SKU-E711-01","previsao_chegada":"2027-04-05"}]}'::jsonb);
select ok(18, 'compra de estoque (sem id do Champions) entra com a data da E265 preservada',
  (select count(*) = 1 from public.lotes
    where supply_pedido_compra_id = 'E711-OC-ESTOQUE'
      and champions_item_id is null
      and supply_pedido_item_id = 'S1'
      and previsao_chegada = date '2027-04-05'));

select public.eventos_receber('e7110000-0000-0000-0000-0000e7110009', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"E711-OC-ESTOQUE","singu_fornecedor_id":"forn-e711"}'::jsonb,
  '{"numero":"E711-OC-ESTOQUE","itens":[{"supply_pedido_item_id":"S1","quantidade":4,"sku":"SKU-E711-01","previsao_chegada":"2027-04-12"}]}'::jsonb);
select ok(19, 'reenvio da compra de estoque atualiza a mesma linha (sem duplicar)',
  (select count(*) = 1 from public.lotes where supply_pedido_compra_id = 'E711-OC-ESTOQUE')
  and (select previsao_chegada = date '2027-04-12' from public.lotes where supply_pedido_compra_id = 'E711-OC-ESTOQUE'));

-- 20. Outra unidade: a RLS esconde o lote do A para quem esta logado no B.
-- O psql roda como postgres (superusuario, ignora RLS); aqui a consulta roda
-- como o papel authenticated, que e o papel do usuario logado no sistema.
begin;
select pg_temp.como('e7110000-0000-0000-0000-000000000001', 'e7110000-0000-0000-0000-0000000000b2');
set local role authenticated;
select ok(20, 'lote do outro tenant nao aparece para o usuario do B',
  (select count(*) = 0 from public.lotes where supply_pedido_compra_id = 'E711-OC-ESTOQUE'));
commit;
reset request.jwt.claims;

-- 21. A funcao que cria/atualiza lote previsto e de servico (edge, service_role):
-- usuario logado comum nao chama, com ou sem papel. Quem muda previsao pela tela
-- e atualizar_previsao_chegada, que confere sessao, unidade, papel e motivo.
select ok(21, 'lote_previsto_de_compra_emitida nao e chamavel por authenticated nem anon',
  has_function_privilege('authenticated', 'public.lote_previsto_de_compra_emitida(jsonb, jsonb)', 'EXECUTE') = false
  and has_function_privilege('anon', 'public.lote_previsto_de_compra_emitida(jsonb, jsonb)', 'EXECUTE') = false
  and has_function_privilege('service_role', 'public.lote_previsto_de_compra_emitida(jsonb, jsonb)', 'EXECUTE') = true);
select ok(22, 'atualizar_previsao_chegada continua chamavel por authenticated (confere dentro)',
  has_function_privilege('authenticated', 'public.atualizar_previsao_chegada(uuid, date, text)', 'EXECUTE') = true);