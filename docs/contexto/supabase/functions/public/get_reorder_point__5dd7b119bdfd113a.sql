CREATE OR REPLACE FUNCTION public.get_reorder_point(p_product_id uuid DEFAULT NULL::uuid)
 RETURNS integer
 LANGUAGE plpgsql
 STABLE
AS $function$
DECLARE
  v_point integer;
BEGIN
  IF p_product_id IS NULL THEN
    -- valor default global (usado como fallback pelo check-reorder)
    RETURN 10;
  END IF;
  SELECT coalesce(reorder_point, 0) INTO v_point FROM public.products WHERE id = p_product_id;
  RETURN coalesce(v_point, 0);
END;
$function$
