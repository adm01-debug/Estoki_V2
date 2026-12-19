CREATE OR REPLACE FUNCTION public.mfa_backup_codigo_consumir(p_hash text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_fator uuid;
  v_hash_id text;
  v_codigos jsonb;
  v_restantes jsonb;
  v_achou boolean := false;
BEGIN
  IF to_regclass('auth.mfa_factors') IS NULL THEN
    RETURN false;
  END IF;

  IF p_hash IS NULL OR length(p_hash) < 32 THEN
    RETURN false;
  END IF;

  SELECT f.id INTO v_fator
    FROM auth.mfa_factors f
   WHERE f.user_id = auth.uid() AND f.factor_type = 'totp' AND f.status = 'verified'
   ORDER BY f.created_at DESC
   LIMIT 1;

  IF v_fator IS NULL THEN
    RETURN false;
  END IF;

  v_hash_id := encode(sha256(convert_to(p_hash, 'UTF8')), 'hex');

  SELECT COALESCE(factor_data -> 'codigos_backup', '[]'::jsonb)
    INTO v_codigos
    FROM auth.mfa_factors WHERE id = v_fator;

  SELECT COALESCE(jsonb_agg(c), '[]'::jsonb), bool_or(c ->> 'hash' = v_hash_id)
    INTO v_restantes, v_achou
    FROM jsonb_array_elements(v_codigos) c
   WHERE (c ->> 'hash') IS DISTINCT FROM v_hash_id;

  IF NOT COALESCE(v_achou, false) THEN
    RETURN false;
  END IF;

  -- O celular se perdeu: o codigo de backup autoriza destravar o acesso.
  -- Sem remover o fator, o usuario ficaria preso no /2fa para sempre (o TOTP
  -- nunca mais chegaria). Os codigos restantes vao junto: gere um lote novo
  -- depois de reativar o autenticador.
  DELETE FROM auth.mfa_factors WHERE id = v_fator AND user_id = auth.uid();

  RETURN true;
END;
$function$
