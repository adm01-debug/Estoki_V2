CREATE OR REPLACE FUNCTION public.cancelar_tarefa_picking(p_tarefa_id uuid, p_motivo text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;

    UPDATE public.tarefas
    SET status = 'cancelada',
        observacoes = CASE
            WHEN p_motivo IS NULL OR length(trim(p_motivo)) = 0 THEN observacoes
            ELSE coalesce(observacoes || E'\n', '') || 'Cancelado: ' || trim(p_motivo)
        END,
        updated_at = now()
    WHERE id = p_tarefa_id
      AND status IN ('pendente', 'atribuida', 'em_andamento', 'bloqueada')
      AND (operador_id = auth.uid() OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor'))
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa nao encontrada ou ja finalizada';
    END IF;

    RETURN v_id;
END;
$function$
