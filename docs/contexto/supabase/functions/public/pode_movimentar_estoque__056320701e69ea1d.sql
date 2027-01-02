CREATE OR REPLACE FUNCTION public.pode_movimentar_estoque(p_user_id uuid, p_tenant_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select p_user_id is not null and p_tenant_id is not null and exists (
    select 1 from public.user_roles ur
     where ur.user_id = p_user_id
       and ur.role in ('admin', 'supervisor', 'operador')
       and (ur.tenant_id is null or ur.tenant_id = p_tenant_id)
  )
$function$
