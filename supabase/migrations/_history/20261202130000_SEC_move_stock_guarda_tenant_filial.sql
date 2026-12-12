-- move_stock move saldo sem checar a quem o lote e as posicoes pertencem.
--
-- Evidencia: 20261129000000_WMS_move_stock_cast_enum.sql:15-57 e a ultima definicao da funcao
-- (cadeia 20260619152035 -> 20261128230000 -> 20261129000000). As unicas guardas sao
-- auth.uid() nao nulo (:33-35), operador vs has_role (:37-40), quantidade > 0 (:42-44) e
-- origem/destino nao ambos nulos (:46-48). O SELECT do lote em :50-53 nao filtra tenant nem
-- warehouse: a funcao e SECURITY DEFINER, logo as RESTRICTIVE de tenant_isolation
-- (20261122134000:82-86) NAO se aplicam dentro dela. Um usuario de um tenant pode passar o id
-- de um lote ou de uma posicao de outro tenant e mover o saldo alheio.
--
-- Corpo identico ao de 20261129000000 (NAO ao de 20260619152035: ali o cast
-- ::public.tipo_evento_rastreamento e a chave de 3 colunas do ON CONFLICT ainda nao existiam).
-- Acrescenta so o bloco de guarda, entre a checagem de origem/destino e o SELECT do lote.
--
-- Tolerancia a linha legada: a guarda bloqueia apenas quando tenant_id esta PREENCHIDO e e de
-- outro tenant. Linha com tenant_id NULL continua passando — mesma tolerancia da policy
-- tenant_isolation (20261122134000:84-85: "tenant_id IS NULL OR tenant_id = effective_tenant_id()"),
-- cujo backfill em :73-75 pode nao ter alcancado tudo. Isso evita parar o galpao por linha
-- legada; a contagem de linhas com tenant_id NULL em lotes e posicoes_estoque NAO foi feita
-- (sem MCP do projeto oficial nesta sessao) e e util rodar antes de aplicar:
--   SELECT count(*) FROM public.lotes WHERE tenant_id IS NULL;
--   SELECT count(*) FROM public.posicoes_estoque WHERE tenant_id IS NULL;
--
-- Nao repete GRANT: CREATE OR REPLACE preserva o ACL de 20260715150837:24-25.
-- NAO aplicada em producao nesta sessao. Aplicar e manual.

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
SET search_path = public
AS $function$
DECLARE
    v_produto_id UUID;
    v_auth_user UUID := auth.uid();
    v_tenant UUID := public.effective_tenant_id();
    v_lote_tenant UUID;
    v_from_tenant UUID;
    v_to_tenant UUID;
    v_from_warehouse UUID;
    v_to_warehouse UUID;
BEGIN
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

    -- Guarda de tenant e de filial. IS DISTINCT FROM, nunca <>: compara com NULL sem virar NULL.
    SELECT tenant_id INTO v_lote_tenant FROM public.lotes WHERE id = p_lote_id;
    IF v_lote_tenant IS NOT NULL AND v_lote_tenant IS DISTINCT FROM v_tenant THEN
        RAISE EXCEPTION 'Lote de outro tenant';
    END IF;

    IF p_from_posicao_id IS NOT NULL THEN
        SELECT tenant_id, warehouse_id INTO v_from_tenant, v_from_warehouse
        FROM public.posicoes_estoque WHERE id = p_from_posicao_id;
        IF v_from_tenant IS NOT NULL AND v_from_tenant IS DISTINCT FROM v_tenant THEN
            RAISE EXCEPTION 'Posição de origem de outro tenant';
        END IF;
    END IF;

    IF p_to_posicao_id IS NOT NULL THEN
        SELECT tenant_id, warehouse_id INTO v_to_tenant, v_to_warehouse
        FROM public.posicoes_estoque WHERE id = p_to_posicao_id;
        IF v_to_tenant IS NOT NULL AND v_to_tenant IS DISTINCT FROM v_tenant THEN
            RAISE EXCEPTION 'Posição de destino de outro tenant';
        END IF;
    END IF;

    IF p_from_posicao_id IS NOT NULL AND p_to_posicao_id IS NOT NULL
       AND v_from_warehouse IS NOT NULL AND v_to_warehouse IS NOT NULL
       AND v_from_warehouse IS DISTINCT FROM v_to_warehouse THEN
        RAISE EXCEPTION 'Origem e destino em filiais diferentes';
    END IF;

    SELECT produto_id INTO v_produto_id
    FROM public.lotes
    WHERE id = p_lote_id
    FOR UPDATE;

    IF v_produto_id IS NULL THEN
        RAISE EXCEPTION 'Lote não encontrado';
    END IF;

    IF p_from_posicao_id IS NOT NULL THEN
        UPDATE public.estoque_posicao
        SET quantidade = quantidade - p_quantidade,
            updated_at = now()
        WHERE lote_id = p_lote_id
          AND posicao_id = p_from_posicao_id
          AND quantidade >= p_quantidade;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Saldo insuficiente na posição de origem';
        END IF;

        DELETE FROM public.estoque_posicao
        WHERE lote_id = p_lote_id AND posicao_id = p_from_posicao_id AND quantidade <= 0;

        IF NOT EXISTS (SELECT 1 FROM public.estoque_posicao WHERE posicao_id = p_from_posicao_id) THEN
            UPDATE public.posicoes_estoque SET status = 'livre', updated_at = now() WHERE id = p_from_posicao_id;
        END IF;
    END IF;

    IF p_to_posicao_id IS NOT NULL THEN
        INSERT INTO public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, data_entrada)
        VALUES (p_to_posicao_id, v_produto_id, p_lote_id, p_quantidade, now())
        ON CONFLICT (posicao_id, produto_id, lote_id)
        DO UPDATE SET quantidade = estoque_posicao.quantidade + p_quantidade,
                      updated_at = now();

        UPDATE public.posicoes_estoque SET status = 'ocupado', updated_at = now() WHERE id = p_to_posicao_id;
    END IF;

    IF p_tipo_evento IN ('saida_transporte', 'separacao') THEN
        UPDATE public.lotes
        SET quantidade_atual = quantidade_atual - p_quantidade,
            updated_at = now()
        WHERE id = p_lote_id AND quantidade_atual >= p_quantidade;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Saldo insuficiente no lote';
        END IF;
    ELSIF p_tipo_evento IN ('recebimento_nf') THEN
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
        created_at
    ) VALUES (
        p_tipo_evento::public.tipo_evento_rastreamento,
        v_produto_id,
        p_lote_id,
        p_quantidade,
        (SELECT codigo FROM public.posicoes_estoque WHERE id = COALESCE(p_to_posicao_id, p_from_posicao_id)),
        p_descricao,
        p_operador_id,
        now()
    );
END;
$function$;
