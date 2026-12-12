-- Etapa 287 (conclusao) / etapa 213: as 2 RPCs de estoque ainda liam a tabela demo `products`.
-- Repontadas para o catalogo real antes de tirar a demo do schema `public`.

CREATE OR REPLACE FUNCTION public.get_reorder_point(p_product_id uuid DEFAULT NULL::uuid)
 RETURNS integer
 LANGUAGE plpgsql
 STABLE
AS $function$
DECLARE
  v_point integer;
BEGIN
  IF p_product_id IS NULL THEN
    -- valor default global (fallback do check-reorder)
    RETURN 10;
  END IF;
  SELECT coalesce(ponto_pedido, 0) INTO v_point FROM public.produtos WHERE id = p_product_id;
  RETURN coalesce(v_point, 0);
END;
$function$;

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
$function$;

-- A demo `products` (21 linhas de scaffold de 22/05/2026) sai de `public`: 0 FKs apontando
-- para ela (medido 16/12/2026) e 0 leitores de codigo desde a #991. Movida para `arquivo`
-- em vez de apagada — nenhuma linha e perdida e fica reversivel.
CREATE SCHEMA IF NOT EXISTS arquivo;
REVOKE ALL ON SCHEMA arquivo FROM anon, authenticated;
ALTER TABLE IF EXISTS public.products SET SCHEMA arquivo;
COMMENT ON TABLE arquivo.products IS
  'Demo do scaffold (22/05/2026), arquivada em 17/12/2026: nao usar. Catalogo real = public.produtos.';
