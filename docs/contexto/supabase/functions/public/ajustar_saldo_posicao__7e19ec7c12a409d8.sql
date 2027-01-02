CREATE OR REPLACE FUNCTION public.ajustar_saldo_posicao(p_produto_id uuid, p_posicao_id uuid, p_quantidade integer)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_saldo integer;
BEGIN
  -- Chamada pela devolucao (mover_status_devolucao) e aberta a quem tem login: confere quem pede.
  IF auth.uid() IS NOT NULL THEN
    IF NOT public.pode_movimentar_estoque(auth.uid(), public.effective_tenant_id()) THEN
      RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.produtos p
                    WHERE p.id = p_produto_id AND p.tenant_id = public.effective_tenant_id())
       OR NOT EXISTS (SELECT 1 FROM public.posicoes_estoque pe
                       WHERE pe.id = p_posicao_id AND pe.tenant_id = public.effective_tenant_id()) THEN
      RAISE EXCEPTION 'Produto ou posição não encontrado nesta unidade' USING ERRCODE = 'no_data_found';
    END IF;
  ELSIF COALESCE(auth.role(), 'service_role') <> 'service_role' THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório' USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF p_quantidade = 0 THEN
    SELECT quantidade INTO v_saldo
    FROM public.estoque_posicao
    WHERE produto_id = p_produto_id AND posicao_id = p_posicao_id AND lote_id IS NULL;
    RETURN COALESCE(v_saldo, 0);
  END IF;

  SELECT quantidade INTO v_saldo
  FROM public.estoque_posicao
  WHERE produto_id = p_produto_id AND posicao_id = p_posicao_id AND lote_id IS NULL
  FOR UPDATE;

  IF v_saldo IS NULL THEN
    IF p_quantidade < 0 THEN
      RAISE EXCEPTION 'Sem saldo do produto % na posicao %', p_produto_id, p_posicao_id
        USING ERRCODE = 'no_data_found';
    END IF;
    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade, tenant_id)
    VALUES (p_produto_id, p_posicao_id, NULL, p_quantidade, public.effective_tenant_id());
    RETURN p_quantidade;
  END IF;

  IF v_saldo + p_quantidade < 0 THEN
    RAISE EXCEPTION 'Saldo insuficiente do produto % na posicao % (tem %, precisa %)',
      p_produto_id, p_posicao_id, v_saldo, abs(p_quantidade)
      USING ERRCODE = 'check_violation';
  END IF;

  UPDATE public.estoque_posicao
  SET quantidade = quantidade + p_quantidade,
      updated_at = now()
  WHERE produto_id = p_produto_id AND posicao_id = p_posicao_id AND lote_id IS NULL;

  RETURN v_saldo + p_quantidade;
END;
$function$
