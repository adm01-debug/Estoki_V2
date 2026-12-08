-- RB-100 (plano de replicacao do Bitrix, onda 4): a triagem passa a gravar as quantidades.
--
-- Causa (achado K4-08 / FA-30): a triagem nao gravava quantas pecas foram aprovadas,
-- reprovadas nem liberadas. `FormularioTriagem.handleSubmit` so mandava resultado,
-- observacoes e data_fim para `eventos_triagem`, que nao tinha coluna de quantidade.
-- Sem a quantidade liberada nao ha como o Design por a quantidade certa na O.S.
-- (regra do dono de 06/12) nem como o Finance pagar o saldo do fabricado (DD-48).
--
-- O que entra:
--   1. eventos_triagem: fila (programada/urgente/diaria/evento), quantidades recebida,
--      aprovada, reprovada e LIBERADA para personalizacao, repescagem (0..4) com a
--      triagem de origem, teste funcional gravado.
--   2. triagem_reprovacoes: ate 4 grupos de reprovacao por triagem, cada um com
--      quantidade, motivo (lista do Bitrix + os 5 que faltavam), foto e destino
--      troca x conserto.
--   3. concluir_triagem(): grava grupos + quantidades + fim numa transacao so e deriva
--      o resultado (aprovado / aprovado_parcial / reprovado). SECURITY INVOKER: quem
--      decide se pode e a RLS que ja existe (operador na propria triagem aberta,
--      admin/supervisor em qualquer uma).
--   4. repescar_triagem(): abre a nova triagem das pecas reprovadas, no maximo 4 vezes.
--   5. triagem_evento_ok(): GANCHO do evento `triagem.ok` (#22). Monta tipo, ids,
--      dados e chave_unica no formato de `eventos_publicar()` do kit promo-tarefas
--      (RB-004). A publicacao na outbox e o RB-101 (cartao separado): ele so chama
--      `eventos_publicar(...)` com o que esta funcao devolve.
--
-- Fora daqui, de proposito: modo "sem triagem" e prazo de 8 h por fila (DEC-13,
-- pendente com o dono); status do lote (RB-099); a NF nascer "aguardando conferencia"
-- (RB-098).

-- 1. Colunas novas em eventos_triagem ----------------------------------------
ALTER TABLE public.eventos_triagem
  ADD COLUMN IF NOT EXISTS fila text NOT NULL DEFAULT 'programada',
  ADD COLUMN IF NOT EXISTS quantidade_recebida integer,
  ADD COLUMN IF NOT EXISTS quantidade_aprovada integer,
  ADD COLUMN IF NOT EXISTS quantidade_reprovada integer,
  ADD COLUMN IF NOT EXISTS quantidade_liberada integer,
  ADD COLUMN IF NOT EXISTS repescagem smallint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS triagem_origem_id uuid REFERENCES public.eventos_triagem(id),
  ADD COLUMN IF NOT EXISTS teste_funcional_ok boolean,
  ADD COLUMN IF NOT EXISTS teste_funcional_obs text;

ALTER TABLE public.eventos_triagem
  DROP CONSTRAINT IF EXISTS eventos_triagem_fila_check,
  ADD CONSTRAINT eventos_triagem_fila_check
    CHECK (fila IN ('programada', 'urgente', 'diaria', 'evento')),
  DROP CONSTRAINT IF EXISTS eventos_triagem_quantidades_check,
  ADD CONSTRAINT eventos_triagem_quantidades_check CHECK (
    coalesce(quantidade_recebida, 0) >= 0
    AND coalesce(quantidade_aprovada, 0) >= 0
    AND coalesce(quantidade_reprovada, 0) >= 0
    AND coalesce(quantidade_liberada, 0) >= 0
    AND (quantidade_liberada IS NULL OR quantidade_liberada <= coalesce(quantidade_aprovada, 0))
    AND (quantidade_recebida IS NULL
         OR coalesce(quantidade_aprovada, 0) + coalesce(quantidade_reprovada, 0) <= quantidade_recebida)
  ),
  DROP CONSTRAINT IF EXISTS eventos_triagem_repescagem_check,
  ADD CONSTRAINT eventos_triagem_repescagem_check CHECK (repescagem BETWEEN 0 AND 4);

-- Uma repescagem por triagem de origem (clique duplo nao abre duas).
CREATE UNIQUE INDEX IF NOT EXISTS uq_eventos_triagem_origem
  ON public.eventos_triagem (triagem_origem_id) WHERE triagem_origem_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_eventos_triagem_fila_aberta
  ON public.eventos_triagem (fila, created_at) WHERE data_fim IS NULL;

COMMENT ON COLUMN public.eventos_triagem.fila IS
  'RB-100: fila da triagem (programada, urgente, diaria, evento), herdada das etapas da SPA 2178.';
COMMENT ON COLUMN public.eventos_triagem.quantidade_liberada IS
  'RB-100: pecas liberadas para personalizacao. E a quantidade que o Design poe na O.S. e o gatilho do saldo do fabricado (DD-48).';
COMMENT ON COLUMN public.eventos_triagem.repescagem IS
  'RB-100: 0 = triagem original; 1..4 = numero da repescagem das pecas reprovadas.';

-- 2. Grupos de reprovacao -------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.triagem_reprovacoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  triagem_id uuid NOT NULL REFERENCES public.eventos_triagem(id) ON DELETE CASCADE,
  grupo smallint NOT NULL CHECK (grupo BETWEEN 1 AND 4),
  quantidade integer NOT NULL CHECK (quantidade > 0),
  motivo text NOT NULL CHECK (motivo IN (
    'risco', 'mancha', 'amassado', 'quebrado', 'faltando_pecas', 'cor_diferente',
    'tamanho_incorreto', 'rachadura', 'rasgado_perfurado', 'modelo_diferente', 'ziper',
    'embalagem', 'outro'
  )),
  destino text NOT NULL CHECK (destino IN ('troca', 'conserto')),
  foto_url text,
  observacao text,
  tenant_id uuid DEFAULT public.effective_tenant_id() REFERENCES public.tenants(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (triagem_id, grupo)
);

CREATE INDEX IF NOT EXISTS idx_triagem_reprovacoes_tenant_id ON public.triagem_reprovacoes (tenant_id);

COMMENT ON TABLE public.triagem_reprovacoes IS
  'RB-100: ate 4 grupos de reprovacao por triagem (quantidade, motivo, foto, destino troca x conserto).';

REVOKE ALL ON TABLE public.triagem_reprovacoes FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.triagem_reprovacoes TO authenticated;
GRANT ALL ON TABLE public.triagem_reprovacoes TO service_role;

ALTER TABLE public.triagem_reprovacoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view triage rejections" ON public.triagem_reprovacoes;
CREATE POLICY "Authenticated users can view triage rejections"
  ON public.triagem_reprovacoes FOR SELECT TO authenticated
  USING (true);

-- Mesmo desenho de eventos_triagem: o operador escreve na propria triagem em aberto;
-- admin/supervisor em qualquer uma.
DROP POLICY IF EXISTS "Operators can add rejections to own open triage" ON public.triagem_reprovacoes;
CREATE POLICY "Operators can add rejections to own open triage"
  ON public.triagem_reprovacoes FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.eventos_triagem t
     WHERE t.id = triagem_id AND t.operador_id = auth.uid() AND t.data_fim IS NULL
  ));

