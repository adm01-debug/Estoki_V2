-- F670: as edge functions picking-skip, picking-cancel, wave-cancel, return-order e
-- receiving-inspect eram cascas que devolviam o proprio payload com success: true e nunca
-- tocavam o banco. O negocio que elas deveriam executar passa a existir aqui, transacional.
--
-- Regras: toda escrita roda como SECURITY DEFINER com search_path fixo, checa papel
-- (admin/supervisor quando a acao e de gestao) e so toca linhas do tenant efetivo.

-- ---------------------------------------------------------------------
-- pular_item_picking: operador pula um item sem separar; a tarefa fica
-- bloqueada e o motivo vai para observacoes.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.pular_item_picking(
    p_tarefa_id UUID,
    p_motivo TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    IF p_motivo IS NULL OR length(trim(p_motivo)) < 3 THEN
        RAISE EXCEPTION 'Motivo obrigatorio (minimo 3 caracteres)';
    END IF;

    UPDATE public.tarefas
    SET status = 'bloqueada',
        observacoes = coalesce(observacoes || E'\n', '') || 'Pulado: ' || trim(p_motivo),
        updated_at = now()
    WHERE id = p_tarefa_id
      AND status IN ('pendente', 'atribuida', 'em_andamento')
      AND (operador_id = auth.uid() OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor'))
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa nao encontrada ou nao pode ser pulada por este operador';
    END IF;

    RETURN v_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.pular_item_picking(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pular_item_picking(UUID, TEXT) TO authenticated;

-- ---------------------------------------------------------------------
-- cancelar_tarefa_picking: cancela uma tarefa que ainda nao fechou.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.cancelar_tarefa_picking(
    p_tarefa_id UUID,
    p_motivo TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;

    UPDATE public.tarefas
    SET status = 'cancelada',
        observacoes = CASE
            WHEN p_motivo IS NULL OR length(trim(p_motivo)) = 0 THEN observacoes
            ELSE coalesce(observacoes || E'\n', '') || 'Cancelado: ' || trim(p_motivo)
        END,
        updated_at = now()
    WHERE id = p_tarefa_id
      AND status IN ('pendente', 'atribuida', 'em_andamento', 'bloqueada')
      AND (operador_id = auth.uid() OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor'))
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa nao encontrada ou ja finalizada';
    END IF;

    RETURN v_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.cancelar_tarefa_picking(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancelar_tarefa_picking(UUID, TEXT) TO authenticated;

-- ---------------------------------------------------------------------
-- cancelar_onda_separacao: cancela a onda e todas as tarefas abertas dela.
-- Exige admin/supervisor.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.cancelar_onda_separacao(
    p_onda_id UUID,
    p_motivo TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_onda RECORD;
    v_tarefas INTEGER := 0;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    IF NOT (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')) THEN
        RAISE EXCEPTION 'Permissao negada: apenas admin ou supervisor cancela onda';
    END IF;

    SELECT id, status INTO v_onda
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
    SET status = 'cancelada',
        observacoes = CASE
            WHEN p_motivo IS NULL OR length(trim(p_motivo)) = 0 THEN observacoes
            ELSE coalesce(observacoes || E'\n', '') || 'Onda cancelada: ' || trim(p_motivo)
        END,
        updated_at = now()
    WHERE onda_id = p_onda_id
      AND status IN ('pendente', 'atribuida', 'em_andamento', 'bloqueada');
    GET DIAGNOSTICS v_tarefas = ROW_COUNT;

    UPDATE public.ondas_separacao
    SET status = 'cancelada',
        updated_at = now(),
        version = coalesce(version, 0) + 1
    WHERE id = p_onda_id;

    RETURN v_tarefas;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.cancelar_onda_separacao(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancelar_onda_separacao(UUID, TEXT) TO authenticated;

-- ---------------------------------------------------------------------
-- registrar_devolucao: abre troca/devolucao com o solicitante logado.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.registrar_devolucao(
    p_tipo tipo_registro_td,
    p_pedido TEXT,
    p_produto TEXT,
    p_quantidade INTEGER,
    p_motivo motivo_td,
    p_descricao TEXT DEFAULT NULL,
    p_sku TEXT DEFAULT NULL,
    p_cliente TEXT DEFAULT NULL,
    p_fornecedor TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
        RAISE EXCEPTION 'Quantidade invalida';
    END IF;
    IF p_pedido IS NULL OR length(trim(p_pedido)) = 0 THEN
        RAISE EXCEPTION 'Pedido obrigatorio';
    END IF;

    INSERT INTO public.trocas_devolucoes (
        tipo, pedido, cliente, fornecedor, produto, sku, quantidade,
        motivo, descricao_problema, status, data_abertura, aberto_por, tenant_id
    ) VALUES (
        p_tipo, trim(p_pedido), p_cliente, p_fornecedor, p_produto, p_sku, p_quantidade,
        p_motivo, p_descricao, 'aberto', now(), auth.uid(), effective_tenant_id()
    )
    RETURNING id INTO v_id;

    RETURN v_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.registrar_devolucao(
    tipo_registro_td, TEXT, TEXT, INTEGER, motivo_td, TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.registrar_devolucao(
    tipo_registro_td, TEXT, TEXT, INTEGER, motivo_td, TEXT, TEXT, TEXT, TEXT
) TO authenticated;

-- ---------------------------------------------------------------------
-- inspecionar_recebimento: marca o lote como conferido e guarda a
-- observacao da inspecao. Exige admin/supervisor.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.inspecionar_recebimento(
    p_lote_id UUID,
    p_observacao TEXT,
    p_aprovar BOOLEAN DEFAULT TRUE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    IF NOT (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')) THEN
        RAISE EXCEPTION 'Permissao negada: apenas admin ou supervisor inspeciona recebimento';
    END IF;

    UPDATE public.lotes
    SET status = CASE WHEN coalesce(p_aprovar, TRUE) THEN 'conferido' ELSE 'divergencia' END,
        observacoes_conferencia = trim(coalesce(p_observacao, '')),
        conferido_por = auth.uid(),
        data_conferencia = now(),
        updated_at = now()
    WHERE id = p_lote_id
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'Lote nao encontrado';
    END IF;

    RETURN v_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.inspecionar_recebimento(UUID, TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.inspecionar_recebimento(UUID, TEXT, BOOLEAN) TO authenticated;
