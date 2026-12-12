CREATE OR REPLACE FUNCTION public.resetar_operacoes_wms()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_tenant uuid;
  v_total integer := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Nao autenticado';
  END IF;

  IF NOT public.has_role(v_uid, 'admin') THEN
    RAISE EXCEPTION 'Apenas administradores podem resetar as operacoes';
  END IF;

  SELECT tenant_id INTO v_tenant FROM public.profiles WHERE id = v_uid;
  IF v_tenant IS NULL THEN
    RAISE EXCEPTION 'Usuario sem tenant definido';
  END IF;

  UPDATE public.tarefas
     SET status = 'cancelada',
         updated_at = now()
   WHERE tenant_id = v_tenant
     AND status IN ('pendente', 'atribuida', 'em_andamento', 'bloqueada', 'atrasada');
  GET DIAGNOSTICS v_total = ROW_COUNT;

  UPDATE public.ondas_separacao
     SET status = 'cancelada',
         updated_at = now()
   WHERE tenant_id = v_tenant
     AND status IN ('pendente', 'em_andamento');

  RETURN v_total;
END;
$function$
