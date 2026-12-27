-- F313 ? `move_stock` so ajustava o saldo do lote em 3 dos 14 eventos.
--
-- O enum `public.tipo_evento_rastreamento` tem 14 valores. A versao anterior (SEC174) mexia em
-- `lotes.quantidade_atual` somente para `saida_transporte`/`separacao` (baixa) e `recebimento_nf`
-- (entrada). Todo o resto ? `entrega`, `devolucao`, `perda_confirmada`, `ajuste_estoque` ? gravava
-- o historico e deixava o saldo congelado, entao o estoque do sistema divergia do estoque fisico
-- depois de qualquer entrega ou devolucao.
--
-- Esta migration troca apenas o bloco de efeito no lote; assinatura, guards de tenant, filial,
-- operador e a movimentacao entre posicoes continuam identicos a SEC174.
--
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

    -- F313: o saldo do lote acompanha o efeito fisico de CADA evento do enum
    -- `tipo_evento_rastreamento` (14 valores), nao apenas saida_transporte/separacao/recebimento_nf.
    -- Eventos neutros (`conferencia`, `triagem_*`, `armazenamento`, `reserva`,
    -- `conferencia_expedicao`, `carregamento`) nao alteram o lote: so registram o historico.
    IF p_tipo_evento IN ('separacao', 'saida_transporte', 'entrega', 'perda_confirmada', 'ajuste_estoque') THEN
        UPDATE public.lotes
        SET quantidade_atual = quantidade_atual - p_quantidade,
            updated_at = now()
        WHERE id = p_lote_id AND quantidade_atual >= p_quantidade;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Saldo insuficiente no lote';
        END IF;
    ELSIF p_tipo_evento IN ('recebimento_nf', 'devolucao') THEN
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
