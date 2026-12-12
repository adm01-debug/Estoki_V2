-- F725: a tela de Segurança anunciava "Codigos de Recuperacao" como "Em breve".
-- O unico segundo fator real era o TOTP do Supabase, entao perder o celular
-- significava perder a conta (o reset de MFA exige acesso de admin do projeto).
--
-- Aqui ficam os codigos de backup: 10 codigos de uso unico, guardados como hash
-- SHA-256 dentro do fator TOTP do proprio Supabase (auth.mfa_factors), sem
-- tabela nova e sem service_role. A tabela do schema auth continua sem exposicao:
-- o acesso e so pelas RPC abaixo, SECURITY DEFINER, que conferem pelo auth.uid()
-- que o fator pertence ao usuario da sessao.
CREATE OR REPLACE FUNCTION public.mfa_codigos_backup_contar()
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

CREATE OR REPLACE FUNCTION public.mfa_backup_codigos_gravar(p_hashes text[])
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

-- Consome um codigo: devolve true so na primeira vez que o hash aparece e,
-- nesse caso, remove o fator TOTP perdido para o login poder concluir.
CREATE OR REPLACE FUNCTION public.mfa_backup_codigo_consumir(p_hash text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

REVOKE ALL ON FUNCTION public.mfa_codigos_backup_contar() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.mfa_backup_codigos_gravar(text[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.mfa_backup_codigo_consumir(text) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.mfa_codigos_backup_contar() TO authenticated;
GRANT EXECUTE ON FUNCTION public.mfa_backup_codigos_gravar(text[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mfa_backup_codigo_consumir(text) TO authenticated;

COMMENT ON FUNCTION public.mfa_codigos_backup_contar() IS
  'Quantos codigos de recuperacao o usuario logado ainda tem (F725).';
COMMENT ON FUNCTION public.mfa_backup_codigos_gravar(text[]) IS
  'Substitui o lote de codigos de recuperacao pelos hashes SHA-256 informados (F725).';
COMMENT ON FUNCTION public.mfa_backup_codigo_consumir(text) IS
  'Consome um codigo de recuperacao de uso unico e remove o fator TOTP perdido quando aceita (F725).';