CREATE OR REPLACE FUNCTION public.adicionar_xp(p_user_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_referencia_id uuid DEFAULT NULL::uuid)
 RETURNS gamificacao_usuarios
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_usuario public.gamificacao_usuarios;
  v_novo_xp integer;
  v_nivel_atual integer;
  v_xp_proximo integer;
BEGIN
  -- Get or create user gamification record
  INSERT INTO public.gamificacao_usuarios (user_id)
  VALUES (p_user_id)
  ON CONFLICT (user_id) DO NOTHING;
  
  SELECT * INTO v_usuario FROM public.gamificacao_usuarios WHERE user_id = p_user_id;
  
  v_novo_xp := v_usuario.xp_total + p_quantidade;
  v_nivel_atual := v_usuario.nivel;
  v_xp_proximo := v_usuario.xp_proximo_nivel;
  
  -- Check for level ups
  WHILE v_novo_xp >= v_xp_proximo LOOP
    v_novo_xp := v_novo_xp - v_xp_proximo;
    v_nivel_atual := v_nivel_atual + 1;
    v_xp_proximo := v_nivel_atual * 100; -- Each level requires level * 100 XP
  END LOOP;
  
  -- Update user
  UPDATE public.gamificacao_usuarios
  SET xp_total = v_novo_xp,
      nivel = v_nivel_atual,
      xp_proximo_nivel = v_xp_proximo
  WHERE user_id = p_user_id
  RETURNING * INTO v_usuario;
  
  -- Log XP transaction
  INSERT INTO public.xp_historico (user_id, quantidade, tipo, descricao, referencia_id)
  VALUES (p_user_id, p_quantidade, p_tipo, p_descricao, p_referencia_id);
  
  RETURN v_usuario;
END;
$function$
