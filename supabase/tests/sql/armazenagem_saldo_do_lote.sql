-- Prova da 20270105105000: guardar o material em outra posicao nao mexe no saldo do lote.
-- Depende de precondicao.sql e precedentes.sql. Banco DESCARTAVEL.
--
-- psql "$PGURL" -v ON_ERROR_STOP=1 -f supabase/tests/sql/precondicao.sql \
--                 -f supabase/tests/sql/precedentes.sql \
--                 -f supabase/tests/sql/armazenagem_saldo_do_lote.sql
select set_config('request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","tenant_id":"11111111-1111-1111-1111-111111111111"}', false);

insert into public.profiles (id, nome) values ('22222222-2222-2222-2222-222222222222', 'Prova')
  on conflict (id) do nothing;
insert into public.posicoes_estoque (id, codigo, tipo, tenant_id) values
  ('a1000000-0000-4000-8000-000000000001', 'ARM-DOCA', 'box', '11111111-1111-1111-1111-111111111111'),
  ('a1000000-0000-4000-8000-000000000002', 'ARM-RUA', 'box', '11111111-1111-1111-1111-111111111111');
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual, status, tenant_id)
values ('a2000000-0000-4000-8000-000000000001', '33333333-3333-3333-3333-333333333333', 'L-ARM', 100, 100,
        'conferido', '11111111-1111-1111-1111-111111111111');
insert into public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade, tenant_id) values
  ('33333333-3333-3333-3333-333333333333', 'a1000000-0000-4000-8000-000000000001',
   'a2000000-0000-4000-8000-000000000001', 100, '11111111-1111-1111-1111-111111111111'),
  -- Saldo sem lote do mesmo produto no destino: nao pode engolir o material do lote.
  ('33333333-3333-3333-3333-333333333333', 'a1000000-0000-4000-8000-000000000002',
   null, 7, '11111111-1111-1111-1111-111111111111');
insert into public.tarefas (id, tipo, status, produto_id, posicao_origem_id, posicao_destino_id, quantidade, tenant_id)
values ('a3000000-0000-4000-8000-000000000001', 'armazenagem', 'pendente', '33333333-3333-3333-3333-333333333333',
        'a1000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000002', 90,
        '11111111-1111-1111-1111-111111111111');

select public.concluir_tarefa_armazenagem('a3000000-0000-4000-8000-000000000001', 90);

select ok(1, 'guardar 90 de 100 deixa o lote com 100',
  (select quantidade_atual from public.lotes where id = 'a2000000-0000-4000-8000-000000000001') = 100);
select ok(2, '10 ficam na doca e 90 na rua, no mesmo lote',
  (select quantidade from public.estoque_posicao where posicao_id = 'a1000000-0000-4000-8000-000000000001'
      and lote_id = 'a2000000-0000-4000-8000-000000000001') = 10
  and (select quantidade from public.estoque_posicao where posicao_id = 'a1000000-0000-4000-8000-000000000002'
      and lote_id = 'a2000000-0000-4000-8000-000000000001') = 90);
select ok(3, 'o saldo sem lote que ja estava na rua continua 7',
  (select quantidade from public.estoque_posicao where posicao_id = 'a1000000-0000-4000-8000-000000000002'
      and lote_id is null) = 7);

\echo 'PROVA DA ARMAZENAGEM: 3/3'
