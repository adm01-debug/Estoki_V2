-- E467 / ABC-1: a saida que alimenta o giro tem de chegar a `stock_movements`.
--
-- Medido no ensaio de 01/01/2027, com o banco montado pelas 123 migrations da `main`:
--   * `move_stock` (caminho de separacao e de saida para transporte) grava a saida em
--     `lotes.quantidade_atual` e em `rastreamento_historico`, mas NAO grava nada em
--     `stock_movements` — no banco montado a tabela fica com zero linha depois da separacao;
--   * `registrar_movimentacao_produto` tem o mesmo buraco;
--   * consequencia: `calcular_giro_mensal` (20270105180000_LOTE9) le `stock_movements`, que nunca
--     recebe saida; `produtos.giro_mensal` fica so com o numero digitado a mao, e a curva ABC, o
--     ponto de pedido e o estoque de seguranca decidem por ele.
--
-- Correcao: gatilho depois de inserir no rastreamento grava o movimento numa linha so (qualquer
-- rotina que registre saida passa a alimentar o giro), sem reescrever as duas RPCs grandes.
-- O INSERT usa so colunas que existem no banco e nao mudam de tipo: `stock_movements.from_location`
-- e `to_location` sao uuid, e a `localizacao` do rastreamento e texto (o codigo da posicao).
--
-- Contam como saida os mesmos eventos que `calcular_giro_mensal` le: separacao e saida para
-- transporte. Entrada (recebimento, conferencia, armazenamento, devolucao), movimentacao interna
-- (transferencia, ajuste) e perda nao entram: perda tem a verba propria e somaria giro que nao houve.
--
-- Nada e apagado. Aplicar de novo nao duplica nada: o gatilho e recriado. Volta em
-- supabase/rollbacks/20270128000000_FIX_saida_alimenta_giro_mensal.volta.sql.
set lock_timeout = '5s';

CREATE OR REPLACE FUNCTION public.rastreamento_registrar_movimento()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tipo text;
BEGIN
  v_tipo := CASE NEW.tipo_evento
    WHEN 'separacao' THEN 'separacao'
    WHEN 'saida_transporte' THEN 'saida_transporte'
    ELSE NULL
  END;

  -- Evento que nao e saida (entrada, conferencia, ajuste, transferencia, perda) nao vira movimento.
  IF v_tipo IS NULL OR NEW.quantidade IS NULL OR NEW.quantidade <= 0 OR NEW.produto_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- `stock_movements.type` e o codigo do evento: `calcular_giro_mensal` filtra por ele.
  INSERT INTO public.stock_movements (
    tenant_id, product_id, type, quantity, user_id, created_at
  ) VALUES (
    NEW.tenant_id,
    NEW.produto_id,
    v_tipo,
    NEW.quantidade,
    NEW.operador_id,
    COALESCE(NEW.created_at, now())
  );

  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.rastreamento_registrar_movimento() IS
  'ABC-1: grava em stock_movements a saida registrada no rastreamento, para o giro mensal ter de onde ler.';

DROP TRIGGER IF EXISTS trg_rastreamento_registrar_movimento ON public.rastreamento_historico;
CREATE TRIGGER trg_rastreamento_registrar_movimento
  AFTER INSERT ON public.rastreamento_historico
  FOR EACH ROW
  EXECUTE FUNCTION public.rastreamento_registrar_movimento();

-- So o gatilho chama. O padrao do banco da a EXECUTE a anon em toda funcao nova.
REVOKE ALL ON FUNCTION public.rastreamento_registrar_movimento() FROM PUBLIC, anon, authenticated;

-- Os codigos que o banco grava sao `separacao` e `saida_transporte`; a lista antiga tinha rotulos
-- em ingles e um `saida` que nunca foi gravado, entao o giro saia sempre vazio. Os rotulos antigos
-- continuam na lista para nao perder historico importado.
CREATE OR REPLACE FUNCTION public.calcular_giro_mensal(p_tenant_id uuid DEFAULT public.effective_tenant_id())
RETURNS TABLE (produto_id uuid, giro integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT sm.product_id,
         sum(sm.quantity)::integer AS giro
    FROM public.stock_movements sm
   WHERE sm.tenant_id = p_tenant_id
     AND sm.product_id IS NOT NULL
     AND sm.type IN ('separacao', 'saida_transporte',
                     'saida', 'saída', 'exit', 'out', 'venda', 'consumo', 'perda', 'transferencia_saida')
     AND sm.created_at >= (now() - interval '30 days')
   GROUP BY sm.product_id
$$;

COMMENT ON FUNCTION public.calcular_giro_mensal(uuid) IS
  'ABC-1: quantidade que saiu de cada produto nos ultimos 30 dias. Alimenta produtos.giro_mensal.';