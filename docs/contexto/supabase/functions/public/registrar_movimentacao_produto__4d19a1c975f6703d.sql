CREATE OR REPLACE FUNCTION public.registrar_movimentacao_produto(p_produto_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_posicao_destino uuid DEFAULT NULL::uuid, p_posicao_origem uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid;
  v_hist_id uuid;
  v_saldo integer;
  v_alvo uuid;
  v_evento text;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório' USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF NOT public.pode_movimentar_estoque(v_user_id, public.effective_tenant_id()) THEN
    RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF p_produto_id IS NULL THEN
    RAISE EXCEPTION 'produto_id é obrigatório' USING ERRCODE = 'null_value_not_allowed';
  END IF;

  IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
    RAISE EXCEPTION 'Quantidade deve ser maior que zero (recebido: %)', p_quantidade
      USING ERRCODE = 'check_violation';
  END IF;

  -- SECURITY DEFINER nao passa por RLS: produto e posicoes tem de ser da unidade de quem movimenta.
  IF NOT EXISTS (SELECT 1 FROM public.produtos p
                  WHERE p.id = p_produto_id AND p.tenant_id = public.effective_tenant_id())
     OR EXISTS (SELECT 1 FROM public.posicoes_estoque pe
                 WHERE pe.id IN (p_posicao_destino, p_posicao_origem)
                   AND pe.tenant_id IS DISTINCT FROM public.effective_tenant_id()) THEN
    RAISE EXCEPTION 'Produto ou posição não encontrado nesta unidade' USING ERRCODE = 'no_data_found';
  END IF;

  -- Mapa p_tipo -> rotulo valido de tipo_evento_rastreamento (ver nota no topo).
  -- `transferencia` vira `armazenamento`, o mesmo que a RPC move_stock ja usava.
  v_evento := CASE p_tipo
    WHEN 'recebimento_nf' THEN 'recebimento_nf'
    WHEN 'recebimento_entrada' THEN 'recebimento_nf'
    WHEN 'armazenamento' THEN 'armazenamento'
    WHEN 'armazenamento_pallet' THEN 'armazenamento'
    WHEN 'transferencia' THEN 'armazenamento'
    WHEN 'retorno_da_gravacao' THEN 'armazenamento'
    WHEN 'retorno_do_manuseio' THEN 'armazenamento'
    WHEN 'setor_conserto_saida' THEN 'armazenamento'
    WHEN 'devolucao' THEN 'devolucao'
    WHEN 'saida_para_gravacao' THEN 'saida_transporte'
    WHEN 'saida_para_manuseio' THEN 'saida_transporte'
    WHEN 'setor_conserto_entrada' THEN 'saida_transporte'
    WHEN 'saida_transporte' THEN 'saida_transporte'
    WHEN 'expedicao_saida_liberado' THEN 'saida_transporte'
    WHEN 'devolucao_fornecedor' THEN 'saida_transporte'
    WHEN 'expedicao_saida_conferencia' THEN 'conferencia_expedicao'
    WHEN 'separacao' THEN 'separacao'
    WHEN 'carregamento' THEN 'carregamento'
    WHEN 'entrega' THEN 'entrega'
    WHEN 'perda_confirmada' THEN 'perda_confirmada'
    WHEN 'conferencia' THEN 'conferencia'
    WHEN 'triagem_inicio' THEN 'triagem_inicio'
    WHEN 'triagem_fim' THEN 'triagem_fim'
    WHEN 'triagem_conferencia' THEN 'triagem_fim'
    WHEN 'reserva' THEN 'reserva'
    WHEN 'ajuste_estoque' THEN 'ajuste_estoque'
    ELSE NULL
  END;

  IF v_evento IS NULL THEN
    RAISE EXCEPTION 'Tipo de movimentação % não tem evento de rastreamento equivalente', p_tipo
      USING ERRCODE = 'check_violation';
  END IF;

  IF p_tipo = 'transferencia' THEN
    IF p_posicao_origem IS NULL OR p_posicao_destino IS NULL THEN
      RAISE EXCEPTION 'Transferência exige posição de origem e de destino'
        USING ERRCODE = 'null_value_not_allowed';
    END IF;

    SELECT quantidade INTO v_saldo
      FROM public.estoque_posicao
     WHERE produto_id = p_produto_id AND posicao_id = p_posicao_origem AND lote_id IS NULL
       FOR UPDATE;

    IF v_saldo IS NULL OR v_saldo < p_quantidade THEN
      RAISE EXCEPTION 'Saldo insuficiente na origem: tem %, pediu %',
        COALESCE(v_saldo, 0), p_quantidade USING ERRCODE = 'check_violation';
    END IF;

    UPDATE public.estoque_posicao
       SET quantidade = quantidade - p_quantidade, updated_at = now()
     WHERE produto_id = p_produto_id AND posicao_id = p_posicao_origem AND lote_id IS NULL;

    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade)
    VALUES (p_produto_id, p_posicao_destino, NULL, p_quantidade)
    ON CONFLICT (posicao_id, produto_id, lote_id)
    DO UPDATE SET quantidade = public.estoque_posicao.quantidade + EXCLUDED.quantidade,
                  updated_at = now();

    v_alvo := p_posicao_destino;

  ELSIF p_tipo IN ('recebimento_nf', 'recebimento_entrada', 'armazenamento',
                   'armazenamento_pallet', 'retorno_da_gravacao', 'retorno_do_manuseio',
                   'devolucao', 'setor_conserto_saida') THEN
    IF p_posicao_destino IS NULL THEN
      RAISE EXCEPTION 'Entrada (%) exige posição de destino', p_tipo
        USING ERRCODE = 'null_value_not_allowed';
    END IF;

    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade)
    VALUES (p_produto_id, p_posicao_destino, NULL, p_quantidade)
    ON CONFLICT (posicao_id, produto_id, lote_id)
    DO UPDATE SET quantidade = public.estoque_posicao.quantidade + EXCLUDED.quantidade,
                  updated_at = now();

    v_alvo := p_posicao_destino;

  ELSIF p_tipo IN ('saida_para_gravacao', 'saida_para_manuseio', 'saida_transporte',
                   'separacao', 'carregamento', 'entrega', 'expedicao_saida_conferencia',
                   'expedicao_saida_liberado', 'devolucao_fornecedor', 'perda_confirmada',
                   'setor_conserto_entrada') THEN
    v_alvo := COALESCE(p_posicao_origem, p_posicao_destino);
    IF v_alvo IS NULL THEN
      RAISE EXCEPTION 'Saída (%) exige a posição de onde o material sai', p_tipo
        USING ERRCODE = 'null_value_not_allowed';
    END IF;

    SELECT quantidade INTO v_saldo
      FROM public.estoque_posicao
     WHERE produto_id = p_produto_id AND posicao_id = v_alvo AND lote_id IS NULL
       FOR UPDATE;

    IF v_saldo IS NULL OR v_saldo < p_quantidade THEN
      RAISE EXCEPTION 'Saldo insuficiente na posição: tem %, pediu %',
        COALESCE(v_saldo, 0), p_quantidade USING ERRCODE = 'check_violation';
    END IF;

    UPDATE public.estoque_posicao
       SET quantidade = quantidade - p_quantidade, updated_at = now()
     WHERE produto_id = p_produto_id AND posicao_id = v_alvo AND lote_id IS NULL;

  ELSIF p_tipo = 'ajuste_estoque' THEN
    IF p_posicao_destino IS NULL THEN
      RAISE EXCEPTION 'Ajuste exige a posição a corrigir' USING ERRCODE = 'null_value_not_allowed';
    END IF;

    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade)
    VALUES (p_produto_id, p_posicao_destino, NULL, p_quantidade)
    ON CONFLICT (posicao_id, produto_id, lote_id)
    DO UPDATE SET quantidade = EXCLUDED.quantidade, updated_at = now();

    v_alvo := p_posicao_destino;

  ELSIF p_tipo IN ('conferencia', 'triagem_inicio', 'triagem_fim', 'triagem_conferencia',
                   'reserva') THEN
    v_alvo := COALESCE(p_posicao_destino, p_posicao_origem);

  ELSE
    RAISE EXCEPTION 'Tipo de movimentação % não tem efeito definido sobre o saldo', p_tipo
      USING ERRCODE = 'check_violation';
  END IF;

  INSERT INTO public.rastreamento_historico (
    produto_id, posicao_id, tipo_evento, descricao, quantidade, operador_id, detalhes
  ) VALUES (
    p_produto_id,
    v_alvo,
    v_evento::tipo_evento_rastreamento,
    p_descricao,
    p_quantidade,
    v_user_id,
    jsonb_build_object('posicao_origem', p_posicao_origem, 'posicao_destino', p_posicao_destino)
  ) RETURNING id INTO v_hist_id;

  RETURN v_hist_id;
END;
$function$
