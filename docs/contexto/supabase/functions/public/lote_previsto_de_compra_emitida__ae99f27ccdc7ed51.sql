CREATE OR REPLACE FUNCTION public.lote_previsto_de_compra_emitida(p_ids jsonb, p_dados jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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

  -- Duas entregas da mesma OC ao mesmo tempo não disputam o mesmo lote.
  PERFORM pg_advisory_xact_lock(hashtextextended('compra.emitida:' || v_oc, 0));

  v_fornecedor := COALESCE(
    CASE WHEN jsonb_typeof(v_dados -> 'fornecedor_nome') = 'string' THEN v_dados ->> 'fornecedor_nome' END,
    CASE WHEN jsonb_typeof(v_dados -> 'fornecedor') = 'string' THEN v_dados ->> 'fornecedor' END
  );

  -- Um lote por item (N2). Sem `itens`, o evento inteiro é um item só: os ids vêm
  -- de `ids` e a quantidade/SKU de `dados`.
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
    IF v_item_id IS NULL THEN
      RAISE EXCEPTION 'OC %: item % sem champions_item_id', v_numero, v_ord;
    END IF;
    IF v_pedido_id IS NULL THEN
      RAISE EXCEPTION 'OC %: item % sem champions_pedido_id', v_numero, v_ord;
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
      RAISE EXCEPTION 'OC %: item % (champions_item_id %) sem SKU do produto', v_numero, v_ord, v_item_id;
    END IF;
    SELECT count(*) INTO v_achados FROM public.produtos p WHERE p.sku = v_sku;
    IF v_achados = 0 THEN
      RAISE EXCEPTION 'OC %: produto com SKU % não está cadastrado no Estoki', v_numero, v_sku;
    ELSIF v_achados > 1 THEN
      RAISE EXCEPTION 'OC %: SKU % existe em mais de um tenant do Estoki', v_numero, v_sku;
    END IF;
    SELECT p.id, p.tenant_id INTO v_produto FROM public.produtos p WHERE p.sku = v_sku;

    -- Já existe (reenvio da mesma OC): nada a fazer para este item.
    CONTINUE WHEN EXISTS (
      SELECT 1 FROM public.lotes l
       WHERE l.supply_pedido_compra_id = v_oc
         AND l.champions_item_id = v_item_id
         AND l.produto_id = v_produto.id
    );

    -- Nome do lote previsto: OC-<número>-<posição do item>, sem repetir o prefixo
    -- quando o número do Supply já começa com "OC".
    v_lote := left(format('OC-%s-%s', regexp_replace(v_numero, '^OC-?', '', 'i'), v_ord), 100);
    v_novo := NULL;
    INSERT INTO public.lotes (
      produto_id, tenant_id, numero_lote, status, quantidade_inicial, quantidade_atual,
      quantidade_pedida, previsao_chegada, pedido_compra, fornecedor,
      supply_pedido_compra_id, champions_pedido_id, champions_item_id, singu_fornecedor_id
    ) VALUES (
      v_produto.id, v_produto.tenant_id, v_lote, 'aguardando', 0, 0,
      v_qtd, v_previsao, v_numero, v_fornecedor,
      v_oc, v_pedido_id, v_item_id, v_singu
    )
    ON CONFLICT DO NOTHING
    RETURNING id INTO v_novo;

    IF v_novo IS NULL THEN
      -- Bateu em outra trava (ex.: número de lote já usado por outro lote do mesmo
      -- produto): não engolir em silêncio.
      RAISE EXCEPTION 'OC %: lote % do produto % já existe e não é deste item', v_numero, v_lote, v_sku;
    END IF;
    n := n + 1;
  END LOOP;

  RETURN n;
END
$function$
