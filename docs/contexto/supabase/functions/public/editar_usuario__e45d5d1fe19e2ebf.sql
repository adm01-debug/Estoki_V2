CREATE OR REPLACE FUNCTION public.editar_usuario(_user_id uuid, _nome text, _email text DEFAULT NULL::text, _warehouse_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_ator UUID := auth.uid();
  v_nome TEXT := NULLIF(btrim(COALESCE(_nome, '')), '');
  v_email TEXT := NULLIF(btrim(COALESCE(_email, '')), '');
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  IF NOT public.has_role(v_ator, 'admin') THEN
    RAISE EXCEPTION 'apenas admin pode editar colaboradores' USING ERRCODE = '42501';
  END IF;

  IF v_nome IS NULL THEN
    RAISE EXCEPTION 'nome obrigatorio' USING ERRCODE = '22023';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = _user_id) THEN
    RAISE EXCEPTION 'usuario inexistente' USING ERRCODE = '23503';
  END IF;

  UPDATE public.profiles
     SET nome = v_nome,
         email = COALESCE(v_email, email),
         warehouse_id = _warehouse_id,
         updated_at = now()
   WHERE id = _user_id;

  RETURN jsonb_build_object('user_id', _user_id, 'nome', v_nome, 'email', v_email);
END;
$function$
