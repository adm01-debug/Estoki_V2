CREATE OR REPLACE FUNCTION public.registrar_ocorrencia_resolvida(p_ids jsonb, p_dados jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_txt      text := nullif(btrim(p_dados ->> 'ocorrencia_id'), '');
  v_id       uuid;
  v_desfecho text := p_dados ->> 'desfecho';
  v_frase    text;
  v_registro public.ocorrencias_perda%rowtype;
  v_lote     public.lotes%rowtype;
  v_triagem  public.eventos_triagem%rowtype;
  v_nova     uuid;
  v_pedido   text;
  v_aceita   boolean := false;
begin
  if v_txt is null or v_txt !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then
    raise exception 'ocorrencia.resolvida com ocorrencia_id inválido: %', coalesce(v_txt, '(vazio)');
  end if;
  v_id := v_txt::uuid;
  v_frase := case v_desfecho
    when 'reposicao'         then 'o fornecedor vai repor'
    when 'abatimento'        then 'a empresa fica com a peça, com desconto do fornecedor'
    when 'conserto_cobrado'  then 'a empresa conserta e cobra do fornecedor'
    when 'devolucao'         then 'a peça volta ao fornecedor'
    when 'aceito_sem_ajuste' then 'aceita como veio, sem desconto'
  end;
  if v_frase is null then
    raise exception 'ocorrencia.resolvida % com desfecho desconhecido: %', v_id, coalesce(v_desfecho, '(vazio)');
  end if;

  select * into v_registro from public.ocorrencias_perda o where o.id = v_id for update;
  if v_registro.id is null then
    select * into v_triagem from public.eventos_triagem t where t.id = v_id and t.triagem_origem_id is null for update;
  end if;
  select * into v_lote from public.lotes l
   where l.id = coalesce(v_registro.lote_id, v_triagem.lote_id, case when v_registro.id is null and v_triagem.id is null then v_id end);
  if v_registro.id is null and v_triagem.id is null and v_lote.id is null then
    raise exception 'ocorrencia.resolvida: a ocorrência % não existe no Estoki', v_id;
  end if;
  if v_lote.supply_pedido_compra_id is distinct from nullif(btrim(p_ids ->> 'supply_pedido_compra_id'), '')
     and v_lote.supply_pedido_compra_id is not null then
    raise exception 'ocorrencia.resolvida: a ocorrência % é de outra compra', v_id;
  end if;

  if exists (select 1 from public.rastreamento_historico h
              where h.lote_id is not distinct from v_lote.id and h.detalhes ->> 'ocorrencia_id' = v_txt
                and h.detalhes ->> 'desfecho' = v_desfecho
                and h.detalhes ->> 'resolvida_em' is not distinct from p_dados ->> 'resolvida_em') then
    return jsonb_build_object('ocorrencia_id', v_id, 'resultado', 'repetida');
  end if;

  -- Compras aceitou as pecas reprovadas? A resolucao repetida, sem reabertura no meio, e so o acerto do valor quando
  -- a ordem e encerrada: nao pede outra triagem.
  if v_triagem.id is not null and v_desfecho in ('abatimento', 'aceito_sem_ajuste') then
    v_aceita := not public.ocorrencia_ja_resolvida(v_txt)
      or coalesce((select h.detalhes ->> 'desfecho' from public.rastreamento_historico h
                    where h.detalhes ->> 'ocorrencia_id' = v_txt and h.detalhes ? 'desfecho'
                    order by h.created_at desc, h.id limit 1), '') not in ('abatimento', 'aceito_sem_ajuste');
  end if;

  insert into public.rastreamento_historico
    (tipo_evento, produto_id, lote_id, quantidade, descricao, tenant_id, detalhes)
  values ('conferencia', coalesce(v_lote.produto_id, v_registro.produto_id, v_triagem.produto_id), v_lote.id, v_registro.quantidade,
          'Compras resolveu a ocorrência: ' || v_frase, coalesce(v_lote.tenant_id, v_registro.tenant_id, v_triagem.tenant_id),
          jsonb_build_object('ocorrencia_id', v_txt, 'desfecho', v_desfecho, 'resolvida_em', p_dados ->> 'resolvida_em'));

  if v_registro.id is not null then
    update public.ocorrencias_perda
       set acao_corretiva = concat_ws(' | ', nullif(acao_corretiva, ''), 'Compras: ' || v_frase),
           status = case when status = 'aberto' then 'encerrado' else status end,
           data_encerramento = case when status = 'aberto' then coalesce(data_encerramento, now()) else data_encerramento end
     where id = v_id;
  end if;

  -- A nova triagem abre sozinha, com o pedido. Quem tria decide, e pode reprovar de novo.
  if v_aceita then
    v_pedido := case v_desfecho when 'abatimento' then 'aceita_com_desconto' else 'aceita_como_veio' end;
    with recursive cadeia as (
      select t.id, t.repescagem from public.eventos_triagem t where t.id = v_id
      union all
      select f.id, f.repescagem from public.eventos_triagem f join cadeia c on f.triagem_origem_id = c.id
    )
    select t.* into v_triagem from public.eventos_triagem t
     where t.id = (select c.id from cadeia c order by c.repescagem desc limit 1) for update;
    if v_triagem.data_fim is null then
      update public.eventos_triagem set aceite_de_compras = v_pedido where id = v_triagem.id;
      v_nova := v_triagem.id;
    elsif coalesce(v_triagem.quantidade_reprovada, 0) > 0 and v_triagem.repescagem < 5 then
      insert into public.eventos_triagem
        (lote_id, produto_id, operador_id, fila, quantidade_recebida, repescagem, triagem_origem_id, tenant_id, aceite_de_compras)
      values (v_triagem.lote_id, v_triagem.produto_id, v_triagem.operador_id, v_triagem.fila, v_triagem.quantidade_reprovada,
              v_triagem.repescagem + 1, v_triagem.id, v_triagem.tenant_id, v_pedido)
      returning id into v_nova;
    end if;
    if v_nova is not null then
      insert into public.notificacoes (user_id, tipo, titulo, mensagem, referencia_tipo, referencia_id, tenant_id)
      values (v_triagem.operador_id, 'triagem', 'Nova triagem: Compras aceitou as peças',
              format('Lote %s: confira e aprove as peças que tinham sido reprovadas.', v_lote.numero_lote),
              'triagem', v_nova, v_triagem.tenant_id);
    end if;
  end if;
  return jsonb_strip_nulls(jsonb_build_object('ocorrencia_id', v_id, 'resultado', 'registrada', 'nova_triagem_id', v_nova));
end;
$function$
