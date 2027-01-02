CREATE OR REPLACE FUNCTION public.reabrir_nota_importada(p_lote_id uuid, p_motivo text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user   uuid := auth.uid();
  v_tenant uuid := public.effective_tenant_id();
  v_motivo text := nullif(btrim(coalesce(p_motivo, '')), '');
  v_lote   public.lotes%rowtype;
begin
  if v_user is null or v_tenant is null or not public.has_role(v_user, 'admin') then
    raise exception 'Só administrador reabre a nota importada' using errcode = '42501';
  end if;
  if v_motivo is null or length(v_motivo) < 5 then
    raise exception 'Escreva o motivo' using errcode = '22023';
  end if;
  select * into v_lote from public.lotes where id = p_lote_id for update;
  if not found or v_lote.tenant_id is distinct from v_tenant then
    raise exception 'Lote não encontrado' using errcode = 'P0002';
  end if;
  if coalesce(v_lote.nota_abatida, 0) = 0 then
    raise exception 'Nenhuma peça do lote % foi recebida pela compra', v_lote.numero_lote using errcode = '23514';
  end if;
  if v_lote.quantidade_conferida is not null or v_lote.status not in ('recebido', 'cancelado') then
    raise exception 'O lote % já está em conferência', v_lote.numero_lote using errcode = '23514';
  end if;

  update public.lotes
     set status = 'recebido',
         quantidade_inicial = v_lote.quantidade_inicial + v_lote.nota_abatida,
         quantidade_pedida  = v_lote.quantidade_inicial + v_lote.nota_abatida,
         nota_abatida = 0,
         observacoes_conferencia = concat_ws(' | ', nullif(observacoes_conferencia, ''), 'Reaberto: ' || left(v_motivo, 300))
   where id = v_lote.id;
  insert into public.audit_log (user_id, action, entity_type, entity_id, entity_label, old_values, new_values, tenant_id)
  values (v_user, 'reopen', 'lote', v_lote.id::text, v_lote.numero_lote,
          jsonb_build_object('status', v_lote.status, 'quantidade_inicial', v_lote.quantidade_inicial, 'nota_abatida', v_lote.nota_abatida),
          jsonb_build_object('status', 'recebido', 'quantidade_inicial', v_lote.quantidade_inicial + v_lote.nota_abatida,
                             'motivo', left(v_motivo, 500)), v_tenant);
end;
$function$
