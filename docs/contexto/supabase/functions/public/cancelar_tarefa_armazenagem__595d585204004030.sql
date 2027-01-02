CREATE OR REPLACE FUNCTION public.cancelar_tarefa_armazenagem(p_tarefa_id uuid, p_motivo text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user   uuid := auth.uid();
  v_tenant uuid := public.effective_tenant_id();
  v_motivo text := nullif(btrim(coalesce(p_motivo, '')), '');
  v_tarefa public.tarefas%rowtype;
begin
  -- SECURITY DEFINER nao passa por RLS: papel, unidade e filial sao conferidos aqui.
  if v_user is null or v_tenant is null
     or not (public.has_role(v_user, 'admin') or public.has_role(v_user, 'supervisor')) then
    raise exception 'Só supervisor ou administrador cancela tarefa de armazenagem' using errcode = '42501';
  end if;
  if v_motivo is null or length(v_motivo) < 5 then
    raise exception 'Escreva o motivo do cancelamento' using errcode = '22023';
  end if;

  select * into v_tarefa from public.tarefas
   where id = p_tarefa_id and tipo = 'armazenagem' and tenant_id = v_tenant
     for update;
  if not found then
    raise exception 'Tarefa de armazenagem não encontrada' using errcode = 'P0002';
  end if;
  if v_tarefa.warehouse_id is not null
     and v_tarefa.warehouse_id is distinct from public.user_warehouse_id()
     and not public.has_role(v_user, 'admin') then
    raise exception 'Esta tarefa é de outra filial' using errcode = '42501';
  end if;
  if v_tarefa.status in ('concluida', 'cancelada') then
    raise exception 'Esta tarefa já foi finalizada' using errcode = '23514';
  end if;

  update public.tarefas
     set status = 'cancelada',
         cancelado_em = now(),
         cancelado_por = v_user,
         motivo_cancelamento = left(v_motivo, 500),
         updated_at = now()
   where id = v_tarefa.id;

  insert into public.audit_log (user_id, action, entity_type, entity_id, old_values, new_values, tenant_id)
  values (v_user, 'cancel', 'tarefa', v_tarefa.id::text,
          jsonb_build_object('status', v_tarefa.status),
          jsonb_build_object('status', 'cancelada', 'motivo', left(v_motivo, 500)), v_tenant);
end;
$function$
