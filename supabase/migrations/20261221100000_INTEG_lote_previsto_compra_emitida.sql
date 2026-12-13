-- =============================================================================
-- Corrente "compra → recebimento → triagem ok → Finance", PR 3
-- (anexo PLANO-CORRENTE-COMPRA-TRIAGEM do manual do ecossistema).
--
-- O Estoki recebe `compra.emitida` v1 do Supply (contrato
-- `contratos/eventos/compra.emitida/v1.json` do kit promo-tarefas) e cada item da
-- ordem de compra vira um LOTE PREVISTO: status `aguardando`, `quantidade_pedida`,
-- `previsao_chegada` e `pedido_compra` = número da OC.
--
-- Depende de 20261221090000_INTEG_promo_eventos.sql: a edge `eventos-inbox` confere
-- a assinatura e grava em `evento_inbox` sem duplicar (`eventos_receber`, trava no
-- `evento_id`); este arquivo liga o que o Estoki faz com cada tipo, por gatilho
-- nessa tabela, como o kit prevê e como o Finance já faz com `pagamento.solicitado`
-- (Promo_Finance_V2 20261214100100_recebe_pagamento_solicitado.sql, seção 7).
--
-- Regras:
--   * `lotes` ganha os 4 ids que viajam pela corrente: `supply_pedido_compra_id`,
--     `champions_pedido_id`, `champions_item_id` e `singu_fornecedor_id`. Sem eles o
--     `triagem.ok` (PR 4) não tem como casar com a parcela do Finance;
--   * regra do dono N2 (13/12/2026): uma OC pode juntar itens de vários pedidos do
--     Champions e a triagem libera POR ITEM do Champions. Então nasce um lote por
--     item de `dados.itens`; o `champions_pedido_id` do item (campo extra do item,
--     o contrato aceita) vence o de `ids`;
--   * produto: o contrato v1 não traz o produto do Estoki. O item precisa trazer o
--     SKU (`sku`, `produto_sku`, `codigo` ou `produto_codigo` = `produtos.codigo` do
--     Supply), casado com `produtos.sku`. Sem SKU, ou SKU que não existe aqui, o
--     evento NÃO vira lote: fica em `evento_inbox_erros` com o motivo e volta por
--     `reprocessar_evento_recebido` depois do cadastro;
--   * o lote previsto não é estoque: `quantidade_inicial` = `quantidade_atual` = 0;
--     o físico entra na conferência do recebimento, como no lote manual;
--   * o mesmo evento 2× não passa do `evento_inbox`; outro evento da mesma OC
--     (Supply reenviando) cai na trava (OC, item do Champions, produto) e não cria
--     o 2º lote;
--   * evento com dado incompleto não quebra nada: tudo do processamento é desfeito,
--     o evento continua guardado em `evento_inbox` e o motivo vai para
--     `evento_inbox_erros`.
-- =============================================================================

-- 1. Ids da corrente no lote -----------------------------------------------------
ALTER TABLE public.lotes ADD COLUMN IF NOT EXISTS supply_pedido_compra_id text;
ALTER TABLE public.lotes ADD COLUMN IF NOT EXISTS champions_pedido_id text;
ALTER TABLE public.lotes ADD COLUMN IF NOT EXISTS champions_item_id text;
ALTER TABLE public.lotes ADD COLUMN IF NOT EXISTS singu_fornecedor_id text;

COMMENT ON COLUMN public.lotes.supply_pedido_compra_id IS
  'Id da ordem de compra no Supply (pedidos.id), vindo do evento compra.emitida.';
COMMENT ON COLUMN public.lotes.champions_pedido_id IS
  'Id do pedido de venda no Champions (orders.id) que originou o item comprado.';
COMMENT ON COLUMN public.lotes.champions_item_id IS
  'Id do item do pedido no Champions (order_items.id): a triagem libera por item (N2).';
COMMENT ON COLUMN public.lotes.singu_fornecedor_id IS
  'Id do fornecedor no Singu (fornecedores.singu_company_id do Supply).';

-- Um lote por (OC, item do Champions, produto): o reenvio da mesma OC não duplica.
CREATE UNIQUE INDEX IF NOT EXISTS lotes_compra_item_produto_uidx
  ON public.lotes (supply_pedido_compra_id, champions_item_id, produto_id)
  WHERE supply_pedido_compra_id IS NOT NULL AND champions_item_id IS NOT NULL;

-- 2. Evento recebido que não pôde ser processado ----------------------------------
--    O evento continua em evento_inbox; nada é apagado.
CREATE TABLE IF NOT EXISTS public.evento_inbox_erros (
  evento_id    uuid PRIMARY KEY REFERENCES public.evento_inbox (evento_id),
  tipo         text NOT NULL,
  erro         text NOT NULL,
  tentativas   int NOT NULL DEFAULT 1,
  primeiro_em  timestamptz NOT NULL DEFAULT now(),
  ultimo_em    timestamptz NOT NULL DEFAULT now(),
  resolvido_em timestamptz
);

