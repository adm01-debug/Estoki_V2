CREATE OR REPLACE FUNCTION public.comparar_nota(p_lote lotes, p_nota text, p_quantidade integer, p_chefia boolean, p_mesma_mercadoria boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_numero    text := public.numero_da_nota(p_nota);
  v_ids       uuid[];
  v_abativeis uuid[];
  v_contados  uuid[];
  v_qtd       integer;
  v_lotes     text;
  v_fornecedor text;
  v_importado public.lotes%rowtype;
  v_falta     integer := p_quantidade;
  v_sai       integer;
begin
  if v_numero is null then
    return null;
  end if;
  perform public.travar_nota(p_lote.tenant_id, p_nota);

  perform 1 from public.lotes o
    where o.tenant_id = p_lote.tenant_id and o.produto_id = p_lote.produto_id and o.id <> p_lote.id
      and public.numero_da_nota(o.nf_entrada) = v_numero
      for update;
  select array_agg(o.id), array_agg(o.id) filter (where o.status = 'recebido' and o.supply_pedido_compra_id is null
                                                    and o.recebido_em is null and o.quantidade_conferida is null
                                                    and o.quantidade_atual = 0),
         array_agg(o.id) filter (where o.status in ('conferido', 'divergencia') and o.supply_pedido_compra_id is null
                                   and o.quantidade_conferida is not null)
    into v_ids, v_abativeis, v_contados
    from public.lotes o
   where o.tenant_id = p_lote.tenant_id and o.produto_id = p_lote.produto_id and o.id <> p_lote.id
     and public.numero_da_nota(o.nf_entrada) = v_numero
     and o.status not in ('aguardando', 'em_transito', 'cancelado')
     and not (o.status = 'divergencia' and coalesce(o.quantidade_conferida, -1) = 0)
     and coalesce(o.lote_origem_id, o.id) <> coalesce(p_lote.lote_origem_id, p_lote.id)
     and (p_lote.supply_pedido_compra_id is null
          or o.supply_pedido_compra_id is distinct from p_lote.supply_pedido_compra_id);
  if v_ids is null then
    return null;
  end if;

  select sum(o.quantidade_inicial), string_agg(o.numero_lote, ', ' order by o.created_at), max(o.fornecedor)
    into v_qtd, v_lotes, v_fornecedor
    from public.lotes o
   where o.id = any (coalesce(v_abativeis, case when cardinality(v_contados) = 1 then v_contados end, v_ids));

  if p_mesma_mercadoria is null then
    raise exception 'A nota % já tem o lote %', v_numero, v_lotes
      using errcode = '23505',
            detail = jsonb_build_object('lote', v_lotes, 'fornecedor', v_fornecedor, 'nota', v_numero,
                                        'quantidade', v_qtd, 'importado', v_abativeis is not null,
                                        'ja_contado', v_abativeis is null and coalesce(cardinality(v_contados), 0) = 1)::text;
  end if;
  if not p_chefia then
    raise exception 'Só supervisor ou administrador responde se é a mesma mercadoria' using errcode = '42501';
  end if;
  if not p_mesma_mercadoria then
    return jsonb_build_object('lote', v_lotes, 'resposta', 'outra');
  end if;
  if v_abativeis is null and cardinality(v_contados) = 1 then
    return jsonb_build_object('lote', v_lotes, 'lote_id', v_contados[1], 'resposta', 'ja_entrou');
  end if;
  if v_abativeis is null then
    raise exception 'A mercadoria da nota % já entrou pelo lote %. Não registre de novo', v_numero, v_lotes
      using errcode = '23514';
  end if;
  if p_quantidade > v_qtd then
    raise exception 'A nota importada traz % peças e você informou %. Não é a mesma mercadoria, ou a quantidade está errada',
      v_qtd, p_quantidade using errcode = '23514';
  end if;

  for v_importado in
    select * from public.lotes o where o.id = any (v_abativeis) order by o.created_at, o.id
  loop
    exit when v_falta <= 0;
    v_sai := least(v_falta, v_importado.quantidade_inicial);
    update public.lotes
       set quantidade_inicial = v_importado.quantidade_inicial - v_sai,
           quantidade_pedida  = v_importado.quantidade_inicial - v_sai,
           nota_abatida       = coalesce(v_importado.nota_abatida, 0) + v_sai,
           status             = case when v_importado.quantidade_inicial = v_sai then 'cancelado' else status end,
           observacoes_conferencia = concat_ws(' | ', nullif(observacoes_conferencia, ''),
             format('%s un recebidas pela compra, no lote %s', v_sai, p_lote.numero_lote))
     where id = v_importado.id;
    v_falta := v_falta - v_sai;
  end loop;
  return jsonb_build_object('lote', v_lotes, 'resposta', 'mesma');
end;
$function$
