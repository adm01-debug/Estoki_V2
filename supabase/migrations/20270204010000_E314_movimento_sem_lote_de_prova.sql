-- E314 - saida e transferencia do lote da prova diaria nao viram movimento de estoque.
--
-- `stock_movements` nao guarda o lote: o que entra ali conta no giro mensal
-- (calcular_giro_mensal) e nos relatorios sem ter como ser separado depois. As duas funcoes que
-- escrevem nela passam a pular o lote marcado (lotes.eh_teste, 20270114000000). O registro em
-- rastreamento_historico e o saldo continuam iguais; nada e apagado.
--
-- Corpos: rastreamento_registrar_movimento da 20270129000000 e transferir_estoque da
-- 20270105120000, iguais aos de producao, so com a condicao a mais. SECURITY DEFINER,
-- search_path e permissoes mantidos. Nao ha tabela nova (RLS inalterada).
-- Volta: supabase/rollbacks/20270204010000_E314_movimento_sem_lote_de_prova.volta.sql

BEGIN;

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

  -- E314: saida de lote de prova fica so no rastreamento; `stock_movements` nao guarda o lote.
  IF EXISTS (SELECT 1 FROM public.lotes l WHERE l.id = NEW.lote_id AND l.eh_teste) THEN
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

CREATE OR REPLACE FUNCTION public.transferir_estoque(p_produto_id uuid, p_origem_id uuid, p_destino_id uuid, p_quantidade integer, p_lote_id uuid DEFAULT NULL::uuid, p_user_id uuid DEFAULT NULL::uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_saldo_origem  integer;
  -- A sessao manda: p_user_id so vale quando quem chama e a edge, que nao tem sessao.
  v_auth_user     uuid := COALESCE(auth.uid(), p_user_id);
  v_tenant        uuid;
  v_tenant_dest   uuid;
  v_from_wh       uuid;
  v_to_wh         uuid;
  v_produto_tenant uuid;
  v_lote_tenant   uuid;
  v_lote_produto  uuid;
BEGIN
  IF v_auth_user IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório';
  END IF;

  IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
    RAISE EXCEPTION 'Quantidade deve ser maior que zero';
  END IF;

  -- Tenant sai das posicoes, nunca do chamador: sob service_role effective_tenant_id() e nulo.
  SELECT tenant_id, warehouse_id INTO v_tenant, v_from_wh
  FROM public.posicoes_estoque WHERE id = p_origem_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Posição de origem não encontrada';
  END IF;

  SELECT tenant_id, warehouse_id INTO v_tenant_dest, v_to_wh
  FROM public.posicoes_estoque WHERE id = p_destino_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Posição de destino não encontrada';
  END IF;

  IF v_tenant_dest IS DISTINCT FROM v_tenant THEN
    RAISE EXCEPTION 'Posições de origem e destino em tenants diferentes';
  END IF;

  IF v_from_wh IS NOT NULL AND v_to_wh IS NOT NULL AND v_from_wh IS DISTINCT FROM v_to_wh THEN
    RAISE EXCEPTION 'Origem e destino em filiais diferentes';
  END IF;

  IF NOT (public.is_tenant_member(v_tenant, v_auth_user) OR public.has_role(v_auth_user, 'admin')) THEN
    RAISE EXCEPTION 'Usuário não pertence ao tenant da transferência';
  END IF;

  IF NOT public.pode_movimentar_estoque(v_auth_user, v_tenant) THEN
    RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT tenant_id INTO v_produto_tenant FROM public.produtos WHERE id = p_produto_id;
  IF v_produto_tenant IS NULL THEN
    RAISE EXCEPTION 'Produto não encontrado';
  END IF;
  IF v_produto_tenant IS DISTINCT FROM v_tenant THEN
    RAISE EXCEPTION 'Produto de outro tenant';
  END IF;

  IF p_lote_id IS NOT NULL THEN
    SELECT tenant_id, produto_id INTO v_lote_tenant, v_lote_produto
    FROM public.lotes WHERE id = p_lote_id;
    IF v_lote_produto IS NULL THEN
      RAISE EXCEPTION 'Lote não encontrado';
    END IF;
    IF v_lote_tenant IS DISTINCT FROM v_tenant THEN
      RAISE EXCEPTION 'Lote de outro tenant';
    END IF;
    IF v_lote_produto IS DISTINCT FROM p_produto_id THEN
      RAISE EXCEPTION 'Lote pertence a outro produto';
    END IF;
  END IF;

  SELECT quantidade INTO v_saldo_origem
  FROM public.estoque_posicao
  WHERE produto_id = p_produto_id
    AND posicao_id = p_origem_id
    AND tenant_id = v_tenant
    AND lote_id IS NOT DISTINCT FROM p_lote_id
  FOR UPDATE;

  IF v_saldo_origem IS NULL OR v_saldo_origem < p_quantidade THEN
    RETURN json_build_object('success', false, 'error', 'Saldo insuficiente na origem');
  END IF;

  UPDATE public.estoque_posicao
  SET quantidade = quantidade - p_quantidade,
      updated_at = now()
  WHERE produto_id = p_produto_id
    AND posicao_id = p_origem_id
    AND tenant_id = v_tenant
    AND lote_id IS NOT DISTINCT FROM p_lote_id;

  INSERT INTO public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, data_entrada, tenant_id)
  VALUES (p_destino_id, p_produto_id, p_lote_id, p_quantidade, now(), v_tenant)
  ON CONFLICT ON CONSTRAINT estoque_posicao_posicao_id_produto_id_lote_id_key
  DO UPDATE SET quantidade = public.estoque_posicao.quantidade + p_quantidade,
                updated_at = now();

  -- E314: transferencia de lote de prova nao vira movimento (`stock_movements` nao guarda o lote).
  IF NOT EXISTS (SELECT 1 FROM public.lotes l WHERE l.id = p_lote_id AND l.eh_teste) THEN
    INSERT INTO public.stock_movements (
      product_id, type, quantity, from_location, to_location, user_id, tenant_id
    ) VALUES (
      p_produto_id, 'transferencia', p_quantidade, p_origem_id, p_destino_id, v_auth_user, v_tenant
    );
  END IF;

  RETURN json_build_object('success', true, 'message', 'Transferência realizada com sucesso');
END;
$function$;

REVOKE ALL ON FUNCTION public.rastreamento_registrar_movimento() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rastreamento_registrar_movimento() TO service_role;
REVOKE ALL ON FUNCTION public.transferir_estoque(uuid, uuid, uuid, integer, uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.transferir_estoque(uuid, uuid, uuid, integer, uuid, uuid) TO authenticated, service_role;

COMMIT;
