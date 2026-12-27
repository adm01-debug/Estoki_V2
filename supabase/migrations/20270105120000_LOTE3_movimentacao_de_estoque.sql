-- LOTE 3 - MOVIMENTACAO DE ESTOQUE (F313 e a exigencia de papel, que nunca foram ao banco)
--
-- Substitui 20261226110000 e 20261230120000, arquivadas em _archived/2026-12-27-nunca-aplicadas.
--   * Entrega, perda, devolucao e ajuste passam a mexer no saldo do lote; antes so o historico era
--     gravado e o saldo do lote ficava diferente do que ha na posicao.
--   * O ajuste segue o sentido. Na original todo ajuste BAIXAVA o lote, inclusive o que coloca
--     material na posicao: posicao subia e lote descia.
--   * Conta sem papel nao movimenta estoque, com ou sem lote (antes, so exigia login).
--   * Movimentacao sem lote confere se produto e posicoes sao da unidade de quem movimenta.
--
-- So troca o corpo de duas funcoes; permissoes ficam como estao. Nenhum dado muda. Idempotente.
-- Volta: estado-anterior-estoki/volta-lote3.sql (coordenacao).

-- Etapa 174 (2/2) — `move_stock` medido em producao em 16/12/2026.
--
-- O corpo comeca com `v_auth_user := auth.uid()` e recusa quando nulo; e deriva o tenant de
-- `effective_tenant_id()`. A edge `transfer-stock` (index.ts:73) chama o RPC com a
-- SERVICE_ROLE_KEY, onde `auth.uid()` e `effective_tenant_id()` valem NULL — ou seja, a rota de
-- transferencia da UI falhava sempre em 'Usuario autenticado obrigatorio'. Mesmo que passasse,
-- `estoque_posicao.tenant_id` e `rastreamento_historico.tenant_id` sao NOT NULL com default
-- `effective_tenant_id()`, entao os dois INSERTs estourariam `23502`.
--
-- Correcao sem mudar assinatura: o usuario efetivo cai para `p_operador_id` (que a edge ja
-- preenche com a sessao validada) e o tenant e derivado do lote/posicoes quando o JWT nao traz.
-- Quando o chamador TEM claim de tenant (usuario authenticated chamando direto), o
-- comportamento antigo e mantido — as guardas comparam com o tenant do JWT, como antes.
CREATE OR REPLACE FUNCTION public.move_stock(
  p_lote_id uuid,
  p_from_posicao_id uuid,
  p_to_posicao_id uuid,
  p_quantidade numeric,
  p_operador_id uuid,
  p_tipo_evento text,
  p_descricao text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
    v_produto_id UUID;
    v_jwt_tenant UUID := public.effective_tenant_id();
    v_tenant UUID;
    v_auth_user UUID;
    v_lote_tenant UUID;
    v_from_tenant UUID;
    v_to_tenant UUID;
    v_from_warehouse UUID;
    v_to_warehouse UUID;
BEGIN
    v_auth_user := COALESCE(auth.uid(), p_operador_id);

    IF v_auth_user IS NULL THEN
        RAISE EXCEPTION 'Usuário autenticado obrigatório';
    END IF;

    IF p_operador_id IS DISTINCT FROM v_auth_user
       AND NOT (public.has_role(v_auth_user, 'admin') OR public.has_role(v_auth_user, 'supervisor')) THEN
        RAISE EXCEPTION 'Operador inválido para a sessão atual';
    END IF;

    IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
        RAISE EXCEPTION 'Quantidade deve ser maior que zero';
    END IF;

    IF p_from_posicao_id IS NULL AND p_to_posicao_id IS NULL THEN
        RAISE EXCEPTION 'Informe posição de origem ou destino';
    END IF;

    SELECT tenant_id, produto_id INTO v_lote_tenant, v_produto_id
    FROM public.lotes
    WHERE id = p_lote_id
    FOR UPDATE;

    IF v_produto_id IS NULL THEN
        RAISE EXCEPTION 'Lote não encontrado';
    END IF;

    IF p_from_posicao_id IS NOT NULL THEN
        SELECT tenant_id, warehouse_id INTO v_from_tenant, v_from_warehouse
        FROM public.posicoes_estoque WHERE id = p_from_posicao_id;
    END IF;

    IF p_to_posicao_id IS NOT NULL THEN
        SELECT tenant_id, warehouse_id INTO v_to_tenant, v_to_warehouse
        FROM public.posicoes_estoque WHERE id = p_to_posicao_id;
    END IF;

    -- Tenant efetivo: claim do JWT quando existe; senao o contexto real dos objetos.
    v_tenant := COALESCE(v_jwt_tenant, v_lote_tenant, v_from_tenant, v_to_tenant);

    IF v_tenant IS NULL THEN
        RAISE EXCEPTION 'Não foi possível determinar o tenant da movimentação';
    END IF;

    -- Guarda de tenant e de filial. IS DISTINCT FROM, nunca <>: compara com NULL sem virar NULL.
    IF v_lote_tenant IS NOT NULL AND v_lote_tenant IS DISTINCT FROM v_tenant THEN
        RAISE EXCEPTION 'Lote de outro tenant';
    END IF;

    IF v_from_tenant IS NOT NULL AND v_from_tenant IS DISTINCT FROM v_tenant THEN
        RAISE EXCEPTION 'Posição de origem de outro tenant';
    END IF;

    IF v_to_tenant IS NOT NULL AND v_to_tenant IS DISTINCT FROM v_tenant THEN
        RAISE EXCEPTION 'Posição de destino de outro tenant';
    END IF;

    IF p_from_posicao_id IS NOT NULL AND p_to_posicao_id IS NOT NULL
       AND v_from_warehouse IS NOT NULL AND v_to_warehouse IS NOT NULL
       AND v_from_warehouse IS DISTINCT FROM v_to_warehouse THEN
        RAISE EXCEPTION 'Origem e destino em filiais diferentes';
    END IF;

    -- Sem claim de tenant (chamada service_role de edge) a autorizacao nao pode vir do RLS.
    IF v_jwt_tenant IS NULL
       AND NOT (public.is_tenant_member(v_tenant, v_auth_user) OR public.has_role(v_auth_user, 'admin')) THEN
        RAISE EXCEPTION 'Operador não pertence ao tenant da movimentação';
    END IF;

    -- Mesma regra da movimentacao sem lote: quem nao tem papel nao mexe em saldo. Le `user_roles`
    -- direto porque, vindo de edge, `has_role` nao tem a unidade da sessao para comparar.
    IF NOT EXISTS (
        SELECT 1 FROM public.user_roles ur
        WHERE ur.user_id = v_auth_user
          AND ur.role IN ('admin', 'supervisor', 'operador')
          AND (ur.tenant_id IS NULL OR ur.tenant_id = v_tenant)
    ) THEN
        RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    IF p_from_posicao_id IS NOT NULL THEN
        UPDATE public.estoque_posicao
        SET quantidade = quantidade - p_quantidade,
            updated_at = now()
        WHERE lote_id = p_lote_id
          AND posicao_id = p_from_posicao_id
          AND tenant_id = v_tenant
          AND quantidade >= p_quantidade;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Saldo insuficiente na posição de origem';
        END IF;

        DELETE FROM public.estoque_posicao
        WHERE lote_id = p_lote_id AND posicao_id = p_from_posicao_id
          AND tenant_id = v_tenant AND quantidade <= 0;

        IF NOT EXISTS (
            SELECT 1 FROM public.estoque_posicao
            WHERE posicao_id = p_from_posicao_id AND tenant_id = v_tenant
        ) THEN
            UPDATE public.posicoes_estoque SET status = 'livre', updated_at = now() WHERE id = p_from_posicao_id;
        END IF;
    END IF;

    IF p_to_posicao_id IS NOT NULL THEN
        INSERT INTO public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, data_entrada, tenant_id)
        VALUES (p_to_posicao_id, v_produto_id, p_lote_id, p_quantidade, now(), v_tenant)
        ON CONFLICT (posicao_id, produto_id, lote_id)
        DO UPDATE SET quantidade = estoque_posicao.quantidade + p_quantidade,
                      updated_at = now();

        UPDATE public.posicoes_estoque SET status = 'ocupado', updated_at = now() WHERE id = p_to_posicao_id;
    END IF;

    -- F313: o saldo do lote acompanha o efeito fisico de CADA evento do enum, nao so
    -- saida_transporte/separacao/recebimento_nf. O ajuste segue o sentido: material que entra na
    -- posicao soma, material que sai dela baixa. Eventos neutros (`conferencia`, `triagem_*`,
    -- `armazenamento`, `reserva`, `conferencia_expedicao`, `carregamento`) so registram o historico.
    IF p_tipo_evento IN ('separacao', 'saida_transporte', 'entrega', 'perda_confirmada')
       OR (p_tipo_evento = 'ajuste_estoque' AND p_from_posicao_id IS NOT NULL AND p_to_posicao_id IS NULL) THEN
        UPDATE public.lotes
        SET quantidade_atual = quantidade_atual - p_quantidade,
            updated_at = now()
        WHERE id = p_lote_id AND quantidade_atual >= p_quantidade;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Saldo insuficiente no lote';
        END IF;
    ELSIF p_tipo_evento IN ('recebimento_nf', 'devolucao')
       OR (p_tipo_evento = 'ajuste_estoque' AND p_to_posicao_id IS NOT NULL AND p_from_posicao_id IS NULL) THEN
        UPDATE public.lotes
        SET quantidade_atual = quantidade_atual + p_quantidade,
            updated_at = now()
        WHERE id = p_lote_id;
    END IF;

    INSERT INTO public.rastreamento_historico (
        tipo_evento,
        produto_id,
        lote_id,
        quantidade,
        localizacao,
        descricao,
        operador_id,
        created_at,
        tenant_id
    ) VALUES (
        p_tipo_evento::public.tipo_evento_rastreamento,
        v_produto_id,
        p_lote_id,
        p_quantidade,
        (SELECT codigo FROM public.posicoes_estoque WHERE id = COALESCE(p_to_posicao_id, p_from_posicao_id)),
        p_descricao,
        p_operador_id,
        now(),
        v_tenant
    );
END;
$function$;

CREATE OR REPLACE FUNCTION public.registrar_movimentacao_produto(p_produto_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_posicao_destino uuid DEFAULT NULL::uuid, p_posicao_origem uuid DEFAULT NULL::uuid) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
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

  IF NOT (public.has_role(v_user_id, 'admin') OR public.has_role(v_user_id, 'supervisor')
          OR public.has_role(v_user_id, 'operador')) THEN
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
$$;
