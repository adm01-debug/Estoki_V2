-- REAFIRMA a compra emitida (20270130000000) depois das doze atrasadas.
--
-- Medido em 01/01/2027 (so leitura): `lote_previsto_de_compra_emitida` foi reescrita pela
-- 20270117000000 (E265), que esta na main e nunca chegou a producao. O aplicador de pendencias
-- aplica em ordem de versao, entao no dia em que as doze atrasadas entrarem, a 170 chega DEPOIS
-- da 20270130000000 (E711) e devolve a versao antiga: reenvio da mesma OC volta a ser descartado
-- em silencio (`CONTINUE WHEN EXISTS`) e o Estoque perde a previsao de chegada nova do Supply.
--
-- Esta mudanca entra por ultimo e reafirma o texto da 20270130000000, copiado do arquivo dela
-- sem mudar uma letra, com as mesmas permissoes (service_role apenas).
-- Base: 20270130000000_E711_compra_emitida_atualiza_previsao.sql (arquivo da main, nao editado).
-- Idempotente: CREATE OR REPLACE. Volta: supabase/rollbacks/<esta versao>.volta.sql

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
  n_al         integer := 0;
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
      -- Data pura (2027-01-10) e dia exato; timestamptz com hora/fuso vira o dia de Sao Paulo.
      IF v_prev_txt ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN
        v_previsao := v_prev_txt::date;
      ELSE
        v_previsao := (v_prev_txt::timestamptz AT TIME ZONE 'America/Sao_Paulo')::date;
      END IF;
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

    -- E711: j? existe (reenvio da mesma OC). Data, quantidade ou n?mero de OC que
    -- mudaram no Supply t?m de chegar ao lote enquanto ele ? previs?o; depois de
    -- recebido, data de compra n?o mexe mais em lote f?sico.
    IF EXISTS (
      SELECT 1 FROM public.lotes l
       WHERE l.supply_pedido_compra_id = v_oc
         AND l.produto_id = v_produto.id
         AND COALESCE(l.champions_item_id, l.supply_pedido_item_id, l.numero_lote)
             = COALESCE(v_item_id, v_supply_item, v_lote)
    ) THEN
      UPDATE public.lotes l
         SET previsao_chegada  = v_previsao,
             quantidade_pedida = v_qtd,
             pedido_compra     = v_numero,
             fornecedor        = COALESCE(v_fornecedor, l.fornecedor),
             champions_pedido_id = COALESCE(v_pedido_id, l.champions_pedido_id),
             singu_fornecedor_id = COALESCE(v_singu, l.singu_fornecedor_id),
             updated_at        = now()
       WHERE l.supply_pedido_compra_id = v_oc
         AND l.produto_id = v_produto.id
         AND COALESCE(l.champions_item_id, l.supply_pedido_item_id, l.numero_lote)
             = COALESCE(v_item_id, v_supply_item, v_lote)
         AND l.status IN ('aguardando', 'em_transito');
      IF FOUND THEN
        n_al := n_al + 1;
      END IF;
      CONTINUE;
    END IF;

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
