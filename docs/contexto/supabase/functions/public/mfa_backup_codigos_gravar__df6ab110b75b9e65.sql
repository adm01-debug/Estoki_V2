CREATE OR REPLACE FUNCTION public.mfa_backup_codigos_gravar(p_hashes text[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_fator uuid;
  v_lista jsonb;
  v_total integer;
BEGIN
  IF to_regclass('auth.mfa_factors') IS NULL THEN
    RAISE EXCEPTION 'schema auth ausente' USING ERRCODE = '42501';
  END IF;

  IF p_hashes IS NULL OR array_length(p_hashes, 1) IS NULL OR array_length(p_hashes, 1) > 50 THEN
    RAISE EXCEPTION 'lote de hashes invalido' USING ERRCODE = '22023';
  END IF;

  IF EXISTS (SELECT 1 FROM unnest(p_hashes) h WHERE h IS NULL OR length(h) < 32) THEN
    RAISE EXCEPTION 'hash invalido no lote' USING ERRCODE = '22023';
  END IF;

  SELECT f.id INTO v_fator
    FROM auth.mfa_factors f
   WHERE f.user_id = auth.uid() AND f.factor_type = 'totp' AND f.status = 'verified'
   ORDER BY f.created_at DESC
   LIMIT 1;

  IF v_fator IS NULL THEN
    RAISE EXCEPTION 'usuario sem fator TOTP verificado' USING ERRCODE = '42501';
  END IF;

  -- Um lote novo substitui o anterior: codigo velho deixa de valer.
  SELECT COALESCE(jsonb_agg(jsonb_build_object('hash', encode(sha256(convert_to(h, 'UTF8')), 'hex'))), '[]'::jsonb)
    INTO v_lista
    FROM unnest(p_hashes) h;

  UPDATE auth.mfa_factors
     SET factor_data = jsonb_set(COALESCE(factor_data, '{}'::jsonb), '{codigos_backup}', v_lista, true)
   WHERE id = v_fator AND user_id = auth.uid();

  v_total := jsonb_array_length(v_lista);
  RETURN v_total;
END;
$function$
