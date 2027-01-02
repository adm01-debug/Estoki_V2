CREATE OR REPLACE FUNCTION public.get_min_stock_threshold(p_product_id uuid DEFAULT NULL::uuid)
 RETURNS integer
 LANGUAGE plpgsql
 STABLE
AS $function$
DECLARE
  v_min integer;
BEGIN
  IF p_product_id IS NULL THEN
    RETURN 5;
  END IF;
  SELECT coalesce(estoque_minimo, 0) INTO v_min FROM public.produtos WHERE id = p_product_id;
  RETURN coalesce(v_min, 0);
END;
$function$
