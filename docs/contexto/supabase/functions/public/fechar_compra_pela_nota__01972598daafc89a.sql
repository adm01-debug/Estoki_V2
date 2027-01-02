CREATE OR REPLACE FUNCTION public.fechar_compra_pela_nota(p_lote lotes, p_existente uuid, p_nota text, p_resto_vem boolean, p_user uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_e      public.lotes%rowtype;
  v_pedida integer;
  v_falta  integer;
  v_espera boolean;
  r        record;
begin
  select * into v_e from public.lotes where id = p_existente for update;
  -- Zero e o lote que alguem deu como "nao vem mais": pode fechar.
  if p_lote.quantidade_conferida > 0 then
    raise exception 'Os lotes % e % já foram contados, e a mercadoria é uma só. Acerte o saldo de um deles antes',
      p_lote.numero_lote, v_e.numero_lote using errcode = '23514';
  end if;
  v_pedida := coalesce(nullif(p_lote.quantidade_pedida, 0), nullif(p_lote.quantidade_inicial, 0), v_e.quantidade_conferida);
  if v_e.quantidade_conferida > v_pedida then
    raise exception 'O lote % tem % peças e esta compra pede %: a nota atende mais de uma compra. Chame o administrador',
      v_e.numero_lote, v_e.quantidade_conferida, v_pedida using errcode = '23514';
  end if;
  v_falta := v_pedida - v_e.quantidade_conferida;
  if v_falta > 0 and p_resto_vem is null then
    raise exception 'Chegaram % de %. Diga se o resto ainda vem', v_e.quantidade_conferida, v_pedida
      using errcode = '22023';
  end if;
  v_espera := v_falta > 0 and p_resto_vem;

  if nullif(btrim(p_lote.supply_pedido_compra_id), '') is not null then
    update public.lotes
       set supply_pedido_compra_id = p_lote.supply_pedido_compra_id,
           champions_pedido_id = p_lote.champions_pedido_id,
           champions_item_id   = p_lote.champions_item_id,
           singu_fornecedor_id = p_lote.singu_fornecedor_id,
           pedido_compra       = coalesce(pedido_compra, p_lote.pedido_compra),
           lote_origem_id      = coalesce(p_lote.lote_origem_id, p_lote.id),
           quantidade_pedida   = case when v_espera then v_e.quantidade_conferida else v_pedida end,
           status = case when v_falta = 0 or v_espera then 'conferido' else 'divergencia' end::public.status_recebimento
     where id = v_e.id;
  end if;

  update public.lotes
     set status = case when not v_espera then 'cancelado'
                       when status = 'em_transito' then status
                       else 'aguardando' end::public.status_recebimento,
         -- Dado antes como "nao vem mais": com zero pedido, a falta avisada deste lote passa a zero. O pedido
         -- original fica no historico.
         quantidade_pedida = case when v_espera then v_falta
                                  when p_lote.quantidade_conferida = 0 then 0
                                  else quantidade_pedida end,
         observacoes_conferencia = concat_ws(' | ', nullif(observacoes_conferencia, ''),
           format('%s un já entraram pela nota %s, no lote %s', v_e.quantidade_conferida, p_nota, v_e.numero_lote))
   where id = p_lote.id;

  insert into public.rastreamento_historico
    (tipo_evento, produto_id, lote_id, quantidade, descricao, documento_referencia, operador_id, tenant_id, detalhes)
  select 'recebimento_nf', p_lote.produto_id, x.id, v_e.quantidade_conferida,
         format('Já entrou pela nota %s: a compra do lote %s fecha pelo lote %s, sem mudar o saldo',
                p_nota, p_lote.numero_lote, v_e.numero_lote),
         p_nota, p_user, p_lote.tenant_id,
         jsonb_strip_nulls(jsonb_build_object('chegada', 'ja_entrou', 'lote_compra_id', p_lote.id, 'lote_id', v_e.id,
                                              'quantidade_pedida', v_pedida, 'resto_vem', case when v_falta > 0 then p_resto_vem end))
    from unnest(array[p_lote.id, v_e.id]) as x(id);
  insert into public.audit_log (user_id, action, entity_type, entity_id, entity_label, old_values, new_values, tenant_id)
  values (p_user, 'update', 'lote', v_e.id::text, v_e.numero_lote,
          jsonb_build_object('supply_pedido_compra_id', v_e.supply_pedido_compra_id, 'quantidade_pedida', v_e.quantidade_pedida),
          jsonb_build_object('supply_pedido_compra_id', p_lote.supply_pedido_compra_id, 'compra_fechada_pela_nota', p_nota,
                             'lote_compra', p_lote.numero_lote), p_lote.tenant_id);

  if nullif(btrim(p_lote.supply_pedido_compra_id), '') is not null then
    if v_falta > 0 and not v_espera then
      perform public.publicar_ocorrencia_aberta(v_e.id);
    end if;
    -- A falta avisada quando a compra foi dada como "nao vem mais" e corrigida para o que falta de verdade.
    if p_lote.quantidade_conferida = 0
       and exists (select 1 from public.outbox o
                    where o.tipo = 'ocorrencia.aberta' and o.dados ->> 'estoki_lote_id' = p_lote.id::text) then
      perform public.publicar_ocorrencia_aberta(p_lote.id);
    end if;
    for r in select t.id from public.eventos_triagem t
              where t.lote_id = v_e.id and t.data_fim is not null order by t.data_fim, t.id loop
      perform public.publicar_triagem_ok(r.id);
    end loop;
  end if;
  return jsonb_build_object('lote_id', p_lote.id, 'status', 'ja_entrou', 'lote_existente', v_e.numero_lote,
                            'lote_resto_id', case when v_espera then p_lote.id end,
                            'lote_resto_numero', case when v_espera then p_lote.numero_lote end, 'sem_nota', false);
end;
$function$
