-- ARMAZENAGEM: mudar o material de posicao nao baixa o saldo do lote.
--
-- `concluir_tarefa_armazenagem` (20261229100000, ja em producao) tirava do lote a quantidade que ia de
-- uma posicao para outra. De um lote de 100, guardar 90 deixava o lote com 10 e as posicoes com 100: a
-- separacao e o despacho de 50 eram recusados por falta de saldo.
--
-- Na mesma funcao:
--   * o material fica sempre no proprio lote no destino;
--   * so se guarda o que esta na origem. Antes, origem vazia criava no destino peca sem lote;
--   * quantidade quebrada e recusada: o saldo e inteiro, e 2,5 tirava 2 e punha 3;
--   * so conclui quem tem papel na unidade da tarefa.
--
-- Efeito: em 27/12/2026 as 18 tarefas de armazenagem abertas (13 pendentes e 5 em andamento, 572
-- pecas) tem origem sem estoque e passam a ser recusadas, com o motivo e o que fazer. Continuam
-- abertas: nada as cancela.
--
-- Nenhuma linha e atualizada, e nao ha lote com saldo menor que o das posicoes. Permissoes iguais.
-- Idempotente. Volta: estado-anterior-estoki/volta-armazenagem.sql (coordenacao).

CREATE OR REPLACE FUNCTION public.concluir_tarefa_armazenagem(p_tarefa_id uuid, p_quantidade numeric DEFAULT NULL::numeric)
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
BEGIN
    IF v_auth_user IS NULL THEN
        RAISE EXCEPTION 'Não autenticado';
    END IF;

    IF NOT (public.has_role(v_auth_user, 'admin') OR public.has_role(v_auth_user, 'supervisor')
            OR public.has_role(v_auth_user, 'operador')) THEN
        RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
            USING ERRCODE = 'insufficient_privilege',
                  HINT = 'Peça a um administrador para definir o seu papel em Usuários.';
    END IF;

    -- SECURITY DEFINER nao passa por RLS: a tarefa tem de ser da unidade de quem conclui.
    SELECT * INTO v_tarefa
    FROM public.tarefas
    WHERE id = p_tarefa_id
      AND tipo = 'armazenagem'
      AND status IN ('pendente', 'em_andamento')
      AND tenant_id = public.effective_tenant_id()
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

    IF v_quantidade IS NULL OR v_quantidade <= 0 OR v_quantidade <> trunc(v_quantidade) THEN
        RAISE EXCEPTION 'Quantidade inválida: informe um número inteiro de peças';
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

    -- Origem: trava a linha e tira dela o que vai para o destino. O saldo do lote nao muda: o
    -- material so trocou de lugar.
    IF v_tarefa.posicao_origem_id IS NOT NULL THEN
        SELECT id, quantidade, lote_id INTO v_estoque_id, v_estoque_qtd, v_lote_id
        FROM public.estoque_posicao
        WHERE posicao_id = v_tarefa.posicao_origem_id
          AND produto_id = v_tarefa.produto_id
        ORDER BY (lote_id IS NOT NULL), created_at
        LIMIT 1
        FOR UPDATE;
    END IF;

    -- Vale tambem para origem vazia e para tarefa sem origem: guardar nao cria material.
    IF COALESCE(v_estoque_qtd, 0) < v_quantidade THEN
        RAISE EXCEPTION 'Estoque insuficiente na origem (disponível %, solicitado %)',
            COALESCE(v_estoque_qtd, 0), v_quantidade
            USING HINT = 'O material precisa estar na posição de origem antes de ser guardado. Se ele '
                'acabou de chegar, confira o recebimento lendo essa posição. Se já foi guardado ou '
                'não existe mais, avise o supervisor. A tarefa continua aberta.';
    END IF;

    IF v_estoque_qtd = v_quantidade THEN
        DELETE FROM public.estoque_posicao WHERE id = v_estoque_id;
    ELSE
        UPDATE public.estoque_posicao
        SET quantidade = quantidade - v_quantidade,
            updated_at = now()
        WHERE id = v_estoque_id;
    END IF;

    -- Destino: soma na linha do MESMO lote, criando quando nao existir. Antes, havendo no destino
    -- saldo sem lote do mesmo produto, o material era somado nele e perdia o lote.
    INSERT INTO public.estoque_posicao AS ep (produto_id, posicao_id, lote_id, quantidade, tenant_id)
    VALUES (v_tarefa.produto_id, v_tarefa.posicao_destino_id, v_lote_id, v_quantidade,
            v_tarefa.tenant_id)
    ON CONFLICT (posicao_id, produto_id, lote_id)
    DO UPDATE SET quantidade = ep.quantidade + EXCLUDED.quantidade,
                  updated_at = now();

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
