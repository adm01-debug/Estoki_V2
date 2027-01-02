CREATE OR REPLACE FUNCTION public.devolucao_exige_papel(p_tenant_id uuid, p_para_que text)
 RETURNS void
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Nao autenticado' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.user_roles ur
     where ur.user_id = v_uid
       and ur.role = any (case when p_para_que = 'registrar'
             then array['admin','supervisor','operador']::public.app_role[]
             else array['admin','supervisor']::public.app_role[] end)
       and (ur.tenant_id is null or p_tenant_id is null or ur.tenant_id = p_tenant_id)
  ) then
    raise exception 'Sem permissao para % em devolucao (registrar exige operador, supervisor ou admin; mover exige supervisor ou admin)', p_para_que
      using errcode = '42501';
  end if;
end;
$function$
