CREATE OR REPLACE FUNCTION public.tg_user_roles_exige_admin()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_tenant UUID := OLD.tenant_id;
  v_restam INTEGER;
BEGIN
  IF OLD.role <> 'admin' THEN
    RETURN NULL;
  END IF;

  SELECT count(*) INTO v_restam
  FROM public.user_roles
  WHERE role = 'admin'
    AND (tenant_id IS NULL OR tenant_id = v_tenant);

  IF v_restam = 0 THEN
    RAISE EXCEPTION
      'Operacao recusada: este e o ultimo administrador do tenant. Promova outro usuario a admin antes de remover ou rebaixar este.'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NULL;
END;
$function$
