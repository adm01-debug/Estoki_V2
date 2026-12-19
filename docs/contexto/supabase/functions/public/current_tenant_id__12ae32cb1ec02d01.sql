CREATE OR REPLACE FUNCTION public.current_tenant_id()
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_claim TEXT;
  v_tenant UUID;
BEGIN
  -- Preferência: claim explícito no JWT
  BEGIN
    v_claim := current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id';
    IF v_claim IS NOT NULL AND v_claim <> '' THEN
      RETURN v_claim::UUID;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    -- ignora
  END;

  -- Fallback: primeiro tenant do usuário autenticado
  SELECT tenant_id INTO v_tenant
  FROM public.tenant_members
  WHERE user_id = auth.uid()
  ORDER BY created_at ASC
  LIMIT 1;

  RETURN v_tenant;
END;
$function$
