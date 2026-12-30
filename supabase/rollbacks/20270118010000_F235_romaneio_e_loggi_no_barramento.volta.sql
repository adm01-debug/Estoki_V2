-- Volta de 20270118010000_F235_romaneio_e_loggi_no_barramento.sql
-- Tira o gatilho e as funcoes que a F235 criou e devolve `eventos_tratador_do_sistema` ao corpo ANTERIOR
-- (o da main, que trata compra.emitida, ocorrencia.resolvida, pedido.formalizado e o roteador de tarefas
-- e grava `sem_tratador` no resto). A coluna evento_inbox.tenant_id fica (nula nao atrapalha) e nenhum
-- evento e apagado. Roda com: psql "$URL" -v ON_ERROR_STOP=1 -f <este arquivo>

begin;

do $$
begin
  if exists (select 1 from public.outbox where chave_unica like 'romaneio:%') then
    raise exception 'ha aviso romaneio.pronto na fila; nao volto com fila pendente';
  end if;
end
$$;

drop trigger if exists trg_romaneio_confirmado_publica on public.romaneios;
drop trigger if exists trg_evento_inbox_tenant on public.evento_inbox;
drop function if exists public.fn_romaneio_confirmado_publica();
drop function if exists public.fn_evento_inbox_tenant();
drop function if exists public.pedido_do_aviso(uuid, jsonb, jsonb);
drop function if exists public.publicar_romaneio_pronto(uuid);
drop function if exists public.romaneio_o_que_falta(uuid);

-- O que ja existia volta com o corpo anterior:
create or replace function public.romaneio_o_que_falta(p_romaneio_id uuid)
returns text[]
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_falta text[] := '{}';
  v_rom   public.romaneios%rowtype;
  v_itens integer;
  v_sem_peso integer;
begin
  select * into v_rom from public.romaneios where id = p_romaneio_id;
  if not found then
    return array['romaneio'];
  end if;

  if coalesce(v_rom.total_volumes, 0) <= 0 then
    v_falta := v_falta || 'volumes'::text;
  end if;

  select count(*), count(*) filter (where i.peso_kg is null or i.peso_kg <= 0)
    into v_itens, v_sem_peso
    from public.romaneio_itens i
   where i.romaneio_id = p_romaneio_id;

  if v_itens = 0 then
    v_falta := v_falta || 'itens'::text;
  elsif v_sem_peso > 0 then
    -- O contrato exige `peso_kg` por item: e a fonte do rateio de frete por peso.
    v_falta := v_falta || 'peso_kg'::text;
  end if;

  if not exists (
    select 1 from public.lotes l
      join public.orders o on o.codigo = l.pedido_compra
     where l.champions_pedido_id is not null
       and l.id in (select i.lote_id from public.romaneio_itens i
                     where i.romaneio_id = p_romaneio_id and i.lote_id is not null)
  ) then
    v_falta := v_falta || 'champions_pedido_id'::text;
  end if;

  return v_falta;
end
$fn$;

