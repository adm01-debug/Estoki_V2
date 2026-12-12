CREATE OR REPLACE FUNCTION public.triagem_evento_ok(p_triagem_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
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
$function$