DROP POLICY IF EXISTS "Admins and supervisors can manage triage rejections" ON public.triagem_reprovacoes;
CREATE POLICY "Admins and supervisors can manage triage rejections"
  ON public.triagem_reprovacoes FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor'));

DROP POLICY IF EXISTS tenant_isolation ON public.triagem_reprovacoes;
CREATE POLICY tenant_isolation ON public.triagem_reprovacoes AS RESTRICTIVE FOR ALL TO authenticated
  USING (tenant_id IS NULL OR tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id IS NULL OR tenant_id = public.effective_tenant_id());

-- 2b. Colunas que o gancho le de `lotes` ------------------------------------------
-- `pedido_compra` nasceu em 20251220131737, migration que aborta no replay do CI (baseline
-- de falhas conhecidas), entao a coluna nao existe no Postgres descartavel. Garantir aqui
-- deixa a migration replayavel sem depender daquela falha pre-existente; em producao, onde
-- a coluna ja existe, o IF NOT EXISTS nao faz nada.
ALTER TABLE public.lotes ADD COLUMN IF NOT EXISTS pedido_compra TEXT;

-- 3. Gancho do evento triagem.ok -----------------------------------------------
-- Devolve NULL enquanto a triagem esta aberta ou se nada foi liberado.
CREATE OR REPLACE FUNCTION public.triagem_evento_ok(p_triagem_id uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $function$
  SELECT jsonb_build_object(
    'tipo', 'triagem.ok',
    'origem', 'estoki',
    'chave_unica', 'triagem:' || t.id::text || ':ok',
    'ids', jsonb_strip_nulls(jsonb_build_object(
      'estoki_triagem_id', t.id,
      'estoki_lote_id', t.lote_id,
      'estoki_produto_id', t.produto_id,
      'pedido_compra', l.pedido_compra,
      'nf_entrada', l.nf_entrada
    )),
    'dados', jsonb_build_object(
      'resultado', t.resultado,
      'liberacao', CASE
        WHEN coalesce(t.quantidade_reprovada, 0) = 0
             AND t.quantidade_liberada = coalesce(t.quantidade_aprovada, 0)
             AND (t.quantidade_recebida IS NULL OR t.quantidade_liberada >= t.quantidade_recebida)
          THEN 'total' ELSE 'parcial' END,
      'quantidade_recebida', t.quantidade_recebida,
      'quantidade_aprovada', t.quantidade_aprovada,
      'quantidade_reprovada', t.quantidade_reprovada,
      'quantidade_liberada', t.quantidade_liberada,
      'repescagem', t.repescagem,
      'triagem_origem_id', t.triagem_origem_id,
      'fornecedor', l.fornecedor,
      'concluida_em', t.data_fim
    )
  )
  FROM public.eventos_triagem t
  LEFT JOIN public.lotes l ON l.id = t.lote_id
  WHERE t.id = p_triagem_id
    AND t.data_fim IS NOT NULL
    AND coalesce(t.quantidade_liberada, 0) > 0
$function$;

COMMENT ON FUNCTION public.triagem_evento_ok(uuid) IS
  'RB-100: gancho do evento triagem.ok (#22). O RB-101 publica com eventos_publicar(tipo, origem, dados, ids, chave_unica).';

-- 4. Concluir a triagem ----------------------------------------------------------
-- p_grupos: [{ "quantidade": 3, "motivo": "rachadura", "destino": "troca",
--              "foto_url": "...", "observacao": "..." }, ...]  (no maximo 4)
-- p_checklist / p_amostragem: laudo F724 (mapa {item_id: boolean} e criterios da amostragem).
CREATE OR REPLACE FUNCTION public.concluir_triagem(
  p_triagem_id uuid,
  p_quantidade_aprovada integer,
  p_quantidade_liberada integer DEFAULT NULL,
  p_quantidade_recebida integer DEFAULT NULL,
  p_grupos jsonb DEFAULT '[]'::jsonb,
  p_teste_funcional_ok boolean DEFAULT NULL,
  p_teste_funcional_obs text DEFAULT NULL,
  p_observacoes text DEFAULT NULL,
  p_checklist jsonb DEFAULT NULL,
  p_amostragem jsonb DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $function$
DECLARE
  v_triagem public.eventos_triagem%ROWTYPE;
  v_grupos jsonb := coalesce(p_grupos, '[]'::jsonb);
  v_reprovada integer;
  v_liberada integer;
  v_resultado text;
  v_grupo jsonb;
  v_n integer := 0;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'sem sessao' USING ERRCODE = '42501';
  END IF;

  -- A RLS de SELECT/UPDATE decide quem enxerga e quem conclui.
  SELECT * INTO v_triagem FROM public.eventos_triagem WHERE id = p_triagem_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'triagem % nao encontrada', p_triagem_id USING ERRCODE = 'P0002';
  END IF;
  IF v_triagem.data_fim IS NOT NULL THEN
    RAISE EXCEPTION 'triagem ja concluida' USING ERRCODE = '22023';
  END IF;
  -- Trava a linha; FOR UPDATE tambem passa pela policy de UPDATE (operador so na propria).
  PERFORM 1 FROM public.eventos_triagem WHERE id = p_triagem_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'sem permissao para concluir esta triagem' USING ERRCODE = '42501';
  END IF;

  IF jsonb_typeof(v_grupos) <> 'array' OR jsonb_array_length(v_grupos) > 4 THEN
    RAISE EXCEPTION 'no maximo 4 grupos de reprovacao' USING ERRCODE = '22023';
  END IF;
  IF p_quantidade_aprovada IS NULL OR p_quantidade_aprovada < 0 THEN
    RAISE EXCEPTION 'quantidade aprovada invalida' USING ERRCODE = '22023';
  END IF;

  SELECT coalesce(sum((g->>'quantidade')::integer), 0) INTO v_reprovada
    FROM jsonb_array_elements(v_grupos) g;

  IF p_quantidade_aprovada + v_reprovada = 0 THEN
    RAISE EXCEPTION 'informe as pecas aprovadas ou um grupo de reprovacao' USING ERRCODE = '22023';
  END IF;

  v_liberada := coalesce(p_quantidade_liberada, p_quantidade_aprovada);
  IF v_liberada < 0 OR v_liberada > p_quantidade_aprovada THEN
    RAISE EXCEPTION 'quantidade liberada (%) passa das aprovadas (%)', v_liberada, p_quantidade_aprovada
      USING ERRCODE = '22023';
  END IF;

  v_resultado := CASE
    WHEN v_reprovada = 0 THEN 'aprovado'
    WHEN p_quantidade_aprovada = 0 THEN 'reprovado'
    ELSE 'aprovado_parcial'
  END;

  FOR v_grupo IN SELECT * FROM jsonb_array_elements(v_grupos) LOOP
    v_n := v_n + 1;
    INSERT INTO public.triagem_reprovacoes
      (triagem_id, grupo, quantidade, motivo, destino, foto_url, observacao, tenant_id)
    VALUES (
      p_triagem_id, v_n, (v_grupo->>'quantidade')::integer, v_grupo->>'motivo',
      v_grupo->>'destino', nullif(v_grupo->>'foto_url', ''), nullif(v_grupo->>'observacao', ''),
      v_triagem.tenant_id
    );
  END LOOP;

  UPDATE public.eventos_triagem SET
    quantidade_recebida = coalesce(p_quantidade_recebida, quantidade_recebida),
    quantidade_aprovada = p_quantidade_aprovada,
    quantidade_reprovada = v_reprovada,
    quantidade_liberada = v_liberada,
    teste_funcional_ok = p_teste_funcional_ok,
    teste_funcional_obs = nullif(p_teste_funcional_obs, ''),
    observacoes = coalesce(p_observacoes, observacoes),
    resultado = v_resultado,
    -- Conserto sai dos proprios grupos (destino 'conserto'), sem parametro extra.
    quantidade_conserto = (
      SELECT coalesce(sum((g->>'quantidade')::integer), 0)
        FROM jsonb_array_elements(v_grupos) g
       WHERE g->>'destino' = 'conserto'
    ),
    checklist = coalesce(p_checklist, checklist),
    amostragem = coalesce(p_amostragem, amostragem),
    data_fim = now()
  WHERE id = p_triagem_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'sem permissao para concluir esta triagem' USING ERRCODE = '42501';
  END IF;

  RETURN jsonb_build_object(
    'resultado', v_resultado,
    'quantidade_aprovada', p_quantidade_aprovada,
    'quantidade_reprovada', v_reprovada,
    'quantidade_liberada', v_liberada,
    'evento', public.triagem_evento_ok(p_triagem_id)
  );
END
$function$;

COMMENT ON FUNCTION public.concluir_triagem(uuid, integer, integer, integer, jsonb, boolean, text, text, jsonb, jsonb) IS
  'RB-100: conclui a triagem com quantidades e grupos de reprovacao; devolve o resultado e o gancho triagem.ok.';

-- 5. Repescagem ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.repescar_triagem(p_triagem_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $function$
DECLARE
  v_origem public.eventos_triagem%ROWTYPE;
  v_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'sem sessao' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_origem FROM public.eventos_triagem WHERE id = p_triagem_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'triagem % nao encontrada', p_triagem_id USING ERRCODE = 'P0002';
  END IF;
  IF v_origem.data_fim IS NULL THEN
    RAISE EXCEPTION 'conclua a triagem antes de repescar' USING ERRCODE = '22023';
  END IF;
  IF coalesce(v_origem.quantidade_reprovada, 0) = 0 THEN
    RAISE EXCEPTION 'nao ha pecas reprovadas para repescar' USING ERRCODE = '22023';
  END IF;
  IF v_origem.repescagem >= 4 THEN
    RAISE EXCEPTION 'limite de 4 repescagens atingido' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.eventos_triagem
    (lote_id, produto_id, operador_id, fila, quantidade_recebida, repescagem, triagem_origem_id, tenant_id)
  VALUES
    (v_origem.lote_id, v_origem.produto_id, auth.uid(), v_origem.fila, v_origem.quantidade_reprovada,
     v_origem.repescagem + 1, v_origem.id, v_origem.tenant_id)
  RETURNING id INTO v_id;

  RETURN v_id;
END
$function$;

COMMENT ON FUNCTION public.repescar_triagem(uuid) IS
  'RB-100: abre a repescagem das pecas reprovadas (no maximo 4 por cadeia).';

REVOKE ALL ON FUNCTION public.triagem_evento_ok(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.concluir_triagem(uuid, integer, integer, integer, jsonb, boolean, text, text, jsonb, jsonb) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.repescar_triagem(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.triagem_evento_ok(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.concluir_triagem(uuid, integer, integer, integer, jsonb, boolean, text, text, jsonb, jsonb) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.repescar_triagem(uuid) TO authenticated, service_role;
