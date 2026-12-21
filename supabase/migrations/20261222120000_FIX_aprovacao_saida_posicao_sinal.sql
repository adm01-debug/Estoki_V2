-- Aprovacao de saida em posicao sem lote somava em vez de baixar.
--
-- public.aplicar_aprovacao_movimentacao() (F709, _history/20261207150000) trata two
-- caminhos: lote e posicao. O caminho do lote ja aplica o sinal
-- (`quantidade_atual + (v_sinal * NEW.quantidade)`), mas o caminho de `estoque_posicao`
-- tem dois defeitos no mesmo INSERT ... ON CONFLICT:
--
--   1. O VALUES fixa `NEW.quantidade` sem o sinal. Quando a linha de
--      (posicao_id, produto_id, lote_id IS NULL) ainda nao existe, um `descarte`,
--      `quebra_estoque` ou `saida_emergencial` CRIA o saldo em vez de reduzir. A
--      guarda de saldo insuficiente passa porque o saldo lido tambem e NULL.
--   2. O DO UPDATE multiplica `public.estoque_posicao.quantidade` por `v_sinal`, ou
--      seja, numa saida ele INVERTE o saldo existente (-1 * saldo) e soma a
--      quantidade; numa entrada ele multiplica por 1 e funciona por acidente.
--
-- Resultado pratico: um descarte de 5 numa posicao vazia CRIAVA 5 unidades de saldo;
-- o mesmo descarte numa posicao com 10 deixava 5 (10 invertido + 5) em vez de 5 pelo
-- motivo certo, e numa posicao com 3 o CHECK (quantidade >= 0) abortava a aprovacao
-- com erro 23514, sem explicacao util para o operador.
--
-- Correcao: usar o sinal nos dois ramos (VALUES e DO UPDATE), do mesmo jeito que o
-- caminho do lote sempre fez. Tambem cobre a corrida em que a outra transacao insere
-- a linha entre o SELECT ... FOR UPDATE e o INSERT: o ON CONFLICT continua somando
-- com o sinal sobre o valor ja gravado.
--
-- Nada mais da funcao muda: os dois RAISE de `ajuste_estoque`/`transferencia`
-- (deliberados, apontam para /ajustes-estoque) e o registro em
-- rastreamento_historico/audit_log ficam intactos.

CREATE OR REPLACE FUNCTION public.aplicar_aprovacao_movimentacao() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_sinal integer;
  v_evento tipo_evento_rastreamento;
  v_saldo integer;