create or replace function public.publicar_romaneio_pronto(p_romaneio_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_tenant  uuid;
  v_rom     public.romaneios%rowtype;
  v_chave   text;
  v_falta   text[];
  v_ids     jsonb;
  v_champ   text;
  v_dados   jsonb;
  v_itens   jsonb;
  v_id      text;
  v_saida   uuid;
begin
  select r.tenant_id into v_tenant from public.romaneios r where r.id = p_romaneio_id;
  if auth.uid() is not null and v_tenant is distinct from public.effective_tenant_id() then
    raise exception 'sem permissao para publicar este romaneio' using errcode = '42501';
  end if;

  select * into v_rom from public.romaneios where id = p_romaneio_id;
  if not found then
    raise exception 'romaneio % nao encontrado', p_romaneio_id using errcode = 'P0002';
  end if;

  -- So rascunho nao vai sair: nada a avisar.
  if v_rom.status = 'rascunho' then
    return null;
  end if;

  v_chave := 'romaneio:' || p_romaneio_id::text;
  v_falta := public.romaneio_o_que_falta(p_romaneio_id);

  if 'champions_pedido_id' = any (v_falta) then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('romaneio.pronto', v_chave, 'estoki', 'sem_ids:' || array_to_string(array_remove(v_falta, 'champions_pedido_id'), ','));
    return null;
  end if;
  if array_length(v_falta, 1) is not null then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('romaneio.pronto', v_chave, 'estoki',
            'sem_dados:' || array_to_string(array_remove(v_falta, 'champions_pedido_id'), ','));
    return null;
  end if;

  -- Itens do romaneio, com o pedido do Champions e o codigo do item vindos do lote.
  select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
           'champions_item_id', l.champions_item_id,
           'produto_id', i.produto_id,
           'quantidade', i.quantidade,
           'peso_kg', i.peso_kg
         )) order by i.ordem_entrega, i.id)
    into v_itens
    from public.romaneio_itens i
    join public.lotes l on l.id = i.lote_id
    join public.orders o on o.codigo = l.pedido_compra
   where i.romaneio_id = p_romaneio_id
     and l.champions_pedido_id is not null;

  if v_itens is null or jsonb_array_length(v_itens) = 0 then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('romaneio.pronto', v_chave, 'estoki', 'sem_dados:itens');
    return null;
  end if;

  select l.champions_pedido_id into v_champ
    from public.romaneio_itens i
    join public.lotes l on l.id = i.lote_id
   where i.romaneio_id = p_romaneio_id
     and l.champions_pedido_id is not null
   order by i.ordem_entrega, i.id
   limit 1;

  v_ids := jsonb_strip_nulls(jsonb_build_object(
    'champions_pedido_id', v_champ,
    -- Numero da NF de saida que o romaneio leva, quando houver: o Finance usa para achar a nota.
    'finance_nf_id', nullif(btrim((select i.nf_saida from public.romaneio_itens i
                                     where i.romaneio_id = p_romaneio_id
                                       and nullif(btrim(i.nf_saida), '') is not null
                                     order by i.ordem_entrega, i.id limit 1)), '')
  ));

  v_dados := jsonb_strip_nulls(jsonb_build_object(
    'romaneio_id', v_rom.codigo,
    'volumes', v_rom.total_volumes,
    'peso_total_kg', v_rom.total_peso_kg,
    'itens', v_itens,
    'romaneio_uuid', v_rom.id,
    'data_prevista_entrega', v_rom.data_prevista_entrega,
    'rota', nullif(btrim(v_rom.rota), '')
  ));

  begin
    -- O kit 0.23 devolve text: o uuid do evento, ou 'sem_destino_ativo'.
    v_id := public.eventos_publicar('romaneio.pronto', 'estoki', v_dados, v_ids, v_chave, 1);
  exception when others then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('romaneio.pronto', v_chave, 'estoki', left('erro:' || sqlstate || ':' || sqlerrm, 500));
    return null;                                       -- nunca derruba a confirmacao do romaneio
  end;
  if v_id is null or v_id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return null;                                       -- sem destino ativo (o kit ja registra o motivo)
  end if;
  v_saida := v_id::uuid;
  return v_saida;
end
$fn$;

