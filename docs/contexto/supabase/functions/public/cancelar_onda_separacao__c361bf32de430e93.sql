CREATE OR REPLACE FUNCTION public.cancelar_onda_separacao(p_onda_id uuid, p_motivo text DEFAULT NULL::text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_onda RECORD;
    v_tarefas INTEGER := 0;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    IF NOT (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')) THEN
        RAISE EXCEPTION 'Permissao negada: apenas admin ou supervisor cancela onda';
    END IF;

    SELECT id, status INTO v_onda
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
    SET status = 'cancelada',
        observacoes = CASE
            WHEN p_motivo IS NULL OR length(trim(p_motivo)) = 0 THEN observacoes
            ELSE coalesce(observacoes || E'\n', '') || 'Onda cancelada: ' || trim(p_motivo)
        END,
        updated_at = now()
    WHERE onda_id = p_onda_id
      AND status IN ('pendente', 'atribuida', 'em_andamento', 'bloqueada');
    GET DIAGNOSTICS v_tarefas = ROW_COUNT;

    UPDATE public.ondas_separacao
    SET status = 'cancelada',
        updated_at = now(),
        version = coalesce(version, 0) + 1
    WHERE id = p_onda_id;

    RETURN v_tarefas;
END;
$function$
