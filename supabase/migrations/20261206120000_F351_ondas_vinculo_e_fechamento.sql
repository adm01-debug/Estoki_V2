-- F351: a onda de separacao era maquina de estado de uma via. Nenhum ponto do codigo
-- gravava tarefas.onda_id, tarefas_concluidas nunca era incrementado e a onda ficava em
-- 'em_andamento' para sempre. Estas tres RPCs fecham o ciclo:
--   iniciar_onda_separacao     -> vincula as tarefas do escopo e abre a onda
--   sincronizar_onda_separacao -> recontagem idempotente + fechamento automatico
--   cancelar_onda_separacao    -> ja existe (20261205150000), nao e redefinida aqui
--
-- A verdade do progresso esta em tarefas.status; ondas_separacao.total_tarefas e
-- tarefas_concluidas sao apenas cache para a listagem.

-- ---------------------------------------------------------------------
-- iniciar_onda_separacao: vincula as tarefas de separacao pendentes do
-- escopo (zona_alvo/rota) a onda, aplica a prioridade da onda e a abre.
-- Idempotente: tarefas que ja pertenciam a onda continuam nela.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.iniciar_onda_separacao(
    p_onda_id UUID
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_onda RECORD;
    v_total INTEGER := 0;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    IF NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')) THEN
        RAISE EXCEPTION 'Permissao negada: apenas admin ou supervisor inicia onda';
    END IF;

    SELECT id, status, zona_alvo, rota, prioridade INTO v_onda
    FROM public.ondas_separacao
    WHERE id = p_onda_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Onda nao encontrada';
    END IF;
    IF v_onda.status IN ('concluida', 'cancelada') THEN
        RAISE EXCEPTION 'Onda ja esta %', v_onda.status;
    END IF;

    UPDATE public.tarefas
    SET onda_id = p_onda_id,
        -- rota so e sobrescrita quando a onda define uma; prioridade idem.
        rota = coalesce(nullif(trim(v_onda.rota), ''), rota),
        prioridade = coalesce(v_onda.prioridade, prioridade),
        updated_at = now()
    WHERE onda_id IS NULL
      AND tipo = 'separacao'
      AND status = 'pendente'
      AND (nullif(trim(v_onda.zona_alvo), '') IS NULL
           OR zona = trim(v_onda.zona_alvo))
      AND (nullif(trim(v_onda.rota), '') IS NULL
           OR rota IS NULL
           OR rota = trim(v_onda.rota));

    SELECT count(*)::INTEGER INTO v_total
    FROM public.tarefas
    WHERE onda_id = p_onda_id;

    UPDATE public.ondas_separacao
    SET status = 'em_andamento',
        data_inicio = coalesce(data_inicio, now()),
        total_tarefas = v_total,
        updated_at = now()
    WHERE id = p_onda_id;

    RETURN v_total;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.iniciar_onda_separacao(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.iniciar_onda_separacao(UUID) TO authenticated;

-- ---------------------------------------------------------------------
-- sincronizar_onda_separacao: recontagem idempotente. Fecha a onda quando
-- todas as tarefas vinculadas estao concluidas ou canceladas. Onda sem
-- tarefas nunca fecha sozinha.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sincronizar_onda_separacao(
    p_onda_id UUID
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_total INTEGER := 0;
    v_concluidas INTEGER := 0;
    v_status public.status_onda;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;

    SELECT status INTO v_status
    FROM public.ondas_separacao
    WHERE id = p_onda_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Onda nao encontrada';
    END IF;

    IF v_status = 'cancelada' THEN
        RETURN v_status::TEXT;
    END IF;

    SELECT count(*)::INTEGER,
           count(*) FILTER (WHERE status IN ('concluida', 'cancelada'))::INTEGER
    INTO v_total, v_concluidas
    FROM public.tarefas
    WHERE onda_id = p_onda_id;

    IF v_total = 0 THEN
        UPDATE public.ondas_separacao
        SET tarefas_concluidas = 0,
            updated_at = now()
        WHERE id = p_onda_id;
        RETURN v_status::TEXT;
    END IF;

    IF v_concluidas >= v_total THEN
        v_status := 'concluida';
        UPDATE public.ondas_separacao
        SET status = 'concluida',
            data_conclusao = coalesce(data_conclusao, now()),
            total_tarefas = v_total,
            tarefas_concluidas = v_concluidas,
            updated_at = now()
        WHERE id = p_onda_id;
    ELSE
        v_status := 'em_andamento';
        UPDATE public.ondas_separacao
        SET status = 'em_andamento',
            data_inicio = coalesce(data_inicio, now()),
            total_tarefas = v_total,
            tarefas_concluidas = v_concluidas,
            updated_at = now()
        WHERE id = p_onda_id;
    END IF;

    RETURN v_status::TEXT;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.sincronizar_onda_separacao(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sincronizar_onda_separacao(UUID) TO authenticated;

-- Redefine concluir_tarefa_picking para sincronizar a onda no mesmo commit
-- transacional. Corpo identico a 20261123100000_WMS_picking_rpc.sql, com o
-- bloco de sincronizacao ao final (F351).
CREATE OR REPLACE FUNCTION public.concluir_tarefa_picking(
    p_tarefa_id UUID,
    p_quantidade NUMERIC,
    p_codigo_lido TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_tarefa RECORD;
    v_lote_id UUID;
    v_produto_id UUID;
    v_posicao_id UUID;
    v_quantidade_solicitada NUMERIC;
    v_estoque_posicao_id UUID;
    v_quantidade_disponivel NUMERIC;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Não autenticado';
    END IF;

    SELECT * INTO v_tarefa
    FROM public.tarefas
    WHERE id = p_tarefa_id
      AND status = 'em_andamento'
      AND (operador_id = auth.uid() OR public.has_role(auth.uid(), 'admin')
           OR public.has_role(auth.uid(), 'supervisor'))
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Tarefa não encontrada ou não está em andamento para este operador';
    END IF;

    IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
        RAISE EXCEPTION 'Quantidade inválida';
    END IF;

    IF p_quantidade > v_tarefa.quantidade THEN
        RAISE EXCEPTION 'Quantidade coletada (%) excede a solicitada (%)',
            p_quantidade, v_tarefa.quantidade;
    END IF;

    v_produto_id := v_tarefa.produto_id;
    v_posicao_id := v_tarefa.posicao_origem_id;
    v_quantidade_solicitada := v_tarefa.quantidade;

    SELECT ep.id, ep.lote_id, ep.quantidade
    INTO v_estoque_posicao_id, v_lote_id, v_quantidade_disponivel
    FROM public.estoque_posicao ep
    WHERE ep.posicao_id = v_posicao_id
      AND ep.produto_id = v_produto_id
      AND ep.quantidade > 0
      AND (v_lote_id IS NULL OR ep.lote_id = v_lote_id)
    ORDER BY
        (SELECT l.data_validade FROM public.lotes l WHERE l.id = ep.lote_id) NULLS LAST,
        ep.created_at ASC
    FOR UPDATE OF ep;

    IF v_estoque_posicao_id IS NULL THEN
        RAISE EXCEPTION 'Estoque não encontrado na posição de origem';
    END IF;

    IF v_quantidade_disponivel < p_quantidade THEN
        RAISE EXCEPTION 'Estoque insuficiente na posição (disponível %, solicitado %)',
            v_quantidade_disponivel, p_quantidade;
    END IF;

    UPDATE public.estoque_posicao
    SET quantidade = quantidade - p_quantidade,
        updated_at = now()
    WHERE id = v_estoque_posicao_id;

    DELETE FROM public.estoque_posicao
    WHERE id = v_estoque_posicao_id AND quantidade <= 0;

    IF NOT EXISTS (SELECT 1 FROM public.estoque_posicao WHERE posicao_id = v_posicao_id) THEN
        UPDATE public.posicoes_estoque SET status = 'livre', updated_at = now()
        WHERE id = v_posicao_id;
    END IF;

    IF v_lote_id IS NOT NULL THEN
        UPDATE public.lotes
        SET quantidade_atual = GREATEST(quantidade_atual - p_quantidade, 0),
            updated_at = now()
        WHERE id = v_lote_id;
    END IF;

    INSERT INTO public.eventos_picking (
        tarefa_id, operador_id, produto_id, posicao_id,
        quantidade_solicitada, quantidade_separada, correto,
        data_inicio, data_fim, observacoes
    ) VALUES (
        p_tarefa_id, auth.uid(), v_produto_id, v_posicao_id,
        v_quantidade_solicitada, p_quantidade,
        (p_quantidade = v_quantidade_solicitada),
        COALESCE(v_tarefa.data_inicio, now()), now(),
        p_codigo_lido
    );

    INSERT INTO public.rastreamento_historico (
        tipo_evento, produto_id, lote_id, quantidade, localizacao,
        descricao, operador_id, data_evento, created_at
    ) VALUES (
        'separacao', v_produto_id, v_lote_id, p_quantidade,
        (SELECT codigo FROM public.posicoes_estoque WHERE id = v_posicao_id),
        'Conclusão de picking',
        auth.uid(), now(), now()
    );

    UPDATE public.tarefas
    SET status = 'concluida',
        data_conclusao = now(),
        quantidade_executada = p_quantidade,
        updated_at = now()
    WHERE id = p_tarefa_id;

    -- F351: mantem o progresso da onda em sincronia e fecha quando for a ultima.
    IF v_tarefa.onda_id IS NOT NULL THEN
        PERFORM public.sincronizar_onda_separacao(v_tarefa.onda_id);
    END IF;

    RETURN p_tarefa_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.concluir_tarefa_picking(UUID, NUMERIC, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.concluir_tarefa_picking(UUID, NUMERIC, TEXT) TO authenticated;