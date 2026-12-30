-- COMPRA QUE NÃO VEM DE PEDIDO DO CHAMPIONS: o lote nascia, mas a triagem nunca voltava.
--
-- Sintoma (medido em produção em 30/12/2026): 37 lotes, ZERO com champions_pedido_id,
-- champions_item_id ou singu_fornecedor_id, zero evento_publicacao_falha e nenhum
-- triagem.ok. Toda compra que não vem de pedido do Champions (estoque, compra só do
-- Design) era recusada de dois jeitos:
--   1. compra.emitida sem champions_item_id/champions_pedido_id no item estourava
--      'OC <n>: item <i> sem champions_item_id' — o evento nunca virava lote previsto,
--      então nada entrava na corrente compra -> recebimento -> triagem -> Finance;
--   2. mesmo com o lote criado, publicar_triagem_ok só publicava triagem.ok se o lote
--      tivesse supply_pedido_compra_id, champions_pedido_id e champions_item_id; sem
--      eles gravava evento_publicacao_falha 'sem_ids:<campos>' e o Finance nunca
--      recebia a triagem — o estoque entrava e a conta a pagar não.
--
-- Regra do dono N2 (13/12/2026): uma OC pode juntar itens de vários pedidos do Champions
-- e a triagem libera POR ITEM do Champions. Quando o item vem do Champions, nada muda:
-- continua um lote por item do Champions e a chave da triagem continua sendo o item.
-- O que passa a valer quando NÃO há item do Champions:
--   * o lote nasce com os ids do Champions nulos e é identificado pela OC + item do Supply
--     (`supply_pedido_item_id`) ou, sem ele, pela posição do item na OC;
--   * a triagem.ok exige só `supply_pedido_compra_id` e é publicada por LOTE (chave
--     `triagem:<triagem>:v<repescagem>`, que já é única), sem inventar id do Champions;
--   * compra com item do Champions que venha sem champions_pedido_id continua recusada:
--     esse id é o que liga a peça ao pedido e não pode ser adivinhado.
--
-- Base: corpo de lote_previsto_de_compra_emitida de 20261221100000 e de publicar_triagem_ok
-- lido da produção em 30/12/2026 (único arquivo dono, regra do 6109).
-- Idempotente: CREATE OR REPLACE. Volta: supabase/rollbacks/<esta versão>.volta.sql

-- 1. Item do Supply no lote (identificação da compra que não vem do Champions) ------
ALTER TABLE public.lotes ADD COLUMN IF NOT EXISTS supply_pedido_item_id text;

COMMENT ON COLUMN public.lotes.supply_pedido_item_id IS
  'Item da OC do Supply. Identifica o lote da compra que não vem de pedido do Champions (sem champions_item_id).';

-- Trava da mesma OC: item do Champions quando houver; senão o item do Supply; senão o lote previsto.
DROP INDEX IF EXISTS public.lotes_compra_item_produto_uidx;
CREATE UNIQUE INDEX lotes_compra_item_produto_uidx
  ON public.lotes (
    supply_pedido_compra_id,
    COALESCE(champions_item_id, supply_pedido_item_id, numero_lote),
    produto_id
  )
  WHERE supply_pedido_compra_id IS NOT NULL AND lote_origem_id IS NULL;

-- 2. Lote previsto: item do Champions passa a ser opcional -------------------------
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

REVOKE ALL ON FUNCTION public.lote_previsto_de_compra_emitida(jsonb, jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.lote_previsto_de_compra_emitida(jsonb, jsonb) TO authenticated, service_role;

-- 3. Triagem voltando ao Finance mesmo sem item do Champions ------------------------
CREATE OR REPLACE FUNCTION public.publicar_triagem_ok(p_triagem_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_tenant  uuid;
  v_ev      jsonb;
  v_lote    record;
  v_chave   text;
  v_faltam  text[] := '{}';
  v_ids     jsonb;
  v_dados   jsonb;
  v_id      uuid;
BEGIN
  -- Guarda: usuário com sessão só publica triagem do próprio tenant. Sem sessão
  -- (service_role) segue; anon não tem EXECUTE (seção 4).
  SELECT t.tenant_id INTO v_tenant FROM public.eventos_triagem t WHERE t.id = p_triagem_id;
  IF auth.uid() IS NOT NULL AND v_tenant IS DISTINCT FROM public.effective_tenant_id() THEN
    RAISE EXCEPTION 'sem permissao para publicar esta triagem' USING ERRCODE = '42501';
  END IF;

  v_ev := public.triagem_evento_ok(p_triagem_id);
  IF v_ev IS NULL THEN
    RETURN NULL;                                       -- não concluída ou nada liberado
  END IF;

  SELECT l.numero_lote, l.supply_pedido_compra_id, l.champions_pedido_id,
         l.champions_item_id, l.singu_fornecedor_id, t.repescagem, t.data_fim, t.quantidade_aprovada
    INTO v_lote
    FROM public.eventos_triagem t
    LEFT JOIN public.lotes l ON l.id = t.lote_id
   WHERE t.id = p_triagem_id;

  v_chave := 'triagem:' || p_triagem_id::text || ':v' || (COALESCE(v_lote.repescagem, 0) + 1)::text;

  -- Sem item do Champions (compra de estoque ou só do Design) não há pedido para casar:
  -- a chave acima é por lote e o Finance recebe a triagem do mesmo jeito. O que não
  -- pode faltar é a OC do Supply, que é como o lote existe.
  IF nullif(btrim(v_lote.supply_pedido_compra_id), '') IS NULL THEN v_faltam := v_faltam || 'supply_pedido_compra_id'::text; END IF;
  IF nullif(btrim(v_lote.champions_item_id), '') IS NOT NULL THEN
    IF nullif(btrim(v_lote.champions_pedido_id), '') IS NULL THEN v_faltam := v_faltam || 'champions_pedido_id'::text; END IF;
  END IF;
  IF array_length(v_faltam, 1) IS NOT NULL THEN
    INSERT INTO public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    VALUES ('triagem.ok', v_chave, 'estoki', 'sem_ids:' || array_to_string(v_faltam, ','));
    RETURN NULL;
  END IF;

  BEGIN
    v_ids := jsonb_strip_nulls(jsonb_build_object(
      'supply_pedido_compra_id', v_lote.supply_pedido_compra_id,
      'champions_pedido_id', v_lote.champions_pedido_id,
      'champions_item_id', v_lote.champions_item_id,
      'singu_fornecedor_id', nullif(btrim(v_lote.singu_fornecedor_id), '')
    ));
    v_dados := COALESCE(v_ev -> 'dados', '{}'::jsonb)
      || COALESCE(v_ev -> 'ids', '{}'::jsonb)          -- ids internos do Estoki
      || jsonb_strip_nulls(jsonb_build_object(
           'aprovado_em', v_lote.data_fim,
           'quantidade_aprovada', COALESCE(v_lote.quantidade_aprovada, 0),
           'lote', nullif(btrim(v_lote.numero_lote), '')
         ));
    v_id := public.estoki_evento_publicar('triagem.ok', COALESCE(v_ev ->> 'origem', 'estoki'), v_dados, v_ids, v_chave, 1);
  EXCEPTION WHEN others THEN
    INSERT INTO public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    VALUES ('triagem.ok', v_chave, 'estoki', left('erro:' || SQLSTATE || ':' || SQLERRM, 500));
    RETURN NULL;
  END;
  RETURN v_id;                                         -- null = sem destino ativo (o kit registra)
END
$function$;

GRANT EXECUTE ON FUNCTION public.publicar_triagem_ok(uuid) TO authenticated, service_role;
