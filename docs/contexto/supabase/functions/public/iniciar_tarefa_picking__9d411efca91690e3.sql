CREATE OR REPLACE FUNCTION public.iniciar_tarefa_picking(p_tarefa_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_tarefa_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Não autenticado';
    END IF;

    IF NOT public.pode_movimentar_estoque(auth.uid(), public.effective_tenant_id()) THEN
        RAISE EXCEPTION 'Usuário sem papel não pode movimentar estoque'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    UPDATE public.tarefas
    SET operador_id = auth.uid(),
        data_inicio = now(),
        status = 'em_andamento',
        updated_at = now()
    WHERE id = p_tarefa_id
      AND tenant_id = public.effective_tenant_id()
      AND status IN ('pendente', 'atribuida')
      AND (operador_id IS NULL OR operador_id = auth.uid())
    RETURNING id INTO v_tarefa_id;

    IF v_tarefa_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa não pode ser iniciada (status ou operador não permitido)';
    END IF;

    RETURN v_tarefa_id;
END;
$function$
