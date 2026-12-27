-- LOTE 3 - MOVIMENTACAO DE ESTOQUE (F313 e a exigencia de papel, que nunca foram ao banco)
--
-- Substitui 20261226110000 e 20261230120000, arquivadas em _archived/2026-12-27-nunca-aplicadas.
--
-- 1. O saldo do lote segue o que aconteceu com o material, seja qual for o evento:
--      so origem (saiu do estoque)       -> baixa o lote
--      so destino (entrou no estoque)    -> soma no lote
--      origem e destino (mudou de lugar) -> nao mexe no lote
--    Antes dependia do nome do evento: uma separacao entre duas posicoes baixava o lote sem o material
--    sair, e entrega, perda, devolucao e ajuste mudavam a posicao sem mudar o lote.
-- 2. Conta sem papel nao movimenta estoque por nenhuma funcao do banco: movimentacao com e sem lote,
--    transferencia, armazenamento confirmado, ajuste de saldo e separacao. A armazenagem por tarefa ja
--    confere na 20270105105000, que entra antes.
-- 3. Estas funcoes sao SECURITY DEFINER e nao passam por RLS: conferem tambem a unidade.
-- 4. Quantidade quebrada e recusada: o saldo e inteiro, e 2,5 tirava 2 e punha 3.
--
-- So troca o corpo de funcoes; permissoes ficam como estao. Nenhum dado muda. Idempotente.
-- Volta: estado-anterior-estoki/volta-lote3.sql (coordenacao).