BEGIN
  IF NOT (OLD.status IN ('pendente', 'em_analise') AND NEW.status = 'aprovada') THEN
    RETURN NEW;
  END IF;

  IF NEW.quantidade IS NULL OR NEW.quantidade <= 0 THEN
    RAISE EXCEPTION 'Solicitação %: quantidade deve ser maior que zero', NEW.id
      USING ERRCODE = 'check_violation';
  END IF;

  CASE NEW.tipo
    WHEN 'entrada_manual' THEN
      v_sinal := 1; v_evento := 'recebimento_nf';
    WHEN 'descarte' THEN
      v_sinal := -1; v_evento := 'perda_confirmada';
    WHEN 'quebra_estoque' THEN
      v_sinal := -1; v_evento := 'perda_confirmada';
    WHEN 'saida_emergencial' THEN
      v_sinal := -1; v_evento := 'saida_transporte';
    WHEN 'ajuste_estoque' THEN
      RAISE EXCEPTION 'Aprovação de ajuste de estoque deve ser feita em /ajustes-estoque: aqui não há como saber se % é a diferença ou o saldo final', NEW.quantidade
        USING ERRCODE = 'feature_not_supported';
    WHEN 'transferencia' THEN
      RAISE EXCEPTION 'Transferência não pode ser aprovada aqui: a solicitação não tem posição de destino'
        USING ERRCODE = 'feature_not_supported';
    ELSE
      RAISE EXCEPTION 'Tipo de solicitação % não tem efeito definido sobre o estoque', NEW.tipo
        USING ERRCODE = 'check_violation';
  END CASE;

  IF NEW.lote_id IS NOT NULL THEN
    SELECT quantidade_atual INTO v_saldo FROM public.lotes WHERE id = NEW.lote_id FOR UPDATE;
    IF v_saldo IS NULL THEN
      RAISE EXCEPTION 'Lote % da solicitação % não existe', NEW.lote_id, NEW.id
        USING ERRCODE = 'no_data_found';
    END IF;
    IF v_sinal = -1 AND v_saldo < NEW.quantidade THEN
      RAISE EXCEPTION 'Saldo insuficiente no lote: tem %, pediu %', v_saldo, NEW.quantidade
        USING ERRCODE = 'check_violation';
    END IF;
    UPDATE public.lotes
       SET quantidade_atual = quantidade_atual + (v_sinal * NEW.quantidade),
           updated_at = now()
     WHERE id = NEW.lote_id;

  ELSIF NEW.posicao_id IS NOT NULL AND NEW.produto_id IS NOT NULL THEN
    SELECT quantidade INTO v_saldo FROM public.estoque_posicao
     WHERE produto_id = NEW.produto_id AND posicao_id = NEW.posicao_id AND lote_id IS NULL
       FOR UPDATE;
    IF v_sinal = -1 AND (v_saldo IS NULL OR v_saldo < NEW.quantidade) THEN
      RAISE EXCEPTION 'Saldo insuficiente na posição: tem %, pediu %',
        COALESCE(v_saldo, 0), NEW.quantidade USING ERRCODE = 'check_violation';
    END IF;
    -- O sinal tem que entrar nos DOIS ramos: o VALUES vale quando a linha ainda nao
    -- existe e o DO UPDATE vale quando ela ja existe. Antes o VALUES gravava
    -- NEW.quantidade cru e o DO UPDATE multiplicava o saldo por v_sinal.
    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade)
    VALUES (NEW.produto_id, NEW.posicao_id, NULL, v_sinal * NEW.quantidade)
    ON CONFLICT (posicao_id, produto_id, lote_id)
    DO UPDATE SET quantidade = public.estoque_posicao.quantidade + (v_sinal * NEW.quantidade),
                  updated_at = now();

  ELSE
    RAISE EXCEPTION 'Solicitação %: informe lote_id ou produto_id + posicao_id', NEW.id
      USING ERRCODE = 'null_value_not_allowed';
  END IF;

  INSERT INTO public.rastreamento_historico (
    produto_id, lote_id, posicao_id, tipo_evento, descricao, quantidade, operador_id, detalhes
  ) VALUES (
    NEW.produto_id, NEW.lote_id, NEW.posicao_id, v_evento,
    format('Aprovação de %s: %s', NEW.tipo, COALESCE(NEW.motivo, 'sem motivo informado')),
    NEW.quantidade, NEW.aprovador_id,
    jsonb_build_object('aprovacao_id', NEW.id, 'sinal', v_sinal)
  );

  INSERT INTO public.audit_log (
    user_id, action, entity_type, entity_id, entity_label, old_values, new_values
  ) VALUES (
    NEW.aprovador_id, 'approve', 'aprovacao_movimentacao', NEW.id::text,
    format('%s aprovado: %s unidades', NEW.tipo, NEW.quantidade),
    jsonb_build_object('status', OLD.status),
    jsonb_build_object('status', NEW.status, 'sinal', v_sinal, 'quantidade', NEW.quantidade)
  );

  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.aplicar_aprovacao_movimentacao() IS 'F709: aprovar solicitacao em aprovacoes_movimentacao move o saldo (lote ou posicao), grava rastreamento e auditoria; recusa ajuste_estoque e transferencia por falta de dado. O caminho de estoque_posicao aplica o sinal nos dois ramos do INSERT..ON CONFLICT (20261222120000).';