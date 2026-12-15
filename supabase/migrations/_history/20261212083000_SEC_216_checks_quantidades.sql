-- Etapa 216 (F554): CHECK nas quantidades de pedido, movimento de estoque, recebimento,
-- tarefa e picking. Estado anterior lido:
--  * order_items (20260512180116_3205b2c7-9a11-48f3-b9b2-e5ed6a3ae7b9.sql:24-30):
--    quantidade INTEGER NOT NULL e quantidade_atendida INTEGER DEFAULT 0, sem CHECK relacional.
--  * stock_movements.quantity (20260522135907_d6535911-4dd9-4eed-9112-efc0ed8e5940.sql:86)
--  * receiving_items (mesmo arquivo :58-59): expected_quantity / received_quantity
--  * tarefas (20251216160741_32595229-5a1f-47ac-b397-6f6efefc149e.sql:42-43)
--  * eventos_picking (20251216161833_fa29eba2-ada4-4094-bacd-834357f7de93.sql:81-82)
-- `grep -niE 'ADD CONSTRAINT.*CHECK'` nao encontra nada nessas tabelas.
-- Tecnica: NOT VALID + VALIDATE, igual a 20261202134000_WMS_integridade_saldo_nao_negativo.sql.
-- O sinal da movimentacao vive em stock_movements.type, nao no numero: quantity > 0 e seguro
-- (supabase/functions/stock-movement/index.ts:53 ja rejeita <= 0 e a RPC transferir_estoque
-- insere quantidade positiva).

do $mig$
declare
  r record;
begin
  for r in
    select * from (values
      ('order_items',     'ck_order_items_quantidade_positiva',        'quantidade > 0'),
      ('order_items',     'ck_order_items_atendida_dentro_do_pedido',  'quantidade_atendida >= 0 and quantidade_atendida <= quantidade'),
      ('stock_movements', 'ck_stock_movements_quantity_positiva',      'quantity > 0'),
      ('receiving_items', 'ck_receiving_items_quantidades',            'expected_quantity >= 0 and (received_quantity is null or received_quantity >= 0)'),
      ('tarefas',         'ck_tarefas_quantidades',                    'quantidade > 0 and (quantidade_executada is null or quantidade_executada >= 0)'),
      ('eventos_picking', 'ck_eventos_picking_quantidades',            'quantidade_solicitada >= 0 and quantidade_separada >= 0')
    ) as v(tabela, nome, expressao)
  loop
    if to_regclass('public.' || r.tabela) is null then
      raise notice 'Etapa 216: % ausente; % ignorada', r.tabela, r.nome;
      continue;
    end if;

    begin
      if not exists (
        select 1 from pg_constraint
         where conname = r.nome and conrelid = to_regclass('public.' || r.tabela)
      ) then
        execute format('alter table public.%I add constraint %I check (%s) not valid', r.tabela, r.nome, r.expressao);
      end if;
      execute format('alter table public.%I validate constraint %I', r.tabela, r.nome);
      raise notice 'Etapa 216: % validada', r.nome;
    exception
      when undefined_column then
        raise notice 'Etapa 216: coluna ausente em %; % ignorada', r.tabela, r.nome;
      when check_violation then
        raise exception 'Etapa 216: % tem linhas que violam "%". Limpeza de dado e decisao do dono; nada foi validado.', r.tabela, r.expressao;
    end;
  end loop;
end
$mig$;