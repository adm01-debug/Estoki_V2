CREATE OR REPLACE FUNCTION public.pular_item_picking(p_tarefa_id uuid, p_motivo text)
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

    IF NOT public.pode_movimentar_estoque(auth.uid(), public.effective_tenant_id()) THEN
        RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
            USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF p_motivo IS NULL OR length(trim(p_motivo)) < 3 THEN
        RAISE EXCEPTION 'Motivo obrigatorio (minimo 3 caracteres)';
    END IF;

    UPDATE public.tarefas
    SET status = 'bloqueada',
        observacoes = coalesce(observacoes || E'\n', '') || 'Pulado: ' || trim(p_motivo),
        updated_at = now()
    WHERE id = p_tarefa_id
      AND tenant_id = public.effective_tenant_id()
      AND status IN ('pendente', 'atribuida', 'em_andamento')
      AND (operador_id = auth.uid() OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor'))
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa nao encontrada ou nao pode ser pulada por este operador';
    END IF;

    RETURN v_id;
END;
$function$
