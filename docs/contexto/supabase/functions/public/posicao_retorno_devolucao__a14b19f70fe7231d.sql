CREATE OR REPLACE FUNCTION public.posicao_retorno_devolucao(p_posicao uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_id uuid;
BEGIN
  IF p_posicao IS NOT NULL THEN
    RETURN p_posicao;
  END IF;

  SELECT id INTO v_id
  FROM public.posicoes_estoque
  WHERE tenant_id = public.effective_tenant_id()
    AND (
      lower(codigo) LIKE '%quarentena%'
      OR lower(zona) LIKE '%quarentena%'
      OR lower(tipo::text) LIKE '%quarentena%'
    )
  ORDER BY codigo
  LIMIT 1;
  IF v_id IS NOT NULL THEN
    RETURN v_id;
  END IF;

  SELECT id INTO v_id
  FROM public.posicoes_estoque
  WHERE tenant_id = public.effective_tenant_id()
    AND lower(tipo::text) LIKE '%recebimento%'
  ORDER BY codigo
  LIMIT 1;
  IF v_id IS NOT NULL THEN
    RETURN v_id;
  END IF;

  SELECT id INTO v_id
  FROM public.posicoes_estoque
  WHERE tenant_id = public.effective_tenant_id()
  ORDER BY codigo
  LIMIT 1;

  RETURN v_id;
END;
$function$
