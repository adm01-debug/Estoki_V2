CREATE OR REPLACE FUNCTION public.tg_rastreamento_fill_tenant()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.tenant_id IS NULL AND NEW.produto_id IS NOT NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.produtos WHERE id = NEW.produto_id;
  END IF;
  IF NEW.tenant_id IS NULL AND NEW.lote_id IS NOT NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.lotes WHERE id = NEW.lote_id;
  END IF;
  IF NEW.tenant_id IS NULL AND NEW.posicao_id IS NOT NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.posicoes_estoque WHERE id = NEW.posicao_id;
  END IF;
  RETURN NEW;
END;
$function$
