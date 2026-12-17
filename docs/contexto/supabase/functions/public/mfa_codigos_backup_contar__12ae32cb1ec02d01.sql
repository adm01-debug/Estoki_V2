CREATE OR REPLACE FUNCTION public.mfa_codigos_backup_contar()
 RETURNS integer
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_total integer;
BEGIN
  -- O schema auth nao existe no Postgres descartavel do replay de migrations;
  -- em plpgsql o nome so e resolvido em runtime (LANGUAGE sql resolveria na
  -- criacao e abortava o replay).
  IF to_regclass('auth.mfa_factors') IS NULL THEN
    RETURN 0;
  END IF;

  SELECT COALESCE(
    jsonb_array_length(
      COALESCE((SELECT f.factor_data -> 'codigos_backup' FROM auth.mfa_factors f WHERE f.user_id = auth.uid()), '[]'::jsonb)
    ),
    0
  ) INTO v_total;

  RETURN COALESCE(v_total, 0);
END;
$function$
