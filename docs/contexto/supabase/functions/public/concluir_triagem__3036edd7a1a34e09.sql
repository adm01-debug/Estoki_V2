CREATE OR REPLACE FUNCTION public.concluir_triagem(p_triagem_id uuid, p_quantidade_aprovada integer, p_quantidade_liberada integer DEFAULT NULL::integer, p_quantidade_recebida integer DEFAULT NULL::integer, p_grupos jsonb DEFAULT '[]'::jsonb, p_teste_funcional_ok boolean DEFAULT NULL::boolean, p_teste_funcional_obs text DEFAULT NULL::text, p_observacoes text DEFAULT NULL::text, p_checklist jsonb DEFAULT NULL::jsonb, p_amostragem jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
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

  -- RB-101: publica triagem.ok (lote sem ids registra o motivo e segue).
  PERFORM public.publicar_triagem_ok(p_triagem_id);

  RETURN jsonb_build_object(
    'resultado', v_resultado,
    'quantidade_aprovada', p_quantidade_aprovada,
    'quantidade_reprovada', v_reprovada,
    'quantidade_liberada', v_liberada,
    'evento', public.triagem_evento_ok(p_triagem_id)
  );
END
$function$
