CREATE OR REPLACE FUNCTION public.publicar_ocorrencia_da_triagem(p_triagem_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_t       public.eventos_triagem%rowtype;
  v_lote    public.lotes%rowtype;
  v_raiz    uuid;
  v_avisos  integer;
  v_ultima  numeric;
  v_qtd     integer;
  v_motivos text;
  v_chave   text;
  v_id      uuid;
begin
  select * into v_t from public.eventos_triagem where id = p_triagem_id;
  select * into v_lote from public.lotes l where l.id = v_t.lote_id;
  -- Lote sem compra ligada: nao ha fornecedor esperando, nem o que avisar.
  if v_t.data_fim is null or nullif(btrim(v_lote.supply_pedido_compra_id), '') is null then
    return null;
  end if;
  with recursive cadeia as (
    select t.id, t.triagem_origem_id from public.eventos_triagem t where t.id = p_triagem_id
    union all
    select o.id, o.triagem_origem_id from public.eventos_triagem o join cadeia c on o.id = c.triagem_origem_id
  )
  select c.id into v_raiz from cadeia c where c.triagem_origem_id is null;

  v_qtd := coalesce(v_t.quantidade_reprovada, 0);
  select count(*), (array_agg((o.dados ->> 'quantidade_divergente')::numeric
                              order by o.ocorrido_em desc, length(o.chave_unica) desc, o.chave_unica desc))[1]
    into v_avisos, v_ultima
    from public.outbox o
   where o.tipo = 'ocorrencia.aberta' and o.dados ->> 'ocorrencia_id' = v_raiz::text;

  if public.ocorrencia_ja_resolvida(v_raiz::text) then
    if v_qtd = 0 then
      return null;                                     -- resolvida e aprovada: nada a dizer
    end if;
  elsif v_qtd = coalesce(v_ultima, 0) then
    return null;                                       -- nada reprovado, ou a mesma quantidade ja avisada
  end if;

  v_chave := 'ocorrencia:triagem:' || v_raiz::text
             || case when v_avisos > 0 then ':v' || (v_avisos + 1)::text else '' end;
  if nullif(btrim(v_lote.champions_item_id), '') is null then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('ocorrencia.aberta', v_chave, 'estoki', 'sem_ids:champions_item_id');
    return null;
  end if;
  select string_agg(format('%s %s', r.motivo, r.quantidade), ', ' order by r.grupo) into v_motivos
    from public.triagem_reprovacoes r where r.triagem_id = p_triagem_id;
  begin
    v_id := public.estoki_evento_publicar('ocorrencia.aberta', 'estoki',
      jsonb_strip_nulls(jsonb_build_object(
        'ocorrencia_id', v_raiz,
        'quantidade_divergente', v_qtd,
        'quantidade_recusada', v_qtd,
        'zerada_por', case when v_qtd = 0 then 'reposicao_aprovada' end,
        'motivo', case
          when v_qtd = 0 then format('As peças reprovadas do lote %s foram aprovadas em nova triagem', v_lote.numero_lote)
          else left(format('Triagem reprovou %s de %s un do lote %s', v_qtd,
                           coalesce(v_t.quantidade_recebida, v_qtd + coalesce(v_t.quantidade_aprovada, 0)),
                           v_lote.numero_lote) || coalesce(': ' || v_motivos, ''), 500) end,
        'aberta_em', v_t.data_fim,
        'estoki_triagem_id', v_t.id,
        'estoki_lote_id', v_lote.id,
        'estoki_tenant_id', v_t.tenant_id,
        'numero_lote', v_lote.numero_lote,
        'compra_numero', nullif(btrim(v_lote.pedido_compra), ''),
        'repescagem', v_t.repescagem)),
      jsonb_strip_nulls(jsonb_build_object(
        'supply_pedido_compra_id', v_lote.supply_pedido_compra_id,
        'champions_item_id', v_lote.champions_item_id,
        'champions_pedido_id', nullif(btrim(v_lote.champions_pedido_id), ''),
        'singu_fornecedor_id', nullif(btrim(v_lote.singu_fornecedor_id), ''))),
      v_chave, 1);
  exception when others then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('ocorrencia.aberta', v_chave, 'estoki', left('erro:' || sqlstate || ':' || sqlerrm, 500));
    return null;
  end;
  return v_id;
end;
$function$