create or replace function public.eventos_tratador_do_sistema(p_evento_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_ev        public.evento_inbox%rowtype;
  v_pedido    uuid;
  v_remessa   text;
  v_rastreio  text;
  v_transp    text;
  v_quando    timestamptz;
  v_total     boolean;
  v_ship      uuid;
  v_ja        boolean;
begin
  select * into v_ev from public.evento_inbox where evento_id = p_evento_id;
  if not found then
    return jsonb_build_object('tratado', false, 'motivo', 'evento_desconhecido');
  end if;

  -- Origem aceita: `estoki` e o nome que este banco assina; `Loggi_Flow_V2` e o nome do sistema dono do aviso no
  -- registro. Qualquer outra origem nao e tratada aqui e continua com `sem_tratador` (sem olhar o tipo).
  if coalesce(v_ev.origem, '') not in ('estoki', 'Estoki_V2', 'Loggi_Flow_V2', 'loggi') then
    update public.evento_inbox set motivo = 'sem_tratador'
     where evento_id = p_evento_id and motivo is distinct from 'sem_tratador';
    return jsonb_build_object('tratado', false, 'motivo', 'sem_tratador');
  end if;

  if v_ev.tipo not in ('pedido.despachado', 'pedido.entregue') then
    update public.evento_inbox set motivo = 'sem_tratador'
     where evento_id = p_evento_id and motivo is distinct from 'sem_tratador';
    return jsonb_build_object('tratado', false, 'motivo', 'sem_tratador');
  end if;

  v_remessa := nullif(btrim(coalesce(v_ev.dados ->> 'remessa_id', '')), '');
  if v_remessa is null then
    -- O contrato exige; se chegou sem, o evento em si esta errado e fica com o erro na inbox.
    raise exception 'aviso % sem remessa_id', v_ev.tipo using errcode = '22023';
  end if;

  v_pedido := public.pedido_do_aviso(v_ev.tenant_id, v_ev.ids, v_ev.dados);
  if v_pedido is null then
    raise exception 'pedido_nao_vinculado: champions=% numero=%', coalesce(v_ev.ids ->> 'champions_pedido_id', ''),
      coalesce(v_ev.dados ->> 'pedido_numero', '') using errcode = 'P0002';
  end if;

  if v_ev.tipo = 'pedido.despachado' then
    v_rastreio := nullif(btrim(coalesce(v_ev.dados ->> 'rastreio', '')), '');     -- nunca inventado
    v_transp   := nullif(btrim(coalesce(v_ev.dados ->> 'transportadora', '')), '');
    begin
      v_quando := nullif(btrim(coalesce(v_ev.dados ->> 'despachado_em', '')), '')::timestamptz;
    exception when others then
      v_quando := null;
    end;
    v_quando := coalesce(v_quando, v_ev.ocorrido_em, now());
    v_total  := coalesce(nullif(coalesce(v_ev.dados ->> 'entrega_total', ''), '')::boolean, false);

    perform 1 from public.orders o where o.id = v_pedido for update;

    -- Ja vinculado a este pedido? Repetido nao muda nada.
    select s.id into v_ship
      from public.shipments s
      join public.orders o on o.shipment_id = s.id
     where s.order_id = v_pedido
       and s.label_data ->> 'remessa_id' = v_remessa
     limit 1;

    if v_ship is null then
      insert into public.shipments (tenant_id, order_id, tracking_number, carrier, current_status,
                                    status, shipped_at, label_data)
      values (v_ev.tenant_id, v_pedido, coalesce(v_rastreio, v_remessa), v_transp,
              'em_transito', 'enviado', v_quando,
              jsonb_strip_nulls(jsonb_build_object(
                'remessa_id', v_remessa,
                'loggi_entrega_id', nullif(btrim(coalesce(v_ev.ids ->> 'loggi_entrega_id', '')), ''),
                'entrega_total', v_total,
                'origem', 'loggi'
              )))
      returning id into v_ship;
      v_ja := false;
    else
      -- O rastreio pode chegar depois (o Loggi preenche quando a transportadora devolve). Nunca apagar o que ha.
      update public.shipments s
         set tracking_number = coalesce(nullif(s.tracking_number, ''), v_rastreio),
             carrier = coalesce(s.carrier, v_transp),
             updated_at = now()
       where s.id = v_ship;
      v_ja := true;
    end if;

    update public.orders o
       set shipment_id = v_ship,
           tracking_number = coalesce(v_rastreio, o.tracking_number),
           -- So vira enviado por este aviso; `entrega_total` guarda se ainda ha remessa para sair.
           status = case when v_total then 'enviado'::public.order_status else o.status end,
           updated_at = now()
     where o.id = v_pedido;

    return jsonb_build_object('tratado', true, 'pedido_id', v_pedido, 'shipment_id', v_ship,
                              'repetido', v_ja, 'entrega_total', v_total);
  end if;

  -- pedido.entregue: fecha a remessa e, se ela completa o pedido, fecha o despacho.
  perform 1 from public.orders o where o.id = v_pedido for update;

  update public.shipments s
     set current_status = 'entregue',
         last_tracking_update = coalesce(nullif(btrim(coalesce(v_ev.dados ->> 'entregue_em', '')), '')::timestamptz,
                                         v_ev.ocorrido_em, now()),
         tracking_events = coalesce(s.tracking_events, '[]'::jsonb)
                           || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object(
                                'status', 'entregue', 'remessa_id', v_remessa,
                                'em', coalesce(v_ev.ocorrido_em, now())))),
         updated_at = now()
   where s.order_id = v_pedido
     and s.label_data ->> 'remessa_id' = v_remessa;

  update public.orders o
     set status = case when v_ev.tipo = 'pedido.entregue' then 'enviado'::public.order_status
                       when coalesce(nullif(coalesce(v_ev.dados ->> 'entrega_total', ''), '')::boolean, false)
                       then 'enviado'::public.order_status else o.status end,
         updated_at = now()
   where o.id = v_pedido;

  return jsonb_build_object('tratado', true, 'pedido_id', v_pedido, 'tipo', v_ev.tipo);
