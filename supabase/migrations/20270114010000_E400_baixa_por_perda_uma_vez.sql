-- E400/R157: a baixa por perda acontece UMA vez.
--
-- Antes: encerrar a ocorrencia em public.ocorrencias_perda nao mexia no estoque — o saldo ficava
-- com o material que o chao ja sabia perdido, e a conferencia acusava falta em material que nunca
-- voltaria. A tentativa seguinte ("baixa na mao") somava uma segunda baixa sobre a mesma perda.
--
-- Agora: quem encerra escolhe de onde o material sai (p_posicao_id). O banco faz a saida pela funcao
-- de movimentacao que ja aplica saldo, papel e unidade, grava a baixa na propria ocorrencia e a proxima
-- vez devolve 'ja_baixada' em vez de tirar de novo.
--
-- Alcada (R157): ate R$ 500 e da Coordenacao de Logistica (admin, supervisor ou operador);
-- acima disso, so a direcao — e a mesma funcao alcada_baixa_perda da 20270106000000, que nada aqui
-- substitui. Sem valor de prejuizo, vale a coordenacao.
--
-- O que fica de fora de proposito: baixa de lote (ocorrencias_perda.lote_id). Das 18 ocorrencias de
-- producao em 30/12, nenhuma tem lote, e registrar_movimentacao_produto movimenta posicao sem lote.
-- Baixar lote por aqui marcaria o lote como perdido sem o material ter saido da mesma conta.
--
-- So mexe em estrutura (colunas + gatilho) e troca o corpo de uma funcao. Nenhuma ocorrencia existente
-- muda de estado: requer_diretor ja foi preenchido pela 20270106000000. Idempotente.
-- Volta: supabase/rollbacks/20270114010000_E400_baixa_perda_volta.sql

-- 1. Onde a baixa fica registrada ---------------------------------------------------------------
ALTER TABLE public.ocorrencias_perda ADD COLUMN IF NOT EXISTS baixado_em timestamptz;
ALTER TABLE public.ocorrencias_perda ADD COLUMN IF NOT EXISTS baixa_historico_id uuid;
ALTER TABLE public.ocorrencias_perda ADD COLUMN IF NOT EXISTS baixado_por uuid;

COMMENT ON COLUMN public.ocorrencias_perda.baixado_em IS
  'E400/R157: quando o material foi tirado do estoque por esta perda. Nulo enquanto nao baixado.';
COMMENT ON COLUMN public.ocorrencias_perda.baixa_historico_id IS
  'E400/R157: o lancamento em rastreamento_historico que tirou o material. E o que impede baixar duas vezes.';
COMMENT ON COLUMN public.ocorrencias_perda.baixado_por IS
  'E400/R157: quem deu a baixa.';

-- A baixa e do sistema, nunca do navegador: sem GRANT, nem UPDATE direto para authenticated.
REVOKE UPDATE (baixado_em, baixa_historico_id, baixado_por)
  ON public.ocorrencias_perda FROM PUBLIC, anon, authenticated;

-- 2. Quem encerra e ainda nao baixou precisa dizer de onde sai ---------------------------------
CREATE OR REPLACE FUNCTION public.ocorrencia_encerrada_exige_posicao()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $fn$
BEGIN
  IF lower(coalesce(new.status, '')) IN ('encerrado', 'encerrada')
     AND new.baixa_historico_id IS NULL
     THEN
    RAISE EXCEPTION 'Encerrar a perda exige de onde o material sai (p_posicao_id): sem isso o saldo continua contando material que ninguem tem'
      USING ERRCODE = 'check_violation',
            HINT = 'USE_BAIXAR_OCORRENCIA';
  END IF;
  RETURN new;
END;
$fn$;

DROP TRIGGER IF EXISTS ocorrencia_encerrada_exige_posicao ON public.ocorrencias_perda;
CREATE TRIGGER ocorrencia_encerrada_exige_posicao
  BEFORE UPDATE OF status ON public.ocorrencias_perda
  FOR EACH ROW EXECUTE FUNCTION public.ocorrencia_encerrada_exige_posicao();

REVOKE ALL ON FUNCTION public.ocorrencia_encerrada_exige_posicao() FROM PUBLIC, anon, authenticated;