ALTER TABLE public.evento_inbox_erros ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.evento_inbox_erros FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.evento_inbox_erros TO service_role;
DROP POLICY IF EXISTS evento_inbox_erros_service_role ON public.evento_inbox_erros;
CREATE POLICY evento_inbox_erros_service_role ON public.evento_inbox_erros
  FOR ALL TO service_role USING (true) WITH CHECK (true);
-- Sem policy para anon/authenticated = nenhuma linha.

-- 3. compra.emitida → lote previsto -------------------------------------------------
-- Devolve quantos lotes novos nasceram (0 = todos já existiam). Erro de dado levanta
-- exceção; quem chama (processar_evento_recebido) desfaz e registra.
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
$fn$;

COMMENT ON FUNCTION public.lote_previsto_de_compra_emitida(jsonb, jsonb) IS
  'PR 3 da corrente compra→triagem: transforma compra.emitida v1 em um lote previsto por item (status aguardando).';

-- 4. Despacho por tipo (gatilho no evento_inbox do kit) -----------------------------
CREATE OR REPLACE FUNCTION public.processar_evento_recebido(p_evento_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
DECLARE
  e public.evento_inbox%ROWTYPE;
BEGIN
  -- Só service_role (sem usuário na sessão) ou o próprio gatilho; sem EXECUTE para
  -- anon/authenticated (seção 6).
  IF auth.uid() IS NOT NULL THEN
    RAISE EXCEPTION 'processar_evento_recebido é só do service_role' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO e FROM public.evento_inbox WHERE evento_id = p_evento_id;
  IF NOT FOUND OR e.processado_em IS NOT NULL THEN
    RETURN false;
  END IF;
  IF e.tipo <> 'compra.emitida' THEN
    RETURN false;                                     -- tipo que o Estoki ainda não trata
  END IF;

  BEGIN
    IF COALESCE(e.origem, '') NOT IN ('supply', 'promo_supply') THEN
      RAISE EXCEPTION 'compra.emitida de origem não aceita: %', COALESCE(e.origem, '(vazia)');
    END IF;
    PERFORM public.lote_previsto_de_compra_emitida(e.ids, e.dados);

    UPDATE public.evento_inbox SET processado_em = now() WHERE evento_id = e.evento_id;
    UPDATE public.evento_inbox_erros SET resolvido_em = now()
     WHERE evento_id = e.evento_id AND resolvido_em IS NULL;
    RETURN true;
  EXCEPTION WHEN others THEN
    -- Tudo do bloco foi desfeito; o evento fica guardado e a falha registrada.
    INSERT INTO public.evento_inbox_erros (evento_id, tipo, erro)
    VALUES (e.evento_id, e.tipo, left(SQLERRM, 2000))
    ON CONFLICT (evento_id) DO UPDATE
      SET erro = EXCLUDED.erro, tentativas = public.evento_inbox_erros.tentativas + 1,
          ultimo_em = now(), resolvido_em = NULL;
    RETURN false;
  END;
END
$fn$;

COMMENT ON FUNCTION public.processar_evento_recebido(uuid) IS
  'Processa um evento do evento_inbox pelo tipo (hoje: compra.emitida). Falha vai para evento_inbox_erros. Só service_role.';

CREATE OR REPLACE FUNCTION public.evento_inbox_ao_receber()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
BEGIN
  PERFORM public.processar_evento_recebido(NEW.evento_id);
  RETURN NULL;
END
$fn$;

-- INSERT: evento novo. UPDATE que limpa processado_em: `eventos_reprocessar_entrada`
-- do kit (correção de regra) volta a passar pelo processador.
DROP TRIGGER IF EXISTS trg_evento_inbox_processar ON public.evento_inbox;
CREATE TRIGGER trg_evento_inbox_processar
  AFTER INSERT ON public.evento_inbox
  FOR EACH ROW EXECUTE FUNCTION public.evento_inbox_ao_receber();

DROP TRIGGER IF EXISTS trg_evento_inbox_reprocessar ON public.evento_inbox;
CREATE TRIGGER trg_evento_inbox_reprocessar
  AFTER UPDATE OF processado_em ON public.evento_inbox
  FOR EACH ROW
  WHEN (OLD.processado_em IS NOT NULL AND NEW.processado_em IS NULL)
  EXECUTE FUNCTION public.evento_inbox_ao_receber();

-- 5. Reprocessar depois de corrigir o cadastro (ex.: SKU que faltava). Só service_role.
CREATE OR REPLACE FUNCTION public.reprocessar_evento_recebido(p_evento_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    RAISE EXCEPTION 'reprocessar_evento_recebido é só do service_role' USING ERRCODE = '42501';
  END IF;
  RETURN public.processar_evento_recebido(p_evento_id);
END
$fn$;

-- 6. Privilégios das funções ---------------------------------------------------------
REVOKE ALL ON FUNCTION public.lote_previsto_de_compra_emitida(jsonb, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.processar_evento_recebido(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.evento_inbox_ao_receber() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.reprocessar_evento_recebido(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reprocessar_evento_recebido(uuid) TO service_role;
