-- Prova de 20270123000000_FIX_indicadores_360_sem_preco_custo: a porta indicadores-360 responde.
-- Medido em producao em 31/12/2026: a funcao lia produtos.preco_custo, coluna que nao existe, e
-- toda chamada com chave valida estourava 42703. Banco DESCARTAVEL.
--   psql "$PGURL" -v ON_ERROR_STOP=1 -f supabase/migrations/20270108000000_E315_porta_indicadores_360_estoki.sql \
--     -f supabase/migrations/20270123000000_FIX_indicadores_360_sem_preco_custo.sql \
--     -f supabase/tests/sql/indicadores_360_sem_preco_custo.sql

-- 0. A premissa do defeito: produtos nao tem coluna de custo.
select ok(0, 'produtos nao tem coluna de custo nem de preco (premissa do defeito)',
  not exists (select 1 from information_schema.columns
               where table_schema = 'public' and table_name = 'produtos'
                 and (column_name like '%cust%' or column_name like '%preco%')));

-- Chave valida para a porta.
insert into public.indicadores_360_chaves (nome, empresa_id, chave_hash)
values ('prova', 'prova-empresa', encode(extensions.digest('chave-de-prova', 'sha256'), 'hex'))
on conflict (chave_hash) do nothing;

-- 1. Chave valida responde (antes estourava 42703 undefined_column).
create temp table r1 (v jsonb);
insert into r1 select public.indicadores_360_estoki('chave-de-prova');
select ok(1, 'chave valida responde sem estourar',
  (select v ->> 'fonte' = 'estoki' and v ->> 'contrato_versao' = '1' from r1));

-- 2. Chave errada continua recusada.
do $t$
begin
  begin
    perform public.indicadores_360_estoki('chave-errada');
    raise exception 'FALHOU [2] chave errada foi aceita';
  exception when sqlstate '42501' then null;
  end;
end
$t$;
select ok(2, 'chave errada recusa com 42501', true);

-- 3. Estoque positivo: valor imobilizado sai em UNIDADES, nao em BRL.
insert into public.tenants (id, nome, slug)
values ('11111111-1111-1111-1111-111111111111', 'Empresa prova', 'empresa-prova-i360')
on conflict (id) do nothing;

insert into public.produtos (id, sku, nome, tenant_id)
values ('a1000000-0000-0000-0000-000000000001', 'SKU-I360-1', 'Produto prova 1', '11111111-1111-1111-1111-111111111111'),
       ('a1000000-0000-0000-0000-000000000002', 'SKU-I360-2', 'Produto prova 2', '11111111-1111-1111-1111-111111111111')
on conflict (id) do nothing;

insert into public.posicoes_estoque (id, codigo, tipo, tenant_id)
values ('b1000000-0000-0000-0000-000000000001', 'POS-I360-1', 'box', '11111111-1111-1111-1111-111111111111')
on conflict (id) do nothing;

insert into public.estoque_posicao (id, posicao_id, produto_id, tenant_id, quantidade)
select gen_random_uuid(), 'b1000000-0000-0000-0000-000000000001', p.id, p.tenant_id, q.qtd
  from (values ('a1000000-0000-0000-0000-000000000001'::uuid, 7),
               ('a1000000-0000-0000-0000-000000000002'::uuid, 5)) q(id, qtd)
  join public.produtos p on p.id = q.id
 where not exists (select 1 from public.estoque_posicao e where e.produto_id = q.id);

create temp table r3 (v jsonb);
insert into r3 select public.indicadores_360_estoki('chave-de-prova');
select ok(3, 'P06.F3.I05 sai em unidades (12), nunca em BRL',
  (select (i ->> 'valor')::numeric = 12 and i ->> 'unidade' = 'un'
     from r3, jsonb_array_elements(v -> 'itens') i where i ->> 'codigo' = 'P06.F3.I05'));

-- 4. Nenhum item do retorno se diz em BRL (nao existe preco no cadastro para isso).
select ok(4, 'nenhum item sai com unidade BRL',
  not exists (select 1 from r3, jsonb_array_elements(v -> 'itens') i where i ->> 'unidade' = 'BRL'));

-- 5. Perda lancada: P06.F4.I07 conta as unidades que sairam, e nao inventa custo.
-- stock_movements nao tem quantidade negativa: a saida e o type (medido em 31/12/2026).
insert into public.stock_movements (id, product_id, tenant_id, quantity, type, created_at)
select gen_random_uuid(), 'a1000000-0000-0000-0000-000000000001',
       '11111111-1111-1111-1111-111111111111', 3, 'saida', now()
 where not exists (select 1 from public.stock_movements m
                    where m.product_id = 'a1000000-0000-0000-0000-000000000001');

insert into public.ocorrencias_perda (codigo, produto_id, tenant_id, quantidade, reportado_por, valor_prejuizo, created_at)
select 'OP-I360-1', 'a1000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 3,
       'c1000000-0000-0000-0000-000000000001', 0, greatest(now(), timestamptz '2027-01-05 12:00-03')
 where not exists (select 1 from public.ocorrencias_perda
                    where produto_id = 'a1000000-0000-0000-0000-000000000001');

create temp table r5 (v jsonb);
insert into r5 select public.indicadores_360_estoki('chave-de-prova');
select ok(5, 'P06.F4.I07 sai em unidades (3) e nao em %',
  (select (i ->> 'valor')::numeric = 3 and i ->> 'unidade' = 'un'
     from r5, jsonb_array_elements(v -> 'itens') i where i ->> 'codigo' = 'P06.F4.I07'));

-- 6. Permissoes como a producao ja tinha.
select ok(6, 'anon, authenticated e service_role executam; PUBLIC nao',
  has_function_privilege('anon', 'public.indicadores_360_estoki(text)', 'EXECUTE')
  and has_function_privilege('authenticated', 'public.indicadores_360_estoki(text)', 'EXECUTE')
  and has_function_privilege('service_role', 'public.indicadores_360_estoki(text)', 'EXECUTE')
  and not exists (select 1 from pg_proc p,
                         aclexplode(p.proacl) a
                    where p.oid = 'public.indicadores_360_estoki(text)'::regprocedure
                      and a.grantee = 0));

-- 7. O corpo no ar nao cita mais coluna inexistente (a causa do 42703 em producao).
select ok(7, 'funcao no ar nao le preco_custo nem colunas antigas de stock_movements',
  (select prosrc not like '%preco_custo%'
          and prosrc not like '%m.quantidade%'
          and prosrc not like '%m.produto_id%'
     from pg_proc where oid = 'public.indicadores_360_estoki(text)'::regprocedure));