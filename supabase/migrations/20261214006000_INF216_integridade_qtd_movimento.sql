-- Etapa 216 (F554): quantidade foi modelada como INTEGER cru nas tabelas de pedido,
-- movimento e producao, e a validacao ficou no cliente. Nenhuma dessas tabelas tem
-- CHECK hoje (pg_constraint: zero linhas de contype='c' nas cinco).
--
-- order_items tem uma segunda invariante, relacional, que nunca existiu em lugar
-- nenhum: nada garante que o atendido nao passe do pedido.
--
-- Medido na producao (Management API, projeto ookjbflsnoefnsixrspc) em 2026-12-15
-- antes desta migration existir: 30 linhas em order_items, 8 com atendido > pedido
-- (2/15, 3/12, 6/13, 6/13, 3/7, 1/4, 7/10, 9/10), todas criadas em
-- 2026-08-12 15:54:56.396951+00 -- o timestamp unico e o de um seed/demo. Nenhuma
-- funcao escreve atendido > pedido: picking-confirm/index.ts:123 ja faz
-- Math.min(quantidade, ...). Por isso a regra de atendido <= pedido entra com
-- NOT VALID e NAO e validada aqui: valer para escrita nova sim, travar o push da
-- migration por 8 linhas de demonstracao nao.
--
-- As regras de nao-negatividade entram NOT VALID + VALIDATE, o mesmo padrao da
-- etapa 200 (20261202134000_WMS_integridade_saldo_nao_negativo.sql): passam a valer
-- para escrita nova na hora e o VALIDATE so percorre as linhas existentes, sem
-- ACCESS EXCLUSIVE longo. Medido em producao: nenhuma linha negativa e nenhuma zero
-- em order_items.quantidade, stock_movements.quantity e tarefas.quantidade, entao
-- esses tres VALIDATEs passam.
--
-- Sinal de movimentacao vive em stock_movements.type, nao no numero, entao
-- quantity > 0 e seguro: stock-movement/index.ts ja rejeita <= 0.

DO $mig$
DECLARE
  r record;
  faltam text;
BEGIN
  FOR r IN
    SELECT *
    FROM (VALUES
      ('order_items', 'ck_order_items_quantidade_positiva',
       ARRAY['quantidade'], 'quantidade > 0'),
      ('order_items', 'ck_order_items_atendida_ate_quantidade',
       ARRAY['quantidade', 'quantidade_atendida'],
       'quantidade_atendida IS NULL OR (quantidade_atendida >= 0 AND quantidade_atendida <= quantidade)'),
      ('stock_movements', 'ck_stock_movements_quantity_positiva',
       ARRAY['quantity'], 'quantity > 0'),
      ('receiving_items', 'ck_receiving_items_quantidades_nao_negativas',
       ARRAY['expected_quantity', 'received_quantity'],
       'expected_quantity >= 0 AND (received_quantity IS NULL OR received_quantity >= 0)'),
      ('tarefas', 'ck_tarefas_quantidades_nao_negativas',
       ARRAY['quantidade', 'quantidade_executada'],
       'quantidade > 0 AND (quantidade_executada IS NULL OR quantidade_executada >= 0)'),
      ('eventos_picking', 'ck_eventos_picking_quantidades_nao_negativas',
       ARRAY['quantidade_solicitada', 'quantidade_separada'],
       'quantidade_solicitada >= 0 AND quantidade_separada >= 0')
    ) AS t(tabela, constraint_name, colunas, predicado)
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = r.tabela
    ) THEN
      RAISE NOTICE 'etapa 216: tabela public.% ausente, pulando', r.tabela;
      CONTINUE;
    END IF;

    SELECT string_agg(c, ', ') INTO faltam
    FROM unnest(r.colunas) AS c
    WHERE NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = r.tabela AND column_name = c
    );

    IF faltam IS NOT NULL THEN
      RAISE NOTICE 'etapa 216: colunas % ausentes em public.%, pulando', faltam, r.tabela;
      CONTINUE;
    END IF;

    IF EXISTS (
      SELECT 1 FROM pg_constraint
      WHERE conname = r.constraint_name
        AND conrelid = format('public.%I', r.tabela)::regclass
    ) THEN
      RAISE NOTICE 'etapa 216: constraint % ja existe em public.%, pulando', r.constraint_name, r.tabela;
      CONTINUE;
    END IF;

    EXECUTE format(
      'ALTER TABLE public.%I ADD CONSTRAINT %I CHECK (%s) NOT VALID',
      r.tabela, r.constraint_name, r.predicado);

    -- atendido <= pedido fica NOT VALID de proposito: as 8 linhas de seed em
    -- producao violam a regra e o VALIDATE abortaria o push inteiro.
    IF r.constraint_name = 'ck_order_items_atendida_ate_quantidade' THEN
      RAISE NOTICE 'etapa 216: % fica NOT VALID (dado historico de demo), vale para escrita nova',
        r.constraint_name;
      CONTINUE;
    END IF;

    EXECUTE format(
      'ALTER TABLE public.%I VALIDATE CONSTRAINT %I',
      r.tabela, r.constraint_name);
  END LOOP;
END
$mig$;