end
$fn$;;

create or replace function public.eventos_tratador_do_sistema(p_evento_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  e     public.evento_inbox%rowtype;
  v_n   integer;
  v_ret jsonb;
begin
  select * into e from public.evento_inbox where evento_id = p_evento_id;
  if not found then
    raise exception 'evento % não está na caixa de entrada', p_evento_id using errcode = '22023';
  end if;

  if e.tipo = 'compra.emitida' then
    if coalesce(e.origem, '') not in ('supply', 'promo_supply') then
      raise exception 'compra.emitida de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    v_n := public.lote_previsto_de_compra_emitida(e.ids, e.dados);
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo, 'lotes_criados', v_n);
  end if;

  if e.tipo = 'ocorrencia.resolvida' then
    if coalesce(e.origem, '') not in ('supply', 'promo_supply') then
      raise exception 'ocorrencia.resolvida de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo)
           || public.registrar_ocorrencia_resolvida(e.ids, e.dados);
  end if;

  -- Pedido fechado no Champions: so guarda o que vem por ai. Lote nasce com a compra emitida.
  if e.tipo = 'pedido.formalizado' then
    if coalesce(e.origem, '') not in ('promo_champions', 'champions') then
      raise exception 'pedido.formalizado de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo)
           || public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados);
  end if;

  if e.tipo = 'kit.rota.teste' then
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo, 'resultado', 'teste_de_rota');
  end if;

  if to_regprocedure('public.tarefas_processar_evento(uuid,text,text,jsonb)') is null then
    raise exception 'tipo_nao_tratado: %', e.tipo;
  end if;

  -- Mesma mescla do roteador do kit: os ids universais entram como campos de dados.
  -- Chamada dinâmica porque o módulo de tarefas pode não existir neste banco.
  execute 'select public.tarefas_processar_evento($1, $2, $3, $4)'
     into v_ret
    using e.evento_id, e.tipo, e.origem, coalesce(e.ids, '{}'::jsonb) || coalesce(e.dados, '{}'::jsonb);

  -- O módulo de tarefas devolve só {repetido, criadas, concluidas} vazios quando
  -- nenhuma regra, robô ou espelho usou o evento. Fora das famílias que ele espelha
  -- sem devolver nada (feriado e colaborador do DP, acesso, carteira do Singu,
  -- tarefa pedida por outro sistema), isso é tipo sem tratamento: a exceção faz o
  -- kit registrar o erro ABERTO e deixar `processado_em` nulo, para o evento ser
  -- reprocessado quando a regra existir.
  if not coalesce((v_ret ->> 'repetido')::boolean, false)
     and (v_ret - 'repetido' - 'criadas' - 'concluidas') = '{}'::jsonb
     and coalesce(jsonb_array_length(v_ret -> 'criadas'), 0) = 0
     and coalesce(jsonb_array_length(v_ret -> 'concluidas'), 0) = 0
     and e.tipo not like 'calendario.feriado.%'
     and e.tipo not like 'colaborador.%'
     and e.tipo not like 'acesso.%'
     and e.tipo not in ('singu.carteira.transferida', 'tarefa.solicitada') then
    raise exception 'tipo_nao_tratado: %', e.tipo;
  end if;
  return v_ret;
end;
$function$;

commit;
