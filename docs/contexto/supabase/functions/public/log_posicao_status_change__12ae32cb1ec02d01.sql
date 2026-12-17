CREATE OR REPLACE FUNCTION public.log_posicao_status_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF (OLD.status IS DISTINCT FROM NEW.status) THEN
    INSERT INTO public.posicao_status_log (posicao_id, status_anterior, status_novo, operador_id, tenant_id)
    VALUES (NEW.id, OLD.status, NEW.status, auth.uid(), NEW.tenant_id);
  END IF;
  RETURN NEW;
END;
$function$
