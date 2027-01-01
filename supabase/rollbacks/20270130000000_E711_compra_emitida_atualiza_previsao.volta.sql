-- Volta a E711 ao estado anterior: a funcao do lote previsto deixa de atualizar no
-- reenvio (volta a pular lote ja existente) e some a mudanca manual de previsao.
--
-- O corpo reposto e o da versao vigente na main
-- (20270117000000_E265_compra_sem_champions_e_triagem_por_lote.sql), com comentario e grants.
-- O indice unico lotes_compra_item_produto_uidx e a coluna lotes.supply_pedido_item_id
-- continuam (sao da E265, nao se desfazem aqui).
DROP FUNCTION IF EXISTS public.atualizar_previsao_chegada(uuid, date, text);

-- O corpo reposto (E265) grava/le lotes.supply_pedido_item_id e lotes.singu_fornecedor_id;
-- garante as duas colunas em qualquer banco que rode este rollback.
ALTER TABLE public.lotes ADD COLUMN IF NOT EXISTS supply_pedido_item_id text;
ALTER TABLE public.lotes ADD COLUMN IF NOT EXISTS singu_fornecedor_id text;

CREATE OR REPLACE FUNCTION public.lote_previsto_de_compra_emitida(p_ids jsonb, p_dados jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
DECLARE
  v_ids        jsonb := COALESCE(p_ids, '{}'::jsonb);
  v_dados      jsonb := COALESCE(p_dados, '{}'::jsonb);
  v_oc         text := nullif(btrim(v_ids ->> 'supply_pedido_compra_id'), '');
  v_numero     text := nullif(btrim(v_dados ->> 'numero'), '');
  v_singu      text := nullif(btrim(v_ids ->> 'singu_fornecedor_id'), '');
  v_fornecedor text;
  v_itens      jsonb;
  v_item       jsonb;
  v_ord        bigint;
  v_item_id    text;
  v_pedido_id  text;
  v_supply_item text;
  v_sku        text;
  v_qtd_txt    text;
  v_qtd        integer;
  v_prev_txt   text;
  v_previsao   date;
  v_produto    record;
  v_achados    integer;
  v_novo       uuid;
  v_lote       text;
  n            integer := 0;
BEGIN
  IF v_oc IS NULL THEN
    RAISE EXCEPTION 'compra.emitida sem ids.supply_pedido_compra_id';
  END IF;
  IF v_numero IS NULL THEN
    RAISE EXCEPTION 'compra.emitida da OC % sem dados.numero', v_oc;
  END IF;
  IF v_singu IS NULL THEN
    RAISE EXCEPTION 'compra.emitida da OC % sem ids.singu_fornecedor_id', v_oc;
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('compra.emitida:' || v_oc, 0));

  v_fornecedor := COALESCE(
    CASE WHEN jsonb_typeof(v_dados -> 'fornecedor_nome') = 'string' THEN v_dados ->> 'fornecedor_nome' END,
    CASE WHEN jsonb_typeof(v_dados -> 'fornecedor') = 'string' THEN v_dados ->> 'fornecedor' END
  );

  IF jsonb_typeof(v_dados -> 'itens') = 'array' AND jsonb_array_length(v_dados -> 'itens') > 0 THEN
    v_itens := v_dados -> 'itens';
  ELSE
    v_itens := jsonb_build_array(v_dados);
  END IF;

  FOR v_item, v_ord IN SELECT e.valor, e.ord FROM jsonb_array_elements(v_itens) WITH ORDINALITY AS e(valor, ord) LOOP
    IF jsonb_typeof(v_item) <> 'object' THEN
      RAISE EXCEPTION 'OC %: item % não é objeto', v_numero, v_ord;
    END IF;
    v_item_id := COALESCE(nullif(btrim(v_item ->> 'champions_item_id'), ''),
                          nullif(btrim(v_ids ->> 'champions_item_id'), ''));
    v_pedido_id := COALESCE(nullif(btrim(v_item ->> 'champions_pedido_id'), ''),
                            nullif(btrim(v_ids ->> 'champions_pedido_id'), ''));
    v_supply_item := COALESCE(nullif(btrim(v_item ->> 'supply_pedido_item_id'), ''),
                              nullif(btrim(v_ids ->> 'supply_pedido_item_id'), ''));

    -- Item do Champions: o pedido é obrigatório, é ele que liga a peça ao cliente.
    IF v_item_id IS NOT NULL AND v_pedido_id IS NULL THEN
      RAISE EXCEPTION 'OC %: item % do Champions % sem champions_pedido_id', v_numero, v_ord, v_item_id;
    END IF;

    v_qtd_txt := v_item ->> 'quantidade';
    IF v_qtd_txt IS NULL OR v_qtd_txt !~ '^[0-9]+(\.0+)?$' OR v_qtd_txt::numeric <= 0
       OR v_qtd_txt::numeric > 2147483647 THEN
      RAISE EXCEPTION 'OC %: item % com quantidade inválida: %', v_numero, v_ord, COALESCE(v_qtd_txt, '(vazia)');
    END IF;
    v_qtd := v_qtd_txt::numeric::integer;

    v_prev_txt := COALESCE(nullif(btrim(v_item ->> 'previsao_chegada'), ''),
                           nullif(btrim(v_dados ->> 'previsao_chegada'), ''));
    BEGIN
      v_previsao := (v_prev_txt::timestamptz AT TIME ZONE 'America/Sao_Paulo')::date;
    EXCEPTION WHEN others THEN
      RAISE EXCEPTION 'OC %: previsao_chegada inválida: %', v_numero, COALESCE(v_prev_txt, '(vazia)');
    END;
    IF v_previsao IS NULL THEN
      RAISE EXCEPTION 'OC %: sem previsao_chegada', v_numero;
    END IF;

    v_sku := COALESCE(nullif(btrim(v_item ->> 'sku'), ''), nullif(btrim(v_item ->> 'produto_sku'), ''),
                      nullif(btrim(v_item ->> 'codigo'), ''), nullif(btrim(v_item ->> 'produto_codigo'), ''));
    IF v_sku IS NULL THEN
      RAISE EXCEPTION 'OC %: item % (%) sem SKU do produto', v_numero, v_ord, COALESCE(v_item_id, 'sem id do Champions');
    END IF;
    SELECT count(*) INTO v_achados FROM public.produtos p WHERE p.sku = v_sku;
    IF v_achados = 0 THEN
      RAISE EXCEPTION 'OC %: produto com SKU % não está cadastrado no Estoki', v_numero, v_sku;
    ELSIF v_achados > 1 THEN
      RAISE EXCEPTION 'OC %: SKU % existe em mais de um tenant do Estoki', v_numero, v_sku;
    END IF;
    SELECT p.id, p.tenant_id INTO v_produto FROM public.produtos p WHERE p.sku = v_sku;

    v_lote := left(format('OC-%s-%s', regexp_replace(v_numero, '^OC-?', '', 'i'), v_ord), 100);

    -- Já existe (reenvio da mesma OC): nada a fazer para este item.
    CONTINUE WHEN EXISTS (
      SELECT 1 FROM public.lotes l
       WHERE l.supply_pedido_compra_id = v_oc
         AND l.produto_id = v_produto.id
         AND COALESCE(l.champions_item_id, l.supply_pedido_item_id, l.numero_lote)
             = COALESCE(v_item_id, v_supply_item, v_lote)
    );

    v_novo := NULL;
    INSERT INTO public.lotes (
      produto_id, tenant_id, numero_lote, status, quantidade_inicial, quantidade_atual,
      quantidade_pedida, previsao_chegada, pedido_compra, fornecedor,
      supply_pedido_compra_id, champions_pedido_id, champions_item_id,
      singu_fornecedor_id, supply_pedido_item_id
    ) VALUES (
      v_produto.id, v_produto.tenant_id, v_lote, 'aguardando', 0, 0,
      v_qtd, v_previsao, v_numero, v_fornecedor,
      v_oc, v_pedido_id, v_item_id, v_singu, v_supply_item
    )
    ON CONFLICT DO NOTHING
    RETURNING id INTO v_novo;

    IF v_novo IS NULL THEN
      RAISE EXCEPTION 'OC %: lote % do produto % já existe e não é deste item', v_numero, v_lote, v_sku;
    END IF;
    n := n + 1;
  END LOOP;

  RETURN n;
END
$fn$;

COMMENT ON FUNCTION public.lote_previsto_de_compra_emitida(jsonb, jsonb) IS
  'PR 3 da corrente compra→triagem: transforma compra.emitida v1 em um lote previsto por item (status aguardando). Item sem champions_item_id (compra de estoque) também vira lote, sem os ids do Champions.';

REVOKE ALL ON FUNCTION public.lote_previsto_de_compra_emitida(jsonb, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lote_previsto_de_compra_emitida(jsonb, jsonb) TO service_role;
