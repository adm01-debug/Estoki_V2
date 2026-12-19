CREATE OR REPLACE FUNCTION public.effective_tenant_id()
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- has_role nao serve aqui: ela mesma chama effective_tenant_id (recursao infinita
  -- quando o papel tem tenant_id preenchido). A fonte direta e 	enant_members.papel.
  SELECT COALESCE(
    public.current_tenant_id(),
    CASE
      WHEN EXISTS (
        SELECT 1 FROM public.tenant_members tm
        WHERE tm.user_id = auth.uid() AND tm.papel IN ('owner', 'admin')
      ) THEN public.default_tenant_id()
      ELSE NULL
    END
  )
$function$
