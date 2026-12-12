-- F709 — aprovar movimentacao passa a mexer no estoque.
--
-- Causa: `src/pages/AprovacaoMovimentacoes.tsx` so fazia UPDATE de status,
-- aprovador e data, e `public.aprovacoes_movimentacao` **nao tinha nenhum trigger**
-- (medido 07/12/2026: pg_trigger sem linha nao-interna para a tabela). Resultado:
-- 25 solicitacoes, 6 ja com status `aprovada`, e nenhuma unidade movida.
--
-- Onde aplicar: as 25 linhas da tabela tem produto_id, lote_id e posicao_id
-- preenchidos; **nenhuma** casa com uma linha de `estoque_posicao`
-- (produto+posicao+lote), e **todas as 25** apontam para um lote existente. O saldo
-- delas vive em `lotes.quantidade_atual` — mesma ordem de resolucao que a F016 ja
-- usa em `aplicar_ajuste_estoque`: lote primeiro, posicao como alternativa.
--
-- Efeito por tipo (os 6 tipos reais em producao):
--   entrada_manual                                  -> soma  (evento recebimento_nf)
--   descarte, quebra_estoque, saida_emergencial      -> subtrai, recusando saldo insuficiente
--   ajuste_estoque, transferencia                    -> RECUSA a aprovacao
--
-- Os dois ultimos sao recusados de proposito, e nao silenciosamente ignorados:
--   - `ajuste_estoque`: a tabela guarda so `quantidade`, sem dizer se e a diferenca
--     ou o saldo final (`ajustes_estoque` tem `quantidade_nova`, esta nao tem). Ajuste
--     de estoque pela tela continua em /ajustes-estoque, que tem o campo certo.
--   - `transferencia`: so existe um `posicao_id`. Sem coluna de destino nao ha
--     transferencia possivel.
-- Recusar e o ponto do fix: o defeito era justamente "aprovou e nada aconteceu".

-- `perda_confirmada` existe em `tipo_evento_rastreamento_v2`, mas NAO em
-- `tipo_evento_rastreamento`, que e o tipo da coluna `rastreamento_historico.tipo_evento`
-- (medido: 13 rotulos, sem nenhum de perda). Descarte e quebra sao perda, nao ajuste,
-- entao o rotulo entra no enum da coluna. Adicao e aditiva e idempotente.
ALTER TYPE public.tipo_evento_rastreamento ADD VALUE IF NOT EXISTS 'perda_confirmada';

CREATE OR REPLACE FUNCTION public.aplicar_aprovacao_movimentacao()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade)
    VALUES (NEW.produto_id, NEW.posicao_id, NULL, NEW.quantidade)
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
$function$;

COMMENT ON FUNCTION public.aplicar_aprovacao_movimentacao() IS
  'F709: aprovar solicitacao em aprovacoes_movimentacao move o saldo (lote ou posicao), grava rastreamento e auditoria; recusa ajuste_estoque e transferencia por falta de dado.';

DROP TRIGGER IF EXISTS trg_aplicar_aprovacao_movimentacao ON public.aprovacoes_movimentacao;
CREATE TRIGGER trg_aplicar_aprovacao_movimentacao
  AFTER UPDATE ON public.aprovacoes_movimentacao
  FOR EACH ROW
  EXECUTE FUNCTION public.aplicar_aprovacao_movimentacao();
