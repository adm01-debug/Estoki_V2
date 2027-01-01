-- E711: a compra emitida aparece no Estoque com a previsao de chegada, e mudar a
-- data no Supply muda a data aqui.
--
-- Pedido do dono (27/12/2026): "sim, mas com a previsão de chegada".
--
-- Medido em producao (30/12/2026): `lote_previsto_de_compra_emitida` (20261221100000)
-- ja cria o lote `aguardando` com `previsao_chegada` e `pedido_compra`, a edge
-- `eventos-inbox` ja chama `eventos_tratador_do_sistema` (20270109000000), e a tela
-- "O que vai chegar" (RecebimentoPage, filtro vai_chegar) ja agrupa por prazo.
-- Faltavam duas coisas:
--   a) reenvio da MESMA OC nao atualizava nada: o item caia em `CONTINUE WHEN EXISTS`
--      e a OC em `ON CONFLICT DO NOTHING`, entao data nova do Supply era descartada
--      em silencio. O Supply reenvia sempre que a data muda.
--   b) mudar a data na mao nao tinha caminho nenhum: nenhuma funcao, e a tabela
--      `lotes` nao aceita update direto de `previsao_chegada` por papel comum.
--
-- Corrigido aqui, sem reescrever o que ja funciona:
--   * o reenvio da mesma OC/item/produto passa a ATUALIZAR `previsao_chegada`,
--     `quantidade_pedida`, `pedido_compra`, `fornecedor` e os ids da corrente. So
--     enquanto o lote esta previsto (`aguardando`/`em_transito`): depois de recebido,
--     data de compra nao mexe mais em lote fisico. Devolve quantos lotes ja existiam
--     em `lotes_atualizados` (quem chama devolve os dois numeros);
--   * `atualizar_previsao_chegada(lote, data, motivo)` para a Coordenacao mudar a
--     data pela tela. Exige sessao, unidade, `pode_movimentar_estoque`, lote previsto
--     e motivo escrito; grava a linha em `rastreamento_historico` (tipo
--     `ajuste_estoque`) para ficar quem mudou, de quanto para quanto e por que.
--     Acima de `lote.data_recebimento`, a data vira atraso na tela e continua
--     aceita: atraso real e informacao, nao erro.
--
-- E265 (20270117000000, na main): o lote previsto ja nasce para compra que nao vem de
-- pedido do Champions (sem ids do Champions, identificado por `supply_pedido_item_id`).
-- Esta etapa parte daquela versao do corpo, para nao tirar o que ja foi entregue.
--
-- Nada muda em `processar_evento_recebido` nem no tratador; a funcao devolve o
-- mesmo integer de antes (contrato da 20270109000000).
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
  v_supply_item text;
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
  n_al         integer := 0;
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
    v_supply_item := COALESCE(nullif(btrim(v_item ->> 'supply_pedido_item_id'), ''),
                              nullif(btrim(v_ids ->> 'supply_pedido_item_id'), ''));
    -- Item do Champions: o pedido e obrigatorio, e ele que liga a peca ao cliente.
    -- Item sem id do Champions (compra de estoque) e aceito desde a E265.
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
      -- Data pura (YYYY-MM-DD) entra como o dia escrito; carimbo de hora (vem com
      -- hora ou fuso) vira o dia local de Sao Paulo daquele instante. Converter data
      -- pura por `timestamptz AT TIME ZONE` devolvia o dia anterior.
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

    -- E711: já existe (reenvio da mesma OC). Data, quantidade ou número de OC que
    -- mudaram no Supply têm de chegar ao lote enquanto ele é previsão; depois de
    -- recebido, data de compra não mexe mais em lote físico.
    v_lote := left(format('OC-%s-%s', regexp_replace(v_numero, '^OC-?', '', 'i'), v_ord), 100);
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
             champions_pedido_id = v_pedido_id,
             singu_fornecedor_id = v_singu,
             updated_at        = now()
       WHERE l.supply_pedido_compra_id = v_oc
         AND l.produto_id = v_produto.id
         AND COALESCE(l.champions_item_id, l.supply_pedido_item_id, l.numero_lote)
             = COALESCE(v_item_id, v_supply_item, v_lote)
         AND l.status IN ('aguardando', 'em_transito');
      n_al := n_al + 1;
      CONTINUE;
    END IF;

    -- (O nome do lote, OC-<numero>-<posicao>, foi calculado acima: e tambem a chave
    -- da E265 quando o item nao tem id do Champions nem do Supply.)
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
      -- Bateu em outra trava (ex.: número de lote já usado por outro lote do mesmo
      -- produto): não engolir em silêncio.
      RAISE EXCEPTION 'OC %: lote % do produto % já existe e não é deste item', v_numero, v_lote, v_sku;
    END IF;
    n := n + 1;
  END LOOP;

  RETURN n;
END
$fn$;


COMMENT ON FUNCTION public.lote_previsto_de_compra_emitida(jsonb, jsonb) IS
  'PR 3 da corrente compra→triagem + E711: compra.emitida v1 vira lote previsto por item (status aguardando) e o reenvio da mesma OC atualiza a previsao de chegada enquanto o lote nao chegou.';

REVOKE ALL ON FUNCTION public.lote_previsto_de_compra_emitida(jsonb, jsonb) FROM PUBLIC, anon, authenticated;

-- 2. Mudar a data pela tela (Coordenacao de Logistica) --------------------------------
-- Devolve {"resultado":"atualizada","de","para"} ou {"resultado":"sem_mudanca"}.
-- O motivo e obrigatorio: quem muda prazo de compra com o fornecedor tem de dizer
-- por que, e o historico guarda o de/para para a auditoria da doca.
CREATE OR REPLACE FUNCTION public.atualizar_previsao_chegada(
  p_lote_id uuid,
  p_previsao date,
  p_motivo text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
DECLARE
  v_uid    uuid := auth.uid();
  v_tenant uuid := public.effective_tenant_id();
  v_lote   public.lotes%ROWTYPE;
  v_antes  date;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF p_previsao IS NULL THEN
    RAISE EXCEPTION 'Informe a nova previsão de chegada' USING ERRCODE = 'null_value_not_allowed';
  END IF;
  IF nullif(btrim(coalesce(p_motivo, '')), '') IS NULL THEN
    RAISE EXCEPTION 'Diga por que a previsão mudou' USING ERRCODE = 'null_value_not_allowed';
  END IF;

  SELECT * INTO v_lote FROM public.lotes WHERE id = p_lote_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Lote % não encontrado', p_lote_id USING ERRCODE = 'no_data_found';
  END IF;
  IF v_lote.tenant_id IS DISTINCT FROM v_tenant THEN
    RAISE EXCEPTION 'Lote de outra unidade' USING ERRCODE = 'no_data_found';
  END IF;
  IF v_lote.status NOT IN ('aguardando', 'em_transito') THEN
    RAISE EXCEPTION 'Lote % já chegou: a previsão não muda mais', v_lote.numero_lote
      USING ERRCODE = 'check_violation';
  END IF;
  IF NOT public.pode_movimentar_estoque(v_uid, v_tenant) THEN
    RAISE EXCEPTION 'Usuário sem papel não muda previsão de chegada'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  v_antes := v_lote.previsao_chegada;
  IF v_antes IS NOT DISTINCT FROM p_previsao THEN
    RETURN jsonb_build_object('resultado', 'sem_mudanca', 'lote_id', v_lote.id, 'previsao_chegada', p_previsao);
  END IF;

  UPDATE public.lotes
     SET previsao_chegada = p_previsao, updated_at = now()
   WHERE id = v_lote.id;

  INSERT INTO public.rastreamento_historico (
    produto_id, lote_id, tipo_evento, descricao, detalhes, quantidade, operador_id, tenant_id
  ) VALUES (
    v_lote.produto_id, v_lote.id, 'ajuste_estoque',
    format('Previsão de chegada do lote %s: %s → %s',
           v_lote.numero_lote,
           coalesce(to_char(v_antes, 'DD/MM/YYYY'), '(sem data)'),
           to_char(p_previsao, 'DD/MM/YYYY')),
    jsonb_build_object('campo', 'previsao_chegada', 'de', v_antes, 'para', p_previsao,
                       'motivo', btrim(p_motivo)),
    NULL, v_uid, v_lote.tenant_id
  );

  RETURN jsonb_build_object('resultado', 'atualizada', 'lote_id', v_lote.id,
                            'de', v_antes, 'para', p_previsao);
END;
$fn$;

REVOKE ALL ON FUNCTION public.atualizar_previsao_chegada(uuid, date, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.atualizar_previsao_chegada(uuid, date, text) TO authenticated, service_role;

COMMENT ON FUNCTION public.atualizar_previsao_chegada(uuid, date, text) IS
  'E711: Coordenacao de Logistica muda a previsao de chegada de um lote previsto, com motivo, e deixa rastro no historico.';
