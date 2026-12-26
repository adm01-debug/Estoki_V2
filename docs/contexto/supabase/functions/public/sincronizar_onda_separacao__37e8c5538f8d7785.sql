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
$function$
