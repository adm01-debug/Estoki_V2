CREATE OR REPLACE FUNCTION public.publicar_recebimento_conferido(p_lote_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_oc      text;
  v_tenant  uuid;
  v_pedidos text[];
  v_fechado boolean;
  v_volumes integer;
  v_quando  timestamptz;
  v_chave   text := 'recebimento:' || p_lote_id::text || ':conferido';
  v_id      uuid;
begin
  select nullif(btrim(l.supply_pedido_compra_id), ''), l.tenant_id into v_oc, v_tenant
    from public.lotes l where l.id = p_lote_id;
  if v_oc is null then
    return null;
  end if;

  -- Dois lotes da mesma OC conferidos ao mesmo tempo: sem a trava, cada transacao
  -- veria o outro ainda aberto e nenhuma avisaria.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('recebimento.conferido:' || v_oc, 0));

  select bool_and(l.status in ('conferido', 'cancelado')) and bool_or(l.status = 'conferido'),
         array_agg(distinct nullif(btrim(l.champions_pedido_id), ''))
           filter (where nullif(btrim(l.champions_pedido_id), '') is not null),
         case when bool_and(coalesce(jsonb_typeof(l.volumes_conferencia), '') = 'array')
                     filter (where l.status = 'conferido')
              then sum(jsonb_array_length(l.volumes_conferencia)) filter (where l.status = 'conferido') end,
         max(l.data_conferencia)
    into v_fechado, v_pedidos, v_volumes, v_quando
    from public.lotes l
   where l.supply_pedido_compra_id = v_oc and l.tenant_id = v_tenant;
  if v_fechado is not true then
    return null;
  end if;

  begin
    v_id := public.estoki_evento_publicar(
      'recebimento.conferido', 'estoki',
      jsonb_strip_nulls(jsonb_build_object(
        'conferido_em', coalesce(v_quando, now()),
        'com_divergencia', false,
        'volumes_recebidos', v_volumes
      )),
      jsonb_strip_nulls(jsonb_build_object(
        'supply_pedido_compra_id', v_oc,
        'estoki_recebimento_id', p_lote_id::text,
        -- OC que junta itens de varios pedidos nao tem um pedido so para dizer.
        'champions_pedido_id', case when cardinality(v_pedidos) = 1 then v_pedidos[1] end
      )),
      v_chave, 1);
  exception when others then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('recebimento.conferido', v_chave, 'estoki', left('erro:' || sqlstate || ':' || sqlerrm, 500));
    return null;
  end;
  return v_id;                                         -- null = sem destino ativo (o kit registra)
end
$function$
