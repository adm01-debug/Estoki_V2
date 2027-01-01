-- Prova da 20270129000000_FIX_saida_alimenta_giro_mensal. Banco DESCARTAVEL.
-- psql "$PGURL" -v ON_ERROR_STOP=1 -f supabase/tests/sql/saida_alimenta_giro_mensal.sql
\set ON_ERROR_STOP on

create or replace function public.ok(n int, descricao text, condicao boolean) returns void
language plpgsql as $f$
begin
  if condicao then raise notice 'OK [%] %', n, descricao;
  else raise exception 'FALHOU [%] %', n, descricao; end if;
end
$f$;

-- Limpeza: o ensaio pode rodar mais de uma vez no mesmo banco.
delete from public.stock_movements
 where product_id = 'cccccccc-0000-0000-0000-000000000001'
   and created_at >= now() - interval '1 hour';
delete from public.rastreamento_historico
 where produto_id = 'cccccccc-0000-0000-0000-000000000001'
   and data_evento >= now() - interval '1 hour';

insert into public.tenants (id, nome, slug)
values ('11111111-1111-1111-1111-111111111111', 'Ensaio E467', 'ensaio-e467')
on conflict (id) do nothing;

insert into public.produtos (id, nome, sku, tenant_id)
values ('cccccccc-0000-0000-0000-000000000001', 'Produto E467', 'SKU-E467-SAIDA',
        '11111111-1111-1111-1111-111111111111')
on conflict (id) do nothing;

insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual, status, tenant_id)
values ('dddddddd-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000001',
        'LOTE-E467-SAIDA', 30, 30, 'recebido', '11111111-1111-1111-1111-111111111111')
on conflict (id) do nothing;

-- 1) Separacao vira movimento de saida em stock_movements (sem tenant_id: o gatilho de tenant preenche).
insert into public.rastreamento_historico (produto_id, lote_id, tipo_evento, descricao, quantidade, data_evento)
values ('cccccccc-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', 'separacao', 'E467 separacao', 7, now());

select public.ok(1, 'separacao grava movimento de saida',
  exists (select 1 from public.stock_movements
           where product_id = 'cccccccc-0000-0000-0000-000000000001'
             and type = 'separacao' and quantity = 7
             and tenant_id = '11111111-1111-1111-1111-111111111111'));

-- 2) Saida para transporte tambem conta.
insert into public.rastreamento_historico (produto_id, lote_id, tipo_evento, descricao, quantidade, data_evento)
values ('cccccccc-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', 'saida_transporte', 'E467 saida transporte', 3,
        now());

select public.ok(2, 'saida_transporte grava movimento de saida',
  exists (select 1 from public.stock_movements
           where product_id = 'cccccccc-0000-0000-0000-000000000001'
             and type = 'saida_transporte' and quantity = 3));

-- 3) Entrada, conferencia e perda NAO viram saida.
insert into public.rastreamento_historico (produto_id, lote_id, tipo_evento, descricao, quantidade, data_evento)
values
  ('cccccccc-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', 'recebimento_nf', 'E467 entrada', 20, now()),
  ('cccccccc-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', 'conferencia', 'E467 conferencia', 20, now()),
  ('cccccccc-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', 'perda_confirmada', 'E467 perda', 2, now()),
  ('cccccccc-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', 'ajuste_estoque', 'E467 ajuste', 1, now());

select public.ok(3, 'evento que nao e saida nao grava movimento',
  (select count(*) from public.stock_movements
    where product_id = 'cccccccc-0000-0000-0000-000000000001') = 2);

-- 4) Quantidade nula, zero ou negativa nao vira movimento.
insert into public.rastreamento_historico (produto_id, lote_id, tipo_evento, descricao, quantidade, data_evento)
values
  ('cccccccc-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', 'separacao', 'E467 sem quantidade', null, now()),
  ('cccccccc-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', 'separacao', 'E467 quantidade zero', 0, now());

select public.ok(4, 'separacao sem quantidade positiva nao grava movimento',
  (select count(*) from public.stock_movements
    where product_id = 'cccccccc-0000-0000-0000-000000000001') = 2);

-- 5) O giro mensal le exatamente o que o gatilho gravou (10 unidades nos ultimos 30 dias).
select public.ok(5, 'calcular_giro_mensal enxerga a saida gravada pelo gatilho',
  (select coalesce(sum(c.giro), 0) from public.calcular_giro_mensal('11111111-1111-1111-1111-111111111111') c
    where c.produto_id = 'cccccccc-0000-0000-0000-000000000001') = 10);
