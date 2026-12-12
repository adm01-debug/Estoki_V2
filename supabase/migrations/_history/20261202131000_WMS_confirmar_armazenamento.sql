-- Endereçamento Automático armazena em duas escritas soltas, sem transacao e sem guardas.
--
-- Evidencia: src/pages/EndereçamentoAutomatico.tsx:181-198 — INSERT em estoque_posicao
-- (:182-186, erro lido) seguido de UPDATE em posicoes_estoque.status (:192-195) SEM leitura de
-- erro. Se o segundo falhar, a posicao fica com saldo e status 'livre'. Alem disso: o INSERT
-- (nao upsert) estoura 23505 na segunda armazenagem do mesmo trio, nao ha checagem de
-- quantidade > 0 e nada registra o operador. Rota viva: src/routes/featureRoutes.tsx (path
-- 'enderecamento'). Nao existe funcao confirmar_armazenamento hoje: grep em
-- supabase/migrations/ nao retorna nada.
--
-- Nao ha caminho atomico sem DDL: ler o erro do segundo UPDATE e desfazer o INSERT deixa
-- janela de inconsistencia.
--
-- ORDEM OBRIGATORIA: aplicar esta migration ANTES do deploy do front desta mesma PR. O front
-- passa a chamar esta RPC; sem a funcao no banco, a tela deixa de armazenar (404 do PostgREST).
-- NAO aplicada em producao nesta sessao. Aplicar e manual.

CREATE OR REPLACE FUNCTION public.confirmar_armazenamento(
    p_posicao_id uuid,
    p_produto_id uuid,
    p_quantidade numeric
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_auth_user UUID := auth.uid();
    v_tenant UUID := public.effective_tenant_id();
    v_posicao_tenant UUID;
    v_posicao_existe BOOLEAN;
BEGIN
    IF v_auth_user IS NULL THEN
        RAISE EXCEPTION 'Usuário autenticado obrigatório';
    END IF;

    IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
        RAISE EXCEPTION 'Quantidade deve ser maior que zero';
    END IF;

    IF p_posicao_id IS NULL OR p_produto_id IS NULL THEN
        RAISE EXCEPTION 'Posição e produto são obrigatórios';
    END IF;

    SELECT TRUE, tenant_id INTO v_posicao_existe, v_posicao_tenant
    FROM public.posicoes_estoque
    WHERE id = p_posicao_id
    FOR UPDATE;

    IF v_posicao_existe IS NOT TRUE THEN
        RAISE EXCEPTION 'Posição não encontrada';
    END IF;

    -- Tolerante a linha legada com tenant_id NULL, como a policy tenant_isolation
    -- (20261122134000:84-85). A funcao e SECURITY DEFINER, logo aquela RESTRICTIVE nao vale aqui.
    IF v_posicao_tenant IS NOT NULL AND v_posicao_tenant IS DISTINCT FROM v_tenant THEN
        RAISE EXCEPTION 'Posição de outro tenant';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM public.produtos WHERE id = p_produto_id) THEN
        RAISE EXCEPTION 'Produto não encontrado';
    END IF;

    -- Soma no saldo existente. UPDATE + IF NOT FOUND, com lote_id IS NOT DISTINCT FROM NULL,
    -- em vez de ON CONFLICT: funciona esteja ou nao 20261128100000 (NULLS NOT DISTINCT) aplicada.
    UPDATE public.estoque_posicao
    SET quantidade = quantidade + p_quantidade,
        updated_at = now()
    WHERE posicao_id = p_posicao_id
      AND produto_id = p_produto_id
      AND lote_id IS NULL;

    IF NOT FOUND THEN
        INSERT INTO public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, data_entrada)
        VALUES (p_posicao_id, p_produto_id, NULL, p_quantidade, now());
    END IF;

    UPDATE public.posicoes_estoque
    SET status = 'ocupado',
        updated_at = now()
    WHERE id = p_posicao_id;

    INSERT INTO public.rastreamento_historico (
        tipo_evento,
        produto_id,
        posicao_id,
        quantidade,
        descricao,
        operador_id
    ) VALUES (
        'armazenamento'::public.tipo_evento_rastreamento,
        p_produto_id,
        p_posicao_id,
        p_quantidade,
        'Armazenamento confirmado no endereçamento automático',
        v_auth_user
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.confirmar_armazenamento(uuid, uuid, numeric) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.confirmar_armazenamento(uuid, uuid, numeric) FROM anon;
GRANT EXECUTE ON FUNCTION public.confirmar_armazenamento(uuid, uuid, numeric) TO authenticated;
