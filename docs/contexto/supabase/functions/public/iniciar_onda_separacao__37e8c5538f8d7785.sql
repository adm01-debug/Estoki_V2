CREATE OR REPLACE FUNCTION public.iniciar_onda_separacao(p_onda_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_onda RECORD;
    v_total INTEGER := 0;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    IF NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')) THEN
        RAISE EXCEPTION 'Permissao negada: apenas admin ou supervisor inicia onda';
    END IF;

    SELECT id, status, zona_alvo, rota, prioridade INTO v_onda
    FROM public.ondas_separacao
    WHERE id = p_onda_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Onda nao encontrada';
    END IF;
    IF v_onda.status IN ('concluida', 'cancelada') THEN
        RAISE EXCEPTION 'Onda ja esta %', v_onda.status;
    END IF;

    UPDATE public.tarefas
    SET onda_id = p_onda_id,
        -- rota so e sobrescrita quando a onda define uma; prioridade idem.
        rota = coalesce(nullif(trim(v_onda.rota), ''), rota),
        prioridade = coalesce(v_onda.prioridade, prioridade),
        updated_at = now()
    WHERE onda_id IS NULL
      AND tipo = 'separacao'
      AND status = 'pendente'
      AND (nullif(trim(v_onda.zona_alvo), '') IS NULL
           OR zona = trim(v_onda.zona_alvo))
      AND (nullif(trim(v_onda.rota), '') IS NULL
           OR rota IS NULL
           OR rota = trim(v_onda.rota));

    SELECT count(*)::INTEGER INTO v_total
    FROM public.tarefas
    WHERE onda_id = p_onda_id;

    UPDATE public.ondas_separacao
    SET status = 'em_andamento',
        data_inicio = coalesce(data_inicio, now()),
        total_tarefas = v_total,
        updated_at = now()
    WHERE id = p_onda_id;

    RETURN v_total;
END;
$function$
