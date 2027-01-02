CREATE OR REPLACE FUNCTION public.reorder_gravar_historico()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if tg_op = 'INSERT' and new.status is not distinct from 'pending' then
    return null;
  end if;
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then
    return null;
  end if;
  insert into public.historico_reposicao (
    suggestion_id, product_id, tenant_id, status_anterior, status_novo,
    quantidade_sugerida, quantidade_ajustada, usuario_id
  ) values (
    new.id, new.product_id, new.tenant_id, case when tg_op = 'UPDATE' then old.status end, new.status,
    new.suggested_quantity, new.quantidade_ajustada, coalesce(auth.uid(), new.decidido_por)
  );
  return null;
end;
$function$
