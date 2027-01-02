CREATE OR REPLACE FUNCTION public.calcular_giro_mensal(p_tenant_id uuid DEFAULT effective_tenant_id())
 RETURNS TABLE(produto_id uuid, giro integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT sm.product_id,
         sum(sm.quantity)::integer AS giro
    FROM public.stock_movements sm
   WHERE sm.tenant_id = p_tenant_id
     AND sm.product_id IS NOT NULL
     AND sm.type IN ('saida', 'saída', 'exit', 'out', 'venda', 'consumo', 'perda', 'transferencia_saida')
     AND sm.created_at >= (now() - interval '30 days')
   GROUP BY sm.product_id
$function$
