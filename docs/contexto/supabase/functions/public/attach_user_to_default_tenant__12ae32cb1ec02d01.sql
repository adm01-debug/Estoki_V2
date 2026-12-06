CREATE OR REPLACE FUNCTION public.attach_user_to_default_tenant()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_tenant UUID;
BEGIN
  -- Slug pedido no cadastro. Casa so com tenant existente: o valor vem do cliente.
  SELECT id INTO v_tenant
    FROM public.tenants
   WHERE slug = NEW.raw_user_meta_data->>'tenant_slug'
   LIMIT 1;

  IF v_tenant IS NULL THEN
    SELECT id INTO v_tenant FROM public.tenants WHERE slug = 'default' LIMIT 1;
  END IF;

  IF v_tenant IS NOT NULL THEN
    INSERT INTO public.tenant_members (tenant_id, user_id, papel)
    VALUES (v_tenant, NEW.id, 'member')
    ON CONFLICT (tenant_id, user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$function$
