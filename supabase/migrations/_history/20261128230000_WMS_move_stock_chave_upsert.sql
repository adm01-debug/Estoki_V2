-- move_stock usava ON CONFLICT (posicao_id, lote_id) — chave de 2 colunas que nao existe
-- na tabela estoque_posicao, e por isso toda movimentacao de estoque falhava.
--
-- Medido em producao em 28/11/2026, chamando a RPC com um JWT de usuario real:
--   POST /rest/v1/rpc/move_stock
--   -> HTTP 400 {"code":"42P10","message":"there is no unique or exclusion constraint
--      matching the ON CONFLICT specification"}
--
-- A unica UNIQUE da tabela e (posicao_id, produto_id, lote_id) NULLS NOT DISTINCT,
-- criada em 20261128100000. Postgres casa um indice unico com qualquer prefixo das suas
-- colunas na ordem declarada — por isso transferir_estoque, que usa
-- (produto_id, posicao_id), nao quebra. (posicao_id, lote_id) pula produto_id e nao casa.
--
-- Corpo identico ao da versao vigente (20260619152035): so a chave do ON CONFLICT muda.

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
AS $$
DECLARE
    v_produto_id UUID;
    v_auth_user UUID := auth.uid();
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
        p_tipo_evento,
        v_produto_id,
        p_lote_id,
        p_quantidade,
        (SELECT codigo FROM public.posicoes_estoque WHERE id = COALESCE(p_to_posicao_id, p_from_posicao_id)),
        p_descricao,
        p_operador_id,
        now()
    );
END;

$$;