-- A regra de papel num lugar so. Le `user_roles` direto porque, vindo de edge (service_role), `has_role`
-- nao tem a unidade da sessao para comparar.
create or replace function public.pode_movimentar_estoque(p_user_id uuid, p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $$
  select p_user_id is not null and p_tenant_id is not null and exists (
    select 1 from public.user_roles ur
     where ur.user_id = p_user_id
       and ur.role in ('admin', 'supervisor', 'operador')
       and (ur.tenant_id is null or ur.tenant_id = p_tenant_id)
  )
$$;

comment on function public.pode_movimentar_estoque(uuid, uuid) is
  'Quem tem papel (admin, supervisor ou operador) na unidade. Uso interno das funcoes de movimentacao.';
-- So as funcoes abaixo a chamam. O banco de producao da EXECUTE a authenticated em toda funcao nova.
revoke all on function public.pode_movimentar_estoque(uuid, uuid) from public, anon, authenticated, service_role;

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

    IF p_quantidade <> trunc(p_quantidade) THEN
        RAISE EXCEPTION 'Quantidade inválida: informe um número inteiro de peças';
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

    IF NOT public.pode_movimentar_estoque(v_auth_user, v_tenant) THEN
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

    -- F313: o lote segue o material, nao o nome do evento. Saiu do estoque baixa, entrou soma, e mudar
    -- de posicao nao mexe no lote.
    IF p_to_posicao_id IS NULL THEN
        UPDATE public.lotes
        SET quantidade_atual = quantidade_atual - p_quantidade,
            updated_at = now()
        WHERE id = p_lote_id AND quantidade_atual >= p_quantidade;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Saldo insuficiente no lote';
        END IF;
    ELSIF p_from_posicao_id IS NULL THEN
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
$$;

CREATE OR REPLACE FUNCTION public.transferir_estoque(p_produto_id uuid, p_origem_id uuid, p_destino_id uuid, p_quantidade integer, p_lote_id uuid DEFAULT NULL::uuid, p_user_id uuid DEFAULT NULL::uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_saldo_origem  integer;
  -- A sessao manda: p_user_id so vale quando quem chama e a edge, que nao tem sessao.
  v_auth_user     uuid := COALESCE(auth.uid(), p_user_id);
  v_tenant        uuid;
  v_tenant_dest   uuid;
  v_from_wh       uuid;
  v_to_wh         uuid;
  v_produto_tenant uuid;
  v_lote_tenant   uuid;
  v_lote_produto  uuid;
BEGIN
  IF v_auth_user IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório';
  END IF;

  IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
    RAISE EXCEPTION 'Quantidade deve ser maior que zero';
  END IF;

  -- Tenant sai das posicoes, nunca do chamador: sob service_role effective_tenant_id() e nulo.
  SELECT tenant_id, warehouse_id INTO v_tenant, v_from_wh
  FROM public.posicoes_estoque WHERE id = p_origem_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Posição de origem não encontrada';
  END IF;

  SELECT tenant_id, warehouse_id INTO v_tenant_dest, v_to_wh
  FROM public.posicoes_estoque WHERE id = p_destino_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Posição de destino não encontrada';
  END IF;

  IF v_tenant_dest IS DISTINCT FROM v_tenant THEN
    RAISE EXCEPTION 'Posições de origem e destino em tenants diferentes';
  END IF;

  IF v_from_wh IS NOT NULL AND v_to_wh IS NOT NULL AND v_from_wh IS DISTINCT FROM v_to_wh THEN
    RAISE EXCEPTION 'Origem e destino em filiais diferentes';
  END IF;

  IF NOT (public.is_tenant_member(v_tenant, v_auth_user) OR public.has_role(v_auth_user, 'admin')) THEN
    RAISE EXCEPTION 'Usuário não pertence ao tenant da transferência';
  END IF;

  IF NOT public.pode_movimentar_estoque(v_auth_user, v_tenant) THEN
    RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT tenant_id INTO v_produto_tenant FROM public.produtos WHERE id = p_produto_id;
  IF v_produto_tenant IS NULL THEN
    RAISE EXCEPTION 'Produto não encontrado';
  END IF;
  IF v_produto_tenant IS DISTINCT FROM v_tenant THEN
    RAISE EXCEPTION 'Produto de outro tenant';
  END IF;

  IF p_lote_id IS NOT NULL THEN
    SELECT tenant_id, produto_id INTO v_lote_tenant, v_lote_produto
    FROM public.lotes WHERE id = p_lote_id;
    IF v_lote_produto IS NULL THEN
      RAISE EXCEPTION 'Lote não encontrado';
    END IF;
    IF v_lote_tenant IS DISTINCT FROM v_tenant THEN
      RAISE EXCEPTION 'Lote de outro tenant';
    END IF;
    IF v_lote_produto IS DISTINCT FROM p_produto_id THEN
      RAISE EXCEPTION 'Lote pertence a outro produto';
    END IF;
  END IF;

  SELECT quantidade INTO v_saldo_origem
  FROM public.estoque_posicao
  WHERE produto_id = p_produto_id
    AND posicao_id = p_origem_id
    AND tenant_id = v_tenant
    AND lote_id IS NOT DISTINCT FROM p_lote_id
  FOR UPDATE;

  IF v_saldo_origem IS NULL OR v_saldo_origem < p_quantidade THEN
    RETURN json_build_object('success', false, 'error', 'Saldo insuficiente na origem');
  END IF;

  UPDATE public.estoque_posicao
  SET quantidade = quantidade - p_quantidade,
      updated_at = now()
  WHERE produto_id = p_produto_id
    AND posicao_id = p_origem_id
    AND tenant_id = v_tenant
    AND lote_id IS NOT DISTINCT FROM p_lote_id;

  INSERT INTO public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, data_entrada, tenant_id)
  VALUES (p_destino_id, p_produto_id, p_lote_id, p_quantidade, now(), v_tenant)
  ON CONFLICT ON CONSTRAINT estoque_posicao_posicao_id_produto_id_lote_id_key
  DO UPDATE SET quantidade = public.estoque_posicao.quantidade + p_quantidade,
                updated_at = now();

  INSERT INTO public.stock_movements (
    product_id, type, quantity, from_location, to_location, user_id, tenant_id
  ) VALUES (
    p_produto_id, 'transferencia', p_quantidade, p_origem_id, p_destino_id, v_auth_user, v_tenant
  );

  RETURN json_build_object('success', true, 'message', 'Transferência realizada com sucesso');
END;
$function$;

CREATE OR REPLACE FUNCTION public.confirmar_armazenamento(p_posicao_id uuid, p_produto_id uuid, p_quantidade numeric)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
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

    IF p_quantidade <> trunc(p_quantidade) THEN
        RAISE EXCEPTION 'Quantidade inválida: informe um número inteiro de peças';
    END IF;

    IF NOT public.pode_movimentar_estoque(v_auth_user, v_tenant) THEN
        RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
            USING ERRCODE = 'insufficient_privilege';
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

    IF NOT EXISTS (SELECT 1 FROM public.produtos WHERE id = p_produto_id AND tenant_id = v_tenant) THEN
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

CREATE OR REPLACE FUNCTION public.ajustar_saldo_posicao(p_produto_id uuid, p_posicao_id uuid, p_quantidade integer)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_saldo integer;
BEGIN
  -- Chamada pela devolucao (mover_status_devolucao) e aberta a quem tem login: confere quem pede.
  IF auth.uid() IS NOT NULL THEN
    IF NOT public.pode_movimentar_estoque(auth.uid(), public.effective_tenant_id()) THEN
      RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.produtos p
                    WHERE p.id = p_produto_id AND p.tenant_id = public.effective_tenant_id())
       OR NOT EXISTS (SELECT 1 FROM public.posicoes_estoque pe
                       WHERE pe.id = p_posicao_id AND pe.tenant_id = public.effective_tenant_id()) THEN
      RAISE EXCEPTION 'Produto ou posição não encontrado nesta unidade' USING ERRCODE = 'no_data_found';
    END IF;
  ELSIF COALESCE(auth.role(), 'service_role') <> 'service_role' THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório' USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF p_quantidade = 0 THEN
    SELECT quantidade INTO v_saldo
    FROM public.estoque_posicao
    WHERE produto_id = p_produto_id AND posicao_id = p_posicao_id AND lote_id IS NULL;
    RETURN COALESCE(v_saldo, 0);
  END IF;

  SELECT quantidade INTO v_saldo
  FROM public.estoque_posicao
  WHERE produto_id = p_produto_id AND posicao_id = p_posicao_id AND lote_id IS NULL
  FOR UPDATE;

  IF v_saldo IS NULL THEN
    IF p_quantidade < 0 THEN
      RAISE EXCEPTION 'Sem saldo do produto % na posicao %', p_produto_id, p_posicao_id
        USING ERRCODE = 'no_data_found';
    END IF;
    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade, tenant_id)
    VALUES (p_produto_id, p_posicao_id, NULL, p_quantidade, public.effective_tenant_id());
    RETURN p_quantidade;
  END IF;

  IF v_saldo + p_quantidade < 0 THEN
    RAISE EXCEPTION 'Saldo insuficiente do produto % na posicao % (tem %, precisa %)',
      p_produto_id, p_posicao_id, v_saldo, abs(p_quantidade)
      USING ERRCODE = 'check_violation';
  END IF;

  UPDATE public.estoque_posicao
  SET quantidade = quantidade + p_quantidade,
      updated_at = now()
  WHERE produto_id = p_produto_id AND posicao_id = p_posicao_id AND lote_id IS NULL;

  RETURN v_saldo + p_quantidade;
