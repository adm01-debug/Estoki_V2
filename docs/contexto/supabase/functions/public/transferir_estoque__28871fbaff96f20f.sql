CREATE OR REPLACE FUNCTION public.transferir_estoque(p_produto_id uuid, p_origem_id uuid, p_destino_id uuid, p_quantidade integer, p_lote_id uuid DEFAULT NULL::uuid, p_user_id uuid DEFAULT NULL::uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_saldo_origem integer;
  v_auth_user uuid := COALESCE(p_user_id, auth.uid());
BEGIN
  IF v_auth_user IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório';
  END IF;

  SELECT quantidade INTO v_saldo_origem
  FROM public.estoque_posicao
  WHERE produto_id = p_produto_id
    AND posicao_id = p_origem_id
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
    AND lote_id IS NOT DISTINCT FROM p_lote_id;

  -- O UPDATE abaixo trava a linha de destino (row lock implicito), como o SELECT ... FOR UPDATE
  -- da origem acima; se nao houver linha, o INSERT do IF NOT FOUND cria.
  UPDATE public.estoque_posicao
  SET quantidade = quantidade + p_quantidade,
      updated_at = now()
  WHERE posicao_id = p_destino_id
    AND produto_id = p_produto_id
    AND lote_id IS NOT DISTINCT FROM p_lote_id;

  IF NOT FOUND THEN
    INSERT INTO public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, data_entrada)
    VALUES (p_destino_id, p_produto_id, p_lote_id, p_quantidade, now());
  END IF;

  INSERT INTO public.stock_movements (
    product_id,
    type,
    quantity,
    from_location,
    to_location,
    user_id
  ) VALUES (
    p_produto_id,
    'transferencia',
    p_quantidade,
    p_origem_id,
    p_destino_id,
    v_auth_user
  );

  RETURN json_build_object('success', true, 'message', 'Transferência realizada com sucesso');
END;
$function$
