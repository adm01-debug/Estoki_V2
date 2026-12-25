-- F124 — conclusao de tarefa de armazenagem (putaway) atomica.
--
-- Antes: `usePutaway.finishTask` fazia quatro round-trips sem transacao — UPDATE `tarefas`
-- (status concluida + quantidade_executada), SELECT/UPDATE/INSERT em `estoque_posicao` no
-- destino, SELECT/UPDATE/DELETE em `estoque_posicao` na origem e INSERT em
-- `rastreamento_historico`. Se o 3o ou o 4o passo falhasse, o saldo ja tinha sido somado no
-- destino e a tarefa ja constava concluida: divergencia silenciosa entre sistema e estoque
-- fisico. O lote da origem tambem nunca era baixado, deixando `lotes.quantidade_atual`
-- acima do real.
--
-- Correcao: uma unica funcao transacional que valida dono/status, trava a tarefa, move o
-- saldo (destino + origem) e grava a trilha, tudo ou nada.

CREATE OR REPLACE FUNCTION public.concluir_tarefa_armazenagem(
  p_tarefa_id uuid,
  p_quantidade numeric DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
    v_tarefa RECORD;
    v_auth_user UUID := auth.uid();
    v_quantidade NUMERIC;
    v_estoque_id UUID;
    v_estoque_qtd NUMERIC;
    v_lote_id UUID;
    v_restante NUMERIC;
    v_baixa NUMERIC;
    v_lote_baixa RECORD;
BEGIN
    IF v_auth_user IS NULL THEN
        RAISE EXCEPTION 'Não autenticado';
    END IF;

    SELECT * INTO v_tarefa
    FROM public.tarefas
    WHERE id = p_tarefa_id
      AND tipo = 'armazenagem'
      AND status IN ('pendente', 'em_andamento')
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Tarefa de armazenagem não encontrada ou já finalizada';
    END IF;

    IF v_tarefa.operador_id IS NOT NULL
       AND v_tarefa.operador_id IS DISTINCT FROM v_auth_user
       AND NOT (public.has_role(v_auth_user, 'admin') OR public.has_role(v_auth_user, 'supervisor')) THEN
        RAISE EXCEPTION 'Tarefa atribuída a outro operador';
    END IF;

    v_quantidade := COALESCE(p_quantidade, v_tarefa.quantidade);

    IF v_quantidade IS NULL OR v_quantidade <= 0 THEN
        RAISE EXCEPTION 'Quantidade inválida';
    END IF;

    IF v_quantidade > v_tarefa.quantidade THEN
        RAISE EXCEPTION 'Quantidade armazenada (%) excede a solicitada (%)',
            v_quantidade, v_tarefa.quantidade;
    END IF;

    IF v_tarefa.posicao_destino_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa sem posição de destino';
    END IF;

    IF v_tarefa.produto_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa sem produto';
    END IF;

    -- Origem: trava a linha, baixa o saldo do lote (se houver) e remove o saldo.
    IF v_tarefa.posicao_origem_id IS NOT NULL THEN
        SELECT id, quantidade, lote_id INTO v_estoque_id, v_estoque_qtd, v_lote_id
        FROM public.estoque_posicao
        WHERE posicao_id = v_tarefa.posicao_origem_id
          AND produto_id = v_tarefa.produto_id
        ORDER BY (lote_id IS NOT NULL), created_at
        LIMIT 1
        FOR UPDATE;

        IF v_estoque_qtd IS NOT NULL AND v_estoque_qtd < v_quantidade THEN
            RAISE EXCEPTION 'Estoque insuficiente na origem (disponível %, solicitado %)',
                v_estoque_qtd, v_quantidade;
        END IF;
    END IF;

    IF v_estoque_id IS NOT NULL THEN
        IF v_lote_id IS NOT NULL THEN
            UPDATE public.lotes
            SET quantidade_atual = GREATEST(quantidade_atual - v_quantidade, 0),
                updated_at = now()
            WHERE id = v_lote_id;
        END IF;

        IF v_estoque_qtd - v_quantidade <= 0 THEN
            DELETE FROM public.estoque_posicao WHERE id = v_estoque_id;
        ELSE
            UPDATE public.estoque_posicao
            SET quantidade = quantidade - v_quantidade,
                updated_at = now()
            WHERE id = v_estoque_id;
        END IF;
    END IF;

    -- Destino: soma no saldo do mesmo lote, criando a linha quando nao existir.
    v_restante := v_quantidade;
    IF v_lote_id IS NOT NULL THEN
        SELECT id INTO v_estoque_id
        FROM public.estoque_posicao
        WHERE posicao_id = v_tarefa.posicao_destino_id
          AND produto_id = v_tarefa.produto_id
          AND lote_id = v_lote_id
        FOR UPDATE;

        IF v_estoque_id IS NOT NULL THEN
            UPDATE public.estoque_posicao
            SET quantidade = quantidade + v_quantidade,
                updated_at = now()
            WHERE id = v_estoque_id;
            v_restante := 0;
        END IF;
    END IF;

    IF v_restante > 0 THEN
        SELECT id INTO v_estoque_id
        FROM public.estoque_posicao
        WHERE posicao_id = v_tarefa.posicao_destino_id
          AND produto_id = v_tarefa.produto_id
          AND lote_id IS NULL
        FOR UPDATE;

        IF v_estoque_id IS NOT NULL THEN
            UPDATE public.estoque_posicao
            SET quantidade = quantidade + v_restante,
                updated_at = now()
            WHERE id = v_estoque_id;
        ELSE
            INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade)
            VALUES (v_tarefa.produto_id, v_tarefa.posicao_destino_id, v_lote_id, v_restante);
        END IF;
    END IF;

    UPDATE public.tarefas
    SET status = 'concluida',
        quantidade_executada = v_quantidade,
        operador_id = COALESCE(operador_id, v_auth_user),
        data_inicio = COALESCE(data_inicio, now()),
        data_conclusao = now(),
        updated_at = now()
    WHERE id = v_tarefa.id;

    INSERT INTO public.rastreamento_historico (
        produto_id, lote_id, posicao_id, tipo_evento, quantidade,
        descricao, operador_id, data_evento, created_at
    ) VALUES (
        v_tarefa.produto_id, v_lote_id, v_tarefa.posicao_destino_id, 'armazenamento', v_quantidade,
        format('Armazenamento via tarefa %s', v_tarefa.id), v_auth_user, now(), now()
    );

    RETURN v_tarefa.id;
END;
$function$;

REVOKE ALL ON FUNCTION public.concluir_tarefa_armazenagem(uuid, numeric) FROM PUBLIC;
GRANT ALL ON FUNCTION public.concluir_tarefa_armazenagem(uuid, numeric) TO authenticated;
GRANT ALL ON FUNCTION public.concluir_tarefa_armazenagem(uuid, numeric) TO service_role;
