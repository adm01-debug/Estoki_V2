CREATE OR REPLACE FUNCTION public.repescar_triagem(p_triagem_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SET search_path TO 'public'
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
$function$
