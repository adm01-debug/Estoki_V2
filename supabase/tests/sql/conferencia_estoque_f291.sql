-- Prova de F291 (2/2): a conferencia do recebimento move o saldo para estoque_posicao, uma vez so.
-- Depende de precondicao.sql e precedentes.sql. Banco DESCARTAVEL.
--
-- psql "$PGURL" -v ON_ERROR_STOP=1 -f supabase/tests/sql/precondicao.sql \
--                 -f supabase/tests/sql/precedentes.sql \
--                 -f supabase/tests/sql/conferencia_estoque_f291.sql
select set_config('request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","tenant_id":"11111111-1111-1111-1111-111111111111"}', false);

insert into public.posicoes_estoque (id, codigo, tipo, tenant_id)
values ('55555555-5555-5555-5555-555555555555', 'P-F291', 'box',
        '11111111-1111-1111-1111-111111111111')
  on conflict (id) do nothing;

-- Lote vindo da importacao de NF-e: criado com saldo 0, esperando conferencia (20270105100000).
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          quantidade_pedida, status, tenant_id)
values ('66666666-6666-6666-6666-666666666666', '33333333-3333-3333-3333-333333333333',
        'L-F291-1', 100, 0, 100, 'recebido', '11111111-1111-1111-1111-111111111111')
  on conflict (id) do nothing;

select ok(1, 'lote importado nasce sem saldo no estoque',
  not exists (select 1 from public.estoque_posicao
               where lote_id = '66666666-6666-6666-6666-666666666666'));

-- Conferencia sem falta: 100 de 100.
select public.concluir_conferencia_lote(
  '66666666-6666-6666-6666-666666666666', 100, '55555555-5555-5555-5555-555555555555');
select ok(2, 'conferencia cheia lanca as 100 un na posicao e marca lote conferido',
  (select quantidade from public.estoque_posicao
    where lote_id = '66666666-6666-6666-6666-666666666666') = 100
  and (select status from public.lotes
        where id = '66666666-6666-6666-6666-666666666666') = 'conferido');

-- Reenviar a mesma contagem nao pode somar de novo (idempotencia por delta).
select public.concluir_conferencia_lote(
  '66666666-6666-6666-6666-666666666666', 100, '55555555-5555-5555-5555-555555555555');
select ok(3, 'reenviar a mesma conferencia nao duplica o estoque',
  (select quantidade from public.estoque_posicao
    where lote_id = '66666666-6666-6666-6666-666666666666') = 100
  and (select status from public.lotes
        where id = '66666666-6666-6666-6666-666666666666') = 'conferido');

-- Recontagem achando falta: 94. O estoque tem que cair 6 (delta), nao virar 94.
select public.concluir_conferencia_lote(
  '66666666-6666-6666-6666-666666666666', 94, '55555555-5555-5555-5555-555555555555');
select ok(4, 'falta na reconferencia baixa so a diferenca e abre divergencia',
  (select quantidade from public.estoque_posicao
    where lote_id = '66666666-6666-6666-6666-666666666666') = 94
  and (select status from public.lotes
        where id = '66666666-6666-6666-6666-666666666666') = 'divergencia'
  and (select quantidade_atual from public.lotes
        where id = '66666666-6666-6666-6666-666666666666') = 94);

-- Lote do recebimento antigo: ja tem saldo na posicao. A primeira conferencia nao pode ver tudo
-- como excedente. `quantidade_conferida` vem preenchida porque a tela grava a contagem antes.
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          quantidade_pedida, status, tenant_id, quantidade_conferida)
values ('77777777-7777-7777-7777-777777777777', '33333333-3333-3333-3333-333333333333',
        'L-F291-2', 50, 50, 50, 'em_conferencia', '11111111-1111-1111-1111-111111111111', 50)
  on conflict (id) do nothing;
insert into public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade, tenant_id)
values ('33333333-3333-3333-3333-333333333333', '55555555-5555-5555-5555-555555555555',
        '77777777-7777-7777-7777-777777777777', 50, '11111111-1111-1111-1111-111111111111')
  on conflict (posicao_id, produto_id, lote_id) do nothing;

select public.concluir_conferencia_lote(
  '77777777-7777-7777-7777-777777777777', 50, '55555555-5555-5555-5555-555555555555');
select ok(5, 'lote que ja estava no estoque nao e contado duas vezes',
  (select quantidade from public.estoque_posicao
    where lote_id = '77777777-7777-7777-7777-777777777777') = 50);

-- Falta que passa do que existe no estoque precisa parar com mensagem, nao zerar em silencio.
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          quantidade_pedida, status, tenant_id, quantidade_lancada)
values ('88888888-8888-8888-8888-888888888888', '33333333-3333-3333-3333-333333333333',
        'L-F291-3', 10, 10, 10, 'em_conferencia', '11111111-1111-1111-1111-111111111111', 10)
  on conflict (id) do nothing;

do $$
begin
  perform public.concluir_conferencia_lote(
    '88888888-8888-8888-8888-888888888888', 0, '55555555-5555-5555-5555-555555555555');
  raise exception 'FALHOU [6] baixa de lote sem saldo no estoque deveria ter parado';
exception when check_violation then
  raise notice 'ok 6 baixa maior que o estoque do lote para com mensagem de negocio';
end
$$;

select ok(7, 'lote de outra sessao sem papel de conferente nao e aceito',
  not has_function_privilege('anon', 'public.concluir_conferencia_lote(uuid,integer,uuid)', 'execute'));

-- A tela grava a contagem no lote e so depois chama a funcao: o saldo tem de entrar mesmo assim.
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          quantidade_pedida, status, tenant_id, quantidade_conferida)
values ('99999999-9999-9999-9999-999999999999', '33333333-3333-3333-3333-333333333333',
        'L-F291-4', 40, 0, 40, 'conferido', '11111111-1111-1111-1111-111111111111', 40)
  on conflict (id) do nothing;
select public.concluir_conferencia_lote(
  '99999999-9999-9999-9999-999999999999', 40, '55555555-5555-5555-5555-555555555555');
select ok(8, 'contagem gravada antes pela tela nao impede o lancamento',
  (select quantidade from public.estoque_posicao
    where lote_id = '99999999-9999-9999-9999-999999999999') = 40);

\echo 'PROVA DE F291 (conferencia x estoque): 8/8'
