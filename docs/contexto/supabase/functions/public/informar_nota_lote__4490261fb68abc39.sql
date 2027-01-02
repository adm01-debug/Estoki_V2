CREATE OR REPLACE FUNCTION public.informar_nota_lote(p_lote_id uuid, p_nota text, p_mesma_mercadoria boolean DEFAULT NULL::boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user   uuid := auth.uid();
  v_tenant uuid := public.effective_tenant_id();
  v_nota   text := nullif(btrim(coalesce(p_nota, '')), '');
  v_lote   public.lotes%rowtype;
  v_repetida jsonb;
begin
  -- SECURITY DEFINER nao passa por RLS: papel, unidade e filial sao conferidos aqui.
  if v_user is null or v_tenant is null
     or not (public.has_role(v_user, 'admin') or public.has_role(v_user, 'supervisor')) then
    raise exception 'Só supervisor ou administrador informa a nota' using errcode = '42501';
  end if;
  if public.numero_da_nota(v_nota) is null then
    raise exception 'Informe o número da nota' using errcode = '22023';
  end if;
  if length(regexp_replace(v_nota, '[^0-9]', '', 'g')) = 44 then
    v_nota := public.numero_da_nota(v_nota);
  end if;

  perform public.travar_nota(v_tenant, v_nota);
  select * into v_lote from public.lotes where id = p_lote_id for update;
  if not found or v_lote.tenant_id is distinct from v_tenant then
    raise exception 'Lote não encontrado' using errcode = 'P0002';
  end if;
  if v_lote.warehouse_id is not null
     and v_lote.warehouse_id is distinct from public.user_warehouse_id()
     and not public.has_role(v_user, 'admin') then
    raise exception 'Este lote é de outra filial' using errcode = '42501';
  end if;
  if v_lote.recebido_em is null or nullif(btrim(coalesce(v_lote.nf_entrada, '')), '') is not null then
    raise exception 'O lote % não está esperando a nota', v_lote.numero_lote using errcode = '23514';
  end if;

  v_repetida := public.comparar_nota(v_lote, v_nota, v_lote.quantidade_inicial, true, p_mesma_mercadoria);
  if v_repetida ->> 'resposta' = 'ja_entrou' then
    -- O que faltava desta compra ja esta no lote do resto.
    perform public.fechar_compra_pela_nota(v_lote, (v_repetida ->> 'lote_id')::uuid, public.numero_da_nota(v_nota),
                                           false, v_user);
    return;
  end if;
  update public.lotes set nf_entrada = v_nota where id = v_lote.id;
  insert into public.audit_log (user_id, action, entity_type, entity_id, entity_label, old_values, new_values, tenant_id)
  values (v_user, 'update', 'lote', v_lote.id::text, v_lote.numero_lote,
          jsonb_build_object('nf_entrada', null),
          jsonb_strip_nulls(jsonb_build_object('nf_entrada', v_nota, 'nota_repetida', v_repetida)), v_tenant);
end;
$function$
