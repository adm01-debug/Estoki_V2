CREATE OR REPLACE FUNCTION public.recalcular_giro_mensal(p_tenant_id uuid DEFAULT effective_tenant_id())
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_linhas integer;
BEGIN
  -- So entra quem aparece em calcular_giro_mensal, ou seja, quem teve saida. Produto sem saida
  -- registrada fica com o giro que tem: ausencia de registro nao prova que ele parou de sair.
  WITH novo AS (
    SELECT p.id, p.sku, p.giro_mensal AS anterior, c.giro
      FROM public.calcular_giro_mensal(p_tenant_id) c
      JOIN public.produtos p ON p.id = c.produto_id AND p.tenant_id = p_tenant_id
     WHERE p.giro_mensal IS DISTINCT FROM c.giro
       FOR UPDATE OF p
  ), trocado AS (
    UPDATE public.produtos p
       SET giro_mensal = n.giro
      FROM novo n
     WHERE p.id = n.id
    RETURNING p.id
  )
  INSERT INTO public.audit_log (action, entity_type, entity_id, entity_label, old_values, new_values, metadata, tenant_id)
  SELECT 'update', 'produto', n.id::text, n.sku,
         jsonb_build_object('giro_mensal', n.anterior),
         jsonb_build_object('giro_mensal', n.giro),
         jsonb_build_object('origem', 'recalcular_giro_mensal', 'periodo_dias', 30),
         p_tenant_id
    FROM novo n
    JOIN trocado t ON t.id = n.id;

  GET DIAGNOSTICS v_linhas = ROW_COUNT;
  RETURN v_linhas;
END;
$function$
