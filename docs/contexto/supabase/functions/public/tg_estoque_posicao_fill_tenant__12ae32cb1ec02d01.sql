CREATE OR REPLACE FUNCTION public.tg_estoque_posicao_fill_tenant()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.tenant_id IS NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.posicoes_estoque WHERE id = NEW.posicao_id;
  END IF;
  IF NEW.tenant_id IS NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.produtos WHERE id = NEW.produto_id;
  END IF;
  RETURN NEW;
END;
$function$
