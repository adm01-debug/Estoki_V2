CREATE OR REPLACE FUNCTION public.registrar_chegada_lote(p_lote_id uuid, p_quantidade integer, p_volumes integer DEFAULT NULL::integer, p_nota text DEFAULT NULL::text, p_resto_vem boolean DEFAULT NULL::boolean, p_observacao text DEFAULT NULL::text, p_avaria boolean DEFAULT false, p_mesma_mercadoria boolean DEFAULT NULL::boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user    uuid := auth.uid();
  v_tenant  uuid := public.effective_tenant_id();
  v_chefia  boolean;
  v_lote    public.lotes%rowtype;
  v_pedida  integer;
  v_nota    text := nullif(btrim(coalesce(p_nota, '')), '');
  v_obs     text := nullif(btrim(coalesce(p_observacao, '')), '');
  v_falta   integer := 0;
  v_resto   uuid;
  v_base    text;
  v_numero  text;
  v_n       integer := 1;
  v_repetida jsonb;
  v_notas   text[];
  v_rep_lote text;
  v_rep_qtd integer;
  v_rep_forn text;
  v_rep_espera boolean;
  v_contadas    text;
begin
  -- SECURITY DEFINER nao passa por RLS: papel, unidade e filial sao conferidos aqui.
  v_chefia := v_user is not null and v_tenant is not null
              and (public.has_role(v_user, 'admin') or public.has_role(v_user, 'supervisor'));
  if v_user is null or v_tenant is null
     or not (v_chefia or public.has_role(v_user, 'operador')) then
    raise exception 'Seu perfil não registra chegada de material' using errcode = '42501';
  end if;
  if p_quantidade is null or p_quantidade < 0 then
    raise exception 'Informe quantas peças a nota traz' using errcode = '22023';
  end if;

  -- A nota antes do lote: duas chegadas da mesma nota ao mesmo tempo esperam uma pela outra, sem se cruzar.
  perform public.travar_nota(v_tenant, coalesce(v_nota, (select l.nf_entrada from public.lotes l
                                                          where l.id = p_lote_id and l.tenant_id = v_tenant)));
  select * into v_lote from public.lotes where id = p_lote_id for update;
  if not found or v_lote.tenant_id is distinct from v_tenant then
    raise exception 'Lote não encontrado' using errcode = 'P0002';
  end if;
  if v_lote.warehouse_id is not null
     and v_lote.warehouse_id is distinct from public.user_warehouse_id()
     and not public.has_role(v_user, 'admin') then
    raise exception 'Este lote é de outra filial' using errcode = '42501';
  end if;
  -- `divergencia` com contagem zero e o lote dado como "nao vem mais": se chegou, reabre.
  if v_lote.status not in ('aguardando', 'em_transito')
     and not (v_lote.status = 'divergencia' and v_lote.quantidade_conferida = 0 and p_quantidade > 0) then
    raise exception 'A chegada do lote % já foi registrada', v_lote.numero_lote using errcode = '23514';
  end if;

  v_pedida := coalesce(nullif(v_lote.quantidade_pedida, 0), nullif(v_lote.quantidade_inicial, 0));
  v_nota   := coalesce(v_nota, nullif(btrim(coalesce(v_lote.nf_entrada, '')), ''));
  if length(regexp_replace(coalesce(v_nota, ''), '[^0-9]', '', 'g')) = 44 then
    v_nota := public.numero_da_nota(v_nota);
  end if;

  -- 2.1 Nao veio e nao vem mais: quem trata e Compras, pelo aviso de falta.
  if p_quantidade = 0 then
    if not v_chefia then
      raise exception 'Só supervisor ou administrador declara que o material não vem' using errcode = '42501';
    end if;
    if p_resto_vem is distinct from false or v_obs is null then
      raise exception 'Para declarar que o material não vem, escreva o motivo' using errcode = '22023';
    end if;
    update public.lotes
       set quantidade_conferida = 0,
           quantidade_atual = (select coalesce(sum(ep.quantidade), 0)
                                 from public.estoque_posicao ep where ep.lote_id = v_lote.id),
           observacoes_conferencia = concat_ws(' | ', nullif(observacoes_conferencia, ''), 'Não chegou: ' || v_obs),
           status = 'divergencia'
     where id = v_lote.id;
    insert into public.rastreamento_historico
      (tipo_evento, produto_id, lote_id, quantidade, descricao, operador_id, tenant_id, detalhes)
    values ('conferencia', v_lote.produto_id, v_lote.id, 0,
            'Material não chegou e não vem mais: ' || v_obs, v_user, v_tenant,
            jsonb_build_object('chegada', 'nao_vem', 'quantidade_pedida', v_pedida));
    return jsonb_build_object('lote_id', v_lote.id, 'status', 'divergencia', 'lote_resto_id', null, 'sem_nota', v_nota is null);
  end if;

  -- 2.2 Chegou alguma coisa.
  if p_volumes is null or p_volumes < 1 or p_volumes > 9999 then
    raise exception 'Informe quantos volumes chegaram' using errcode = '22023';
  end if;
  if v_nota is null and not v_chefia then
    raise exception 'Material sem nota só pode ser recebido por supervisor ou administrador' using errcode = '42501';
  end if;
  if (v_nota is null or coalesce(p_avaria, false)) and v_obs is null then
    raise exception 'Escreva o motivo de receber sem nota ou a avaria dos volumes' using errcode = '22023';
  end if;
  -- Veio sem o papel, mas a nota pode ja ter sido importada. Pergunta pelos lotes que esperam a mercadoria e diz
  -- quais notas foram contadas ha pouco; se nenhum espera, pergunta pelos contados.
  if v_nota is null then
    select array_agg(distinct o.nota) filter (where o.espera or not o.alguma_espera),
           string_agg(o.numero_lote, ', ' order by o.created_at) filter (where o.espera or not o.alguma_espera),
           sum(coalesce(o.quantidade_conferida, o.quantidade_inicial)) filter (where o.espera or not o.alguma_espera),
           max(o.fornecedor) filter (where o.espera or not o.alguma_espera),
           bool_or(o.espera),
           string_agg(distinct o.nota, ', ') filter (where o.alguma_espera and not o.espera)
      into v_notas, v_rep_lote, v_rep_qtd, v_rep_forn, v_rep_espera, v_contadas
      from (select x.*, public.numero_da_nota(x.nf_entrada) as nota, x.quantidade_conferida is null as espera,
                   bool_or(x.quantidade_conferida is null) over () as alguma_espera
              from public.lotes x
             where x.tenant_id = v_tenant and x.produto_id = v_lote.produto_id and x.id <> v_lote.id
               and x.supply_pedido_compra_id is null and x.recebido_em is null
               and public.numero_da_nota(x.nf_entrada) is not null
               and ((x.status = 'recebido' and x.quantidade_conferida is null and x.quantidade_atual = 0)
                    or (x.status in ('conferido', 'divergencia') and x.quantidade_conferida > 0
                        and x.data_conferencia > now() - interval '30 days'))) o;
    if v_notas is not null and p_mesma_mercadoria is null then
      raise exception 'Há nota importada deste produto: lote %', v_rep_lote
        using errcode = '23505',
              detail = jsonb_strip_nulls(jsonb_build_object(
                'lote', v_rep_lote, 'fornecedor', v_rep_forn, 'nota', array_to_string(v_notas, ', '),
                'quantidade', v_rep_qtd, 'importado', v_rep_espera, 'ja_contado', not v_rep_espera,
                'contadas', v_contadas))::text;
    elsif v_notas is not null and p_mesma_mercadoria then
      if cardinality(v_notas) > 1 then
        raise exception 'Há mais de uma nota importada deste produto (%). Digite o número da que chegou',
          array_to_string(v_notas, ', ') using errcode = '22023';
      end if;
      v_nota := v_notas[1];
    elsif v_notas is not null then
      v_repetida := jsonb_strip_nulls(jsonb_build_object('lote', v_rep_lote, 'contadas', v_contadas,
                                                       'resposta', 'outra'));
    end if;
  end if;
  v_repetida := coalesce(
    public.comparar_nota(v_lote, v_nota, p_quantidade, v_chefia, p_mesma_mercadoria), v_repetida);
  if v_repetida ->> 'resposta' = 'ja_entrou' then
    return public.fechar_compra_pela_nota(v_lote, (v_repetida ->> 'lote_id')::uuid, public.numero_da_nota(v_nota),
                                          p_resto_vem, v_user);
  end if;
  if v_pedida is not null and p_quantidade < v_pedida then
    v_falta := v_pedida - p_quantidade;
    if p_resto_vem is null then
      raise exception 'Chegaram % de %. Diga se o resto ainda vem', p_quantidade, v_pedida using errcode = '22023';
    end if;
  end if;

  update public.lotes
     set status = 'recebido',
         recebido_em = now(),
         recebido_por = v_user,
         data_recebimento = (now() at time zone 'America/Sao_Paulo')::date,
         nf_entrada = v_nota,
         quantidade_inicial = p_quantidade,
         quantidade_pedida = case when v_falta > 0 and p_resto_vem then p_quantidade else v_pedida end,
         quantidade_conferida = null,
         -- A conferencia abre com o numero de volumes que chegou, sem inventar.
         volumes_conferencia = (
           select jsonb_agg(jsonb_build_object('id', g, 'numero', lpad(g::text, 2, '0'),
                                               'qtdEsperada', null, 'qtdContada', null, 'conferido', false) order by g)
             from generate_series(1, least(p_volumes, 200)) g)
   where id = v_lote.id;

  if v_falta > 0 and p_resto_vem then
    v_base := regexp_replace(v_lote.numero_lote, '/R[0-9]+$', '');
    loop
      v_numero := left(v_base, 90) || '/R' || v_n::text;
      exit when not exists (select 1 from public.lotes l
                             where l.tenant_id = v_tenant and l.produto_id = v_lote.produto_id
                               and l.numero_lote = v_numero);
      v_n := v_n + 1;
    end loop;
    insert into public.lotes (
      produto_id, tenant_id, warehouse_id, numero_lote, status, quantidade_inicial, quantidade_atual,
      quantidade_pedida, previsao_chegada, pedido_compra, fornecedor, lote_origem_id,
      supply_pedido_compra_id, champions_pedido_id, champions_item_id, singu_fornecedor_id
    ) values (
      v_lote.produto_id, v_tenant, v_lote.warehouse_id, v_numero, 'aguardando', 0, 0,
      v_falta, v_lote.previsao_chegada, v_lote.pedido_compra, v_lote.fornecedor,
      coalesce(v_lote.lote_origem_id, v_lote.id),
      v_lote.supply_pedido_compra_id, v_lote.champions_pedido_id, v_lote.champions_item_id, v_lote.singu_fornecedor_id
    ) returning id into v_resto;
  end if;

  insert into public.rastreamento_historico
    (tipo_evento, produto_id, lote_id, quantidade, descricao, documento_referencia, operador_id, tenant_id, detalhes)
  values ('recebimento_nf', v_lote.produto_id, v_lote.id, p_quantidade,
          format('Chegada: %s un em %s volume(s), %s', p_quantidade, p_volumes, coalesce('nota ' || v_nota, 'sem nota'))
            || case when v_falta = 0 then ''
                    when p_resto_vem then format('. Faltam %s un, a caminho', v_falta)
                    else format('. Faltam %s un, que não vêm', v_falta) end
            || case when coalesce(p_avaria, false) then '. Volume com avaria' else '' end
            || coalesce('. ' || v_obs, ''),
          v_nota, v_user, v_tenant,
          jsonb_strip_nulls(jsonb_build_object(
            'chegada', case when v_falta = 0 then 'total' else 'parcial' end,
            'quantidade_pedida', v_pedida, 'volumes', p_volumes, 'avaria', coalesce(p_avaria, false),
            'sem_nota', v_nota is null, 'resto_vem', case when v_falta > 0 then p_resto_vem end,
            'lote_resto_id', v_resto, 'nota_repetida', v_repetida)));

  return jsonb_build_object('lote_id', v_lote.id, 'status', 'recebido',
                            'lote_resto_id', v_resto, 'lote_resto_numero', case when v_resto is not null then v_numero end,
                            'sem_nota', v_nota is null);
end;
$function$
