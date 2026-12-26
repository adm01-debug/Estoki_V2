CREATE OR REPLACE FUNCTION public.definir_papel_usuario(_user_id uuid, _role app_role)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_ator UUID := auth.uid();
  v_papel_anterior public.app_role;
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  IF NOT public.has_role(v_ator, 'admin') THEN
    RAISE EXCEPTION 'apenas admin pode trocar papel' USING ERRCODE = '42501';
  END IF;

  IF _user_id = v_ator AND _role <> 'admin' THEN
    RAISE EXCEPTION 'admin nao pode remover o proprio papel de admin' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = _user_id) THEN
    RAISE EXCEPTION 'usuario inexistente' USING ERRCODE = '23503';
  END IF;

  SELECT ur.role INTO v_papel_anterior
  FROM public.user_roles ur
  WHERE ur.user_id = _user_id
  ORDER BY (ur.role = 'admin') DESC, (ur.role = 'supervisor') DESC
  LIMIT 1;

  -- Troca real: remove os papeis antigos e grava o novo. O trigger registra
  -- role_revoke e role_grant, entao a trilha fica completa.
  DELETE FROM public.user_roles WHERE user_id = _user_id;
  INSERT INTO public.user_roles (user_id, role) VALUES (_user_id, _role);

  RETURN jsonb_build_object(
    'user_id', _user_id,
    'anterior', v_papel_anterior,
    'atual', _role
  );
END;
$function$
