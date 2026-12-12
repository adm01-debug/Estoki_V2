CREATE OR REPLACE FUNCTION public.inspecionar_recebimento(p_lote_id uuid, p_observacao text, p_aprovar boolean DEFAULT true)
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
    IF NOT (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')) THEN
        RAISE EXCEPTION 'Permissao negada: apenas admin ou supervisor inspeciona recebimento';
    END IF;

    UPDATE public.lotes
    SET status = CASE WHEN coalesce(p_aprovar, TRUE) THEN 'conferido' ELSE 'divergencia' END,
        observacoes_conferencia = trim(coalesce(p_observacao, '')),
        conferido_por = auth.uid(),
        data_conferencia = now(),
        updated_at = now()
    WHERE id = p_lote_id
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'Lote nao encontrado';
    END IF;

    RETURN v_id;
END;
$function$
