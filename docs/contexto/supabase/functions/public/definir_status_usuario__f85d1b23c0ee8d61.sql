CREATE OR REPLACE FUNCTION public.definir_status_usuario(_user_id uuid, _ativo boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_ator UUID := auth.uid();
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  IF NOT public.has_role(v_ator, 'admin') THEN
    RAISE EXCEPTION 'apenas admin pode alterar o status de acesso' USING ERRCODE = '42501';
  END IF;

  -- Desativar a si mesmo tranca o ultimo admin para fora do sistema.
  IF _user_id = v_ator AND NOT _ativo THEN
    RAISE EXCEPTION 'admin nao pode desativar o proprio acesso' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = _user_id) THEN
    RAISE EXCEPTION 'usuario inexistente' USING ERRCODE = '23503';
  END IF;

  UPDATE public.profiles
     SET desativado_em = CASE WHEN _ativo THEN NULL ELSE now() END,
         updated_at = now()
   WHERE id = _user_id;

  RETURN jsonb_build_object('user_id', _user_id, 'ativo', _ativo);
END;
$function$
