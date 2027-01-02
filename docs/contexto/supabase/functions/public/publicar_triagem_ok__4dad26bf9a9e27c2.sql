CREATE OR REPLACE FUNCTION public.publicar_triagem_ok(p_triagem_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_tenant  uuid;
  v_ev      jsonb;
  v_lote    record;
  v_chave   text;
  v_faltam  text[] := '{}';
  v_ids     jsonb;
  v_dados   jsonb;
  v_id      uuid;
BEGIN
  -- Guarda: usuário com sessão só publica triagem do próprio tenant. Sem sessão
  -- (service_role) segue; anon não tem EXECUTE (seção 4).
  SELECT t.tenant_id INTO v_tenant FROM public.eventos_triagem t WHERE t.id = p_triagem_id;
  IF auth.uid() IS NOT NULL AND v_tenant IS DISTINCT FROM public.effective_tenant_id() THEN
    RAISE EXCEPTION 'sem permissao para publicar esta triagem' USING ERRCODE = '42501';
  END IF;

  v_ev := public.triagem_evento_ok(p_triagem_id);
  IF v_ev IS NULL THEN
    RETURN NULL;                                       -- não concluída ou nada liberado
  END IF;

  SELECT l.numero_lote, l.supply_pedido_compra_id, l.champions_pedido_id,
         l.champions_item_id, l.singu_fornecedor_id, t.repescagem, t.data_fim, t.quantidade_aprovada
    INTO v_lote
    FROM public.eventos_triagem t
    LEFT JOIN public.lotes l ON l.id = t.lote_id
   WHERE t.id = p_triagem_id;

  v_chave := 'triagem:' || p_triagem_id::text || ':v' || (COALESCE(v_lote.repescagem, 0) + 1)::text;

  IF nullif(btrim(v_lote.supply_pedido_compra_id), '') IS NULL THEN v_faltam := v_faltam || 'supply_pedido_compra_id'::text; END IF;
  IF nullif(btrim(v_lote.champions_pedido_id), '') IS NULL THEN v_faltam := v_faltam || 'champions_pedido_id'::text; END IF;
  IF nullif(btrim(v_lote.champions_item_id), '') IS NULL THEN v_faltam := v_faltam || 'champions_item_id'::text; END IF;
  IF array_length(v_faltam, 1) IS NOT NULL THEN
    INSERT INTO public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    VALUES ('triagem.ok', v_chave, 'estoki', 'sem_ids:' || array_to_string(v_faltam, ','));
    RETURN NULL;
  END IF;

  BEGIN
    v_ids := jsonb_strip_nulls(jsonb_build_object(
      'supply_pedido_compra_id', v_lote.supply_pedido_compra_id,
      'champions_pedido_id', v_lote.champions_pedido_id,
      'champions_item_id', v_lote.champions_item_id,
      'singu_fornecedor_id', nullif(btrim(v_lote.singu_fornecedor_id), '')
    ));
    v_dados := COALESCE(v_ev -> 'dados', '{}'::jsonb)
      || COALESCE(v_ev -> 'ids', '{}'::jsonb)          -- ids internos do Estoki
      || jsonb_strip_nulls(jsonb_build_object(
           'aprovado_em', v_lote.data_fim,
           'quantidade_aprovada', COALESCE(v_lote.quantidade_aprovada, 0),
           'lote', nullif(btrim(v_lote.numero_lote), '')
         ));
    v_id := public.estoki_evento_publicar('triagem.ok', COALESCE(v_ev ->> 'origem', 'estoki'), v_dados, v_ids, v_chave, 1);
  EXCEPTION WHEN others THEN
    INSERT INTO public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    VALUES ('triagem.ok', v_chave, 'estoki', left('erro:' || SQLSTATE || ':' || SQLERRM, 500));
    RETURN NULL;
  END;
  RETURN v_id;                                         -- null = sem destino ativo (o kit registra)
END
$function$
