CREATE OR REPLACE FUNCTION public.registrar_checkin_diario(p_user_id uuid)
 RETURNS streaks_usuarios
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_streak public.streaks_usuarios;
  v_hoje date := CURRENT_DATE;
  v_ontem date := CURRENT_DATE - 1;
  v_novo_streak integer;
  v_xp_bonus integer;
  v_auth_user uuid := auth.uid();
BEGIN
  IF v_auth_user IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório';
  END IF;

  IF v_auth_user <> p_user_id THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

  INSERT INTO public.streaks_usuarios (user_id, ultimo_checkin, streak_atual)
  VALUES (p_user_id, v_hoje, 1)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT * INTO v_streak FROM public.streaks_usuarios WHERE user_id = p_user_id FOR UPDATE;

  IF v_streak.ultimo_checkin = v_hoje THEN
    RETURN v_streak;
  END IF;

  IF v_streak.ultimo_checkin = v_ontem THEN
    v_novo_streak := v_streak.streak_atual + 1;
  ELSE
    v_novo_streak := 1;
  END IF;

  v_xp_bonus := CASE
    WHEN v_novo_streak >= 30 THEN 100
    WHEN v_novo_streak >= 14 THEN 50
    WHEN v_novo_streak >= 7 THEN 25
    WHEN v_novo_streak >= 3 THEN 10
    ELSE 5
  END;

  UPDATE public.streaks_usuarios
  SET streak_atual = v_novo_streak,
      streak_recorde = GREATEST(streak_recorde, v_novo_streak),
      ultimo_checkin = v_hoje,
      updated_at = now()
  WHERE user_id = p_user_id
  RETURNING * INTO v_streak;

  INSERT INTO public.streaks_historico (user_id, data, xp_ganho)
  VALUES (p_user_id, v_hoje, v_xp_bonus)
  ON CONFLICT (user_id, data) DO NOTHING;

  PERFORM public.adicionar_xp(p_user_id, v_xp_bonus, 'streak', 'Bônus de streak dia ' || v_novo_streak);

  RETURN v_streak;
END;
$function$
