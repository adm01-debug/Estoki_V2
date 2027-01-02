CREATE OR REPLACE FUNCTION public.publicar_ocorrencia_aberta(p_lote_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_lote    record;
  v_motivo  text;
  v_faltam  text[] := '{}';
  v_pedido     numeric;
  v_recebido   numeric;
  v_divergente numeric;
  v_ids     jsonb;
  v_dados   jsonb;
  v_chave   text := 'ocorrencia:lote:' || p_lote_id::text;
  v_id      uuid;
  v_avisos  integer;
  v_ultima  numeric;
begin
  select l.supply_pedido_compra_id, l.champions_pedido_id, l.champions_item_id,
         l.singu_fornecedor_id, l.numero_lote, l.fornecedor, l.quantidade_pedida,
         l.quantidade_inicial, l.quantidade_atual, l.quantidade_conferida,
         l.nf_entrada, l.tenant_id, l.created_at
    into v_lote
    from public.lotes l
   where l.id = p_lote_id;

  if not found then
    return null;
  end if;

  if nullif(btrim(v_lote.supply_pedido_compra_id), '') is null then v_faltam := v_faltam || 'supply_pedido_compra_id'::text; end if;
  if nullif(btrim(v_lote.champions_item_id), '') is null then v_faltam := v_faltam || 'champions_item_id'::text; end if;
  if array_length(v_faltam, 1) is not null then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('ocorrencia.aberta', v_chave, 'estoki', 'sem_ids:' || array_to_string(v_faltam, ','));
    return null;
  end if;

  -- pedido = o que a OC pediu; recebido = o que o conferente contou. O saldo (quantidade_atual) so
  -- entra depois, quando a contagem vai para a posicao: usa-lo aqui acusaria falta do lote inteiro.
  v_pedido   := coalesce(v_lote.quantidade_pedida, v_lote.quantidade_inicial);
  v_recebido := coalesce(v_lote.quantidade_conferida, v_lote.quantidade_atual, 0);
  v_divergente := coalesce(v_pedido, 0) - v_recebido;

  -- Ja avisada antes? A ocorrencia e a mesma (dados.ocorrencia_id); vale a ultima quantidade.
  select count(*), (array_agg((o.dados ->> 'quantidade_divergente')::numeric
                                order by o.ocorrido_em desc, length(o.chave_unica) desc, o.chave_unica desc))[1]
    into v_avisos, v_ultima
    from public.outbox o
   where o.tipo = 'ocorrencia.aberta' and o.dados ->> 'estoki_lote_id' = p_lote_id::text;
  if v_avisos > 0 then
    v_divergente := greatest(v_divergente, 0);
    if v_divergente = v_ultima then
      return null;
    end if;
    -- Compras ja resolveu: o zero reabriria a ocorrencia do outro lado.
    if v_divergente = 0 and public.ocorrencia_ja_resolvida(p_lote_id::text) then
      return null;
    end if;
    v_chave := v_chave || ':v' || (v_avisos + 1)::text;
  end if;

  -- Divergencia para mais (recebeu o que pediu ou mais) nao retem dinheiro nenhum.
  if v_divergente <= 0 and v_avisos = 0 then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('ocorrencia.aberta', v_chave, 'estoki',
            'sem_divergencia:' || coalesce(v_pedido, 0)::text || '/' || v_recebido::text);
    return null;
  end if;

  v_motivo := 'Divergencia no recebimento do lote ' || coalesce(nullif(btrim(v_lote.numero_lote), ''), p_lote_id::text)
    || coalesce(' (' || nullif(btrim(v_lote.fornecedor), '') || ')', '')
    || ': pedido ' || coalesce(v_pedido, 0)::text
    || ' un, recebido ' || v_recebido::text || ' un.'
    || case when v_avisos > 0 then ' Corrige o aviso anterior, de ' || v_ultima::text || ' un.' else '' end;

  begin
    v_ids := jsonb_strip_nulls(jsonb_build_object(
      'supply_pedido_compra_id', v_lote.supply_pedido_compra_id,
      'champions_item_id', v_lote.champions_item_id,
      'champions_pedido_id', nullif(btrim(v_lote.champions_pedido_id), ''),
      'singu_fornecedor_id', nullif(btrim(v_lote.singu_fornecedor_id), '')
    ));
    -- ids internos do Estoki vao para `dados` (que aceita extra no contrato).
    v_dados := jsonb_strip_nulls(jsonb_build_object(
      'ocorrencia_id', p_lote_id,
      'quantidade_divergente', v_divergente,
      'quantidade_em_falta', v_divergente,
      'zerada_por', case when v_divergente = 0 then
        case when exists (select 1 from public.rastreamento_historico h
                           where h.lote_id = p_lote_id and h.detalhes ? 'reconferencia')
             then 'recontagem' else 'chegada' end end,
      'motivo', left(v_motivo, 500),
      'aberta_em', coalesce(v_lote.created_at, now()),
      'estoki_lote_id', p_lote_id,
      'estoki_tenant_id', v_lote.tenant_id,
      'numero_lote', nullif(btrim(v_lote.numero_lote), ''),
      'nf_entrada', nullif(btrim(v_lote.nf_entrada), '')
    ));
    v_id := public.estoki_evento_publicar('ocorrencia.aberta', 'estoki', v_dados, v_ids, v_chave, 1);
  exception when others then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('ocorrencia.aberta', v_chave, 'estoki', left('erro:' || sqlstate || ':' || sqlerrm, 500));
    return null;
  end;
  return v_id;                                         -- null = sem destino ativo (o kit registra)
end
$function$
