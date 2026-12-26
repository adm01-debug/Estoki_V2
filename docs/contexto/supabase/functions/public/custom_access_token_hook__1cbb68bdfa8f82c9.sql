CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID;
  v_tenant  UUID;
BEGIN
  IF event IS NULL THEN
    RETURN event;
  END IF;

  BEGIN
    v_user_id := (event ->> 'user_id')::UUID;
  EXCEPTION WHEN OTHERS THEN
    RETURN event; -- user_id ausente ou fora do formato UUID
  END;

  IF v_user_id IS NULL THEN
    RETURN event;
  END IF;

  BEGIN
    -- Mesmo criterio do fallback de `current_tenant_id()`: vinculo mais antigo.
    -- `id` como desempate para a escolha ser deterministica quando `created_at` empata.
    SELECT tm.tenant_id INTO v_tenant
    FROM public.tenant_members tm
    WHERE tm.user_id = v_user_id
    ORDER BY tm.created_at ASC, tm.id ASC
    LIMIT 1;
  EXCEPTION WHEN OTHERS THEN
    RETURN event;
  END;

  IF v_tenant IS NULL THEN
    RETURN event;
  END IF;

  RETURN jsonb_set(event, '{claims,tenant_id}', to_jsonb(v_tenant::text), true);
EXCEPTION WHEN OTHERS THEN
  -- Rede de seguranca final: qualquer falha inesperada devolve o event original.
  RETURN event;
END;
$function$