-- 3. A baixa, com a alcada da R157 e o "uma vez so" ----------------------------------------------
CREATE OR REPLACE FUNCTION public.baixar_ocorrencia_perda(
  p_ocorrencia_id uuid,
  p_posicao_id uuid,
  p_observacao text DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  v_uid       uuid := auth.uid();
  v_tenant    uuid := public.effective_tenant_id();
  v_oc        public.ocorrencias_perda%rowtype;
  v_alcada    text;
  v_hist_id   uuid;
  v_qtd       integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT * INTO v_oc FROM public.ocorrencias_perda WHERE id = p_ocorrencia_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Ocorrência % não encontrada', p_ocorrencia_id USING ERRCODE = 'no_data_found';
  END IF;

  IF v_oc.tenant_id IS DISTINCT FROM v_tenant THEN
    RAISE EXCEPTION 'Ocorrência de outra unidade' USING ERRCODE = 'no_data_found';
  END IF;

  -- Repetir a baixa nao tira material de novo: devolve o que ja foi feito.
  IF v_oc.baixa_historico_id IS NOT NULL THEN
    RETURN jsonb_build_object(
      'resultado', 'ja_baixada',
      'ocorrencia_id', v_oc.id,
      'historico_id', v_oc.baixa_historico_id,
      'baixado_em', v_oc.baixado_em
    );
  END IF;

  IF lower(coalesce(v_oc.status, '')) = 'descartada' THEN
    RAISE EXCEPTION 'Ocorrência descartada não baixa estoque' USING ERRCODE = 'check_violation';
  END IF;

  IF v_oc.produto_id IS NULL OR coalesce(v_oc.quantidade, 0) <= 0 THEN
    RAISE EXCEPTION 'Ocorrência sem produto ou sem quantidade conhecida não tem o que baixar'
      USING ERRCODE = 'check_violation';
  END IF;

  IF v_oc.lote_id IS NOT NULL THEN
    RAISE EXCEPTION 'Baixa de ocorrência com lote ainda não tem caminho seguro; fale com a Coordenação de Logística'
      USING ERRCODE = 'feature_not_supported';
  END IF;

  IF p_posicao_id IS NULL THEN
    RAISE EXCEPTION 'Informe de onde o material sai (p_posicao_id)' USING ERRCODE = 'null_value_not_allowed';
  END IF;

  IF NOT public.pode_movimentar_estoque(v_uid, v_tenant) THEN
    RAISE EXCEPTION 'Usuário sem papel não pode dar baixa por perda'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  -- R157: acima de R$ 500 so a direcao. Sem papel de direcao, a baixa nao existe (nada e tirado antes).
  -- `app_role` so tem operador, supervisor e admin: a direcao e quem tem `admin`.
  v_alcada := public.alcada_baixa_perda(v_oc.valor_prejuizo);
  IF v_alcada = 'diretor' AND NOT public.has_role(v_uid, 'admin') THEN
    RAISE EXCEPTION 'Prejuizo de R$ % passa da alçada da Coordenação de Logística: só a direção dá esta baixa',
      round(coalesce(v_oc.valor_prejuizo, 0), 2)
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  v_qtd := v_oc.quantidade;

  -- A saida passa pela funcao de movimentacao: saldo, papel, unidade e historico num lugar so.
  v_hist_id := public.registrar_movimentacao_produto(
    p_produto_id          => v_oc.produto_id,
    p_quantidade          => v_qtd,
    p_tipo                => 'perda_confirmada',
    p_descricao           => 'Baixa por perda ' || v_oc.codigo
                             || coalesce(': ' || nullif(trim(p_observacao), ''), ''),
    p_posicao_origem      => p_posicao_id
  );

  UPDATE public.ocorrencias_perda
     SET baixa_historico_id = v_hist_id,
         baixado_em         = now(),
         baixado_por        = v_uid
   WHERE id = v_oc.id;

  RETURN jsonb_build_object(
    'resultado', 'baixada',
    'ocorrencia_id', v_oc.id,
    'historico_id', v_hist_id,
    'quantidade', v_qtd,
    'alcada', v_alcada
  );
END;
$fn$;

REVOKE ALL ON FUNCTION public.baixar_ocorrencia_perda(uuid, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.baixar_ocorrencia_perda(uuid, uuid, text) TO authenticated, service_role;

COMMENT ON FUNCTION public.baixar_ocorrencia_perda(uuid, uuid, text) IS
  'E400/R157: tira do estoque o material perdido de uma ocorrencia, uma vez so, respeitando a alcada de R$ 500.';