END;
$function$;

CREATE OR REPLACE FUNCTION public.iniciar_tarefa_picking(p_tarefa_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_tarefa_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Não autenticado';
    END IF;

    IF NOT public.pode_movimentar_estoque(auth.uid(), public.effective_tenant_id()) THEN
        RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    UPDATE public.tarefas
    SET operador_id = auth.uid(),
        data_inicio = now(),
        status = 'em_andamento',
        updated_at = now()
    WHERE id = p_tarefa_id
      AND tenant_id = public.effective_tenant_id()
      AND status IN ('pendente', 'atribuida')
      AND (operador_id IS NULL OR operador_id = auth.uid())
    RETURNING id INTO v_tarefa_id;

    IF v_tarefa_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa não pode ser iniciada (status ou operador não permitido)';
    END IF;

    RETURN v_tarefa_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.concluir_tarefa_picking(p_tarefa_id uuid, p_quantidade numeric, p_codigo_lido text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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

    IF NOT public.pode_movimentar_estoque(auth.uid(), public.effective_tenant_id()) THEN
        RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT * INTO v_tarefa
    FROM public.tarefas
    WHERE id = p_tarefa_id
      AND tenant_id = public.effective_tenant_id()
      AND status = 'em_andamento'
      AND (operador_id = auth.uid() OR public.has_role(auth.uid(), 'admin')
           OR public.has_role(auth.uid(), 'supervisor'))
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Tarefa não encontrada ou não está em andamento para este operador';
    END IF;

    IF p_quantidade IS NULL OR p_quantidade <= 0 OR p_quantidade <> trunc(p_quantidade) THEN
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
$function$;

CREATE OR REPLACE FUNCTION public.pular_item_picking(p_tarefa_id uuid, p_motivo text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;

    IF NOT public.pode_movimentar_estoque(auth.uid(), public.effective_tenant_id()) THEN
        RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
            USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF p_motivo IS NULL OR length(trim(p_motivo)) < 3 THEN
        RAISE EXCEPTION 'Motivo obrigatorio (minimo 3 caracteres)';
    END IF;

    UPDATE public.tarefas
    SET status = 'bloqueada',
        observacoes = coalesce(observacoes || E'\n', '') || 'Pulado: ' || trim(p_motivo),
        updated_at = now()
    WHERE id = p_tarefa_id
      AND tenant_id = public.effective_tenant_id()
      AND status IN ('pendente', 'atribuida', 'em_andamento')
      AND (operador_id = auth.uid() OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor'))
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa nao encontrada ou nao pode ser pulada por este operador';
    END IF;

    RETURN v_id;
END;
$function$;
