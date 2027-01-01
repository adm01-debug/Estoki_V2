-- Volta da 20270120000000_E119_papel_onda_auditoria_e_desafio.
--
-- Restaura o texto que estava em producao em 31/12/2026, byte a byte.
-- Serve para o caso de a exigencia de papel travar uma rotina legitima que ainda
-- nao foi mapeada.
-- ATENCAO: voltar reabre o buraco — onda de outra empresa volta a ser
-- recalculavel por qualquer pessoa logada e a trilha de auditoria volta a aceitar
-- linha forjada.

CREATE OR REPLACE FUNCTION public.sincronizar_onda_separacao(p_onda_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_total INTEGER := 0;
    v_concluidas INTEGER := 0;
    v_status public.status_onda;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;

    SELECT status INTO v_status
    FROM public.ondas_separacao
    WHERE id = p_onda_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Onda nao encontrada';
    END IF;

    IF v_status = 'cancelada' THEN
        RETURN v_status::TEXT;
    END IF;

    SELECT count(*)::INTEGER,
           count(*) FILTER (WHERE status IN ('concluida', 'cancelada'))::INTEGER
    INTO v_total, v_concluidas
    FROM public.tarefas
    WHERE onda_id = p_onda_id;

    IF v_total = 0 THEN
        UPDATE public.ondas_separacao
        SET tarefas_concluidas = 0,
            updated_at = now()
        WHERE id = p_onda_id;
        RETURN v_status::TEXT;
    END IF;

    IF v_concluidas >= v_total THEN
        v_status := 'concluida';
        UPDATE public.ondas_separacao
        SET status = 'concluida',
            data_conclusao = coalesce(data_conclusao, now()),
            total_tarefas = v_total,
            tarefas_concluidas = v_concluidas,
            updated_at = now()
        WHERE id = p_onda_id;
    ELSE
        v_status := 'em_andamento';
        UPDATE public.ondas_separacao
        SET status = 'em_andamento',
            data_inicio = coalesce(data_inicio, now()),
            total_tarefas = v_total,
            tarefas_concluidas = v_concluidas,
            updated_at = now()
        WHERE id = p_onda_id;
    END IF;

    RETURN v_status::TEXT;
END;
$function$;
CREATE OR REPLACE FUNCTION public.log_audit_event(
  p_action text,
  p_entity_type text,
  p_entity_id text DEFAULT NULL::text,
  p_entity_label text DEFAULT NULL::text,
  p_old_values jsonb DEFAULT NULL::jsonb,
  p_new_values jsonb DEFAULT NULL::jsonb,
  p_metadata jsonb DEFAULT NULL::jsonb
)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID;
  v_email TEXT;
  v_nome TEXT;
  v_log_id UUID;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório';
  END IF;

  SELECT u.email, pr.nome
    INTO v_email, v_nome
    FROM auth.users u
    LEFT JOIN public.profiles pr ON pr.id = u.id
   WHERE u.id = v_user_id;

  INSERT INTO public.audit_log (
    user_id,
    user_email,
    user_nome,
    action,
    entity_type,
    entity_id,
    entity_label,
    old_values,
    new_values,
    metadata
  ) VALUES (
    v_user_id,
    v_email,
    v_nome,
    p_action,
    p_entity_type,
    p_entity_id,
    p_entity_label,
    p_old_values,
    p_new_values,
    p_metadata
  ) RETURNING id INTO v_log_id;

  RETURN v_log_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.collect_challenge_reward(p_desafio_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_user_id UUID;
    v_xp_recompensa INTEGER;
    v_concluido BOOLEAN;
    v_xp_coletado BOOLEAN;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Usuário autenticado obrigatório';
    END IF;

    SELECT d.xp_recompensa, du.concluido, du.xp_coletado
    INTO v_xp_recompensa, v_concluido, v_xp_coletado
    FROM public.desafios_diarios d
    JOIN public.desafios_usuarios du ON du.desafio_id = d.id
    WHERE d.id = p_desafio_id AND du.user_id = v_user_id
    FOR UPDATE OF du;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Desafio não encontrado ou não vinculado ao usuário.');
    END IF;

    IF NOT v_concluido THEN
        RETURN jsonb_build_object('success', false, 'error', 'Desafio ainda não concluído.');
    END IF;

    IF v_xp_coletado THEN
        RETURN jsonb_build_object('success', false, 'error', 'Recompensa já coletada.');
    END IF;

    UPDATE public.desafios_usuarios
    SET xp_coletado = true, data_conclusao = now(), updated_at = now()
    WHERE desafio_id = p_desafio_id AND user_id = v_user_id;

    INSERT INTO public.gamificacao_usuarios (user_id, xp_total, nivel)
    VALUES (v_user_id, v_xp_recompensa, 1)
    ON CONFLICT (user_id)
    DO UPDATE SET
        xp_total = public.gamificacao_usuarios.xp_total + v_xp_recompensa,
        nivel = floor((public.gamificacao_usuarios.xp_total + v_xp_recompensa) / 1000) + 1,
        updated_at = now();

    RETURN jsonb_build_object('success', true, 'xp_ganho', v_xp_recompensa);
END;
$function$;