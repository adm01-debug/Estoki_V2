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

  INSERT INTO public.stock_movements (
    product_id, type, quantity, from_location, to_location, user_id, tenant_id
  ) VALUES (
    p_produto_id, 'transferencia', p_quantidade, p_origem_id, p_destino_id, v_auth_user, v_tenant
  );

  RETURN json_build_object('success', true, 'message', 'Transferência realizada com sucesso');
END;
$function$
