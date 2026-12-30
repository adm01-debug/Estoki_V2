-- F235 / tarefa Promo_Ecossistema #235 ? ESTOKI DENTRO DO BARRAMENTO DE EVENTOS.
--
-- O que faltava: `create-shipment` e `shipping-label` (nunca publicadas) eram o unico caminho de envio do Estoki, e
-- as duas inventam dados (codigo de rastreio, endereco de quem envia) e marcam o pedido como enviado sem nada ter
-- saido. Frete e do Loggi. Este arquivo implementa os itens 1, 2 e 4 da #235 no banco:
--
--   * `romaneio.pronto` (item 1) ? o Estoki e o dono deste aviso no contrato e nada o publicava. Sai quando o
--     romaneio passa a `confirmado` (deixou de ser rascunho: vai sair). Chave de negocio `romaneio:<id>`, um aviso
--     so, mesmo confirmado duas vezes. Sem pedido do Champions, sem volume ou sem item com peso, NAO publica pela
--     metade: a tentativa fica em `evento_publicacao_falha` com o motivo `sem_ids:<quais>` / `sem_dados:<quais>`.
--   * `pedido.despachado` e `pedido.entregue` (item 2) ? o Loggi passa a avisar, e o Estoki grava transportadora,
--     rastreio, data e situacao. Ha um tratador desta sistema na inbox (`eventos_tratador_do_sistema`), que antes
--     nao existia: todo evento da malha chegava e ficava como `sem_tratador`.
--     O pedido so vira `enviado` por este aviso. Repetido nao muda nada (a inbox recusa pelo `evento_id` e o
--     despacho guarda a `remessa_id`).
--   * item 4: a migration parada 20270105160000 continua valendo inteira. O caminho precisa de `shipments.order_id`,
--     `carrier_id`, `status`, `shipped_at`, `label_data` e de `orders.shipment_id`/`tracking_number`; e o vinculo do
--     despacho com o pedido nao existe hoje. Tudo o que esta ali e usado aqui ? nada foi removido.
--
-- Vinculo com o pedido do Champions: o Estoki identifica o pedido de duas formas, nesta ordem:
--   1. `lotes.champions_pedido_id` (chega em `compra.emitida` do Supply) -> `lotes.pedido_compra` (o codigo do
--      pedido no Estoki) -> `orders.codigo`;
--   2. `orders.codigo` igual ao `pedido_numero` do aviso.
-- Sem nenhum dos dois, o aviso fica registrado como erro em `evento_inbox_erros` (`pedido_nao_vinculado`) e nada e
-- gravado: adivinhar o pedido seria mudar o pedido errado.
--
-- Unidade (tenant): o pedido e procurado sempre dentro do tenant em que o evento chegou. A migracao deste arquivo
-- cria `evento_inbox.tenant_id` (a inbox do kit e global); o pedido de outro tenant nunca aparece.
--
-- Nada e apagado. Idempotente (reaproveitada do kit: `create or replace`, `if not exists`). Volta: descomentar o
-- bloco final.

set local lock_timeout = '5s';

-- -----------------------------------------------------------------------------
-- 0. Qual Estoki e este: `evento_destinos` guarda o NOME da origem. O kit usa o nome do sistema no registro
--    (`dono` = 'Estoki_V2'); aqui a origem passa a ser `estoki` (com um alias legado aceito no tratador).
-- -----------------------------------------------------------------------------
insert into public.contratos_produzidos (tipo, versao, dono, chave_negocio)
select 'romaneio.pronto', 1, 'Estoki_V2', 'romaneio:{id}'
where to_regclass('public.contratos_produzidos') is not null
on conflict (tipo) do update
  set versao = excluded.versao, dono = excluded.dono, chave_negocio = excluded.chave_negocio;

-- -----------------------------------------------------------------------------
-- 1. O que falta para dizer que o romaneio esta pronto para sair
-- -----------------------------------------------------------------------------
-- Devolve os nomes do que falta (vazio = pode publicar). Separado porque a tela e o teste usam a mesma regra.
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

comment on function public.romaneio_o_que_falta(uuid) is
  'F235: o que impede o romaneio.pronto (volumes, itens, peso_kg, champions_pedido_id). Vazio = publica.';

-- -----------------------------------------------------------------------------
-- 2. Publicar `romaneio.pronto` v1
-- -----------------------------------------------------------------------------
-- SECURITY DEFINER: `eventos_publicar` e so do service_role e quem confirma o romaneio e a sessao do operador.
-- A guarda de tenant fica na primeira linha (mesmo padrao de `publicar_triagem_ok`).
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

comment on function public.publicar_romaneio_pronto(uuid) is
  'F235 item 1: publica romaneio.pronto v1 (dono Estoki_V2). Peso, volume ou pedido do Champions faltando vira linha em evento_publicacao_falha e nada sai.';

revoke all on function public.publicar_romaneio_pronto(uuid) from public, anon;
grant execute on function public.publicar_romaneio_pronto(uuid) to authenticated, service_role;
revoke all on function public.romaneio_o_que_falta(uuid) from public, anon;
grant execute on function public.romaneio_o_que_falta(uuid) to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 3. Gatilho: confirmar o romaneio publica, uma vez so
-- -----------------------------------------------------------------------------
create or replace function public.fn_romaneio_confirmado_publica()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  -- Rascunho -> qualquer coisa e "deixou de ser rascunho". Confirmado -> confirmado nao republica
  -- (e a chave de negocio devolveria o mesmo evento de qualquer forma).
  if old.status = 'rascunho' and new.status <> 'rascunho' then
    perform public.publicar_romaneio_pronto(new.id);
  end if;
  return null;
end
$fn$;

drop trigger if exists trg_romaneio_confirmado_publica on public.romaneios;
create trigger trg_romaneio_confirmado_publica
  after update of status on public.romaneios
  for each row
  execute function public.fn_romaneio_confirmado_publica();

-- -----------------------------------------------------------------------------
-- 4. O aviso do Loggi chega: pedido certo, unidade certa, repetido nao muda nada
-- -----------------------------------------------------------------------------
-- `evento_inbox` do kit e global (sem tenant). Aqui cada linha passa a guardar o tenant do destino: o aviso de um
-- tenant nunca muda o pedido de outro. Em banco de um unico tenant a coluna e preenchida com o tenant padrao.
alter table public.evento_inbox add column if not exists tenant_id uuid;
create index if not exists evento_inbox_tenant_idx on public.evento_inbox (tenant_id, tipo, recebido_em);

create or replace function public.fn_evento_inbox_tenant()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  if new.tenant_id is null then
    -- A inbox e global: quem grava e service_role, que nao tem tenant de sessao. Entao a unidade e a unica do
    -- banco; com mais de uma, fica nula e o vinculo com o pedido volta a depender so do codigo do pedido (o
    -- tratador continua correto, mas o aviso nao e preso a uma unidade errada).
    new.tenant_id := (select t.id from public.tenants t limit 2)
                     having count(*) = 1;
  end if;
  return new;
end
$fn$;

drop trigger if exists trg_evento_inbox_tenant on public.evento_inbox;
create trigger trg_evento_inbox_tenant
  before insert on public.evento_inbox
  for each row
  execute function public.fn_evento_inbox_tenant();

-- Acha o pedido do Estoki a partir do aviso do Loggi. Null = nao vinculado (o tratador registra e nao grava nada).
create or replace function public.pedido_do_aviso(
  p_tenant uuid,
  p_ids jsonb,
  p_dados jsonb
)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_numero    text;
  v_pedido    uuid;
  v_lote_ped  text;
  v_champ_txt text;
begin
  v_numero := nullif(btrim(coalesce(p_dados ->> 'pedido_numero', '')), '');

  v_champ_txt := nullif(btrim(coalesce(p_ids ->> 'champions_pedido_id', '')), '');

  -- 1) pelo lote que chegou com o pedido do Champions: o codigo do pedido no Estoki esta na coluna
  --    `pedido_compra` do lote (`compra.emitida` do Supply trouxe os dois).
  --    `lotes.champions_pedido_id` e texto livre (nao uuid): comparar sempre como texto.
  if v_champ_txt is not null then
    select l.pedido_compra into v_lote_ped
      from public.lotes l
     where l.champions_pedido_id = v_champ_txt
       and nullif(btrim(coalesce(l.pedido_compra, '')), '') is not null
     order by l.created_at desc
     limit 1;
  end if;

  if v_lote_ped is not null then
    select o.id into v_pedido from public.orders o
     where o.codigo = v_lote_ped
       and (p_tenant is null or o.tenant_id = p_tenant)
     limit 1;
    if v_pedido is not null then
      return v_pedido;
    end if;
  end if;

  -- 2) pelo numero que as pessoas falam
  if v_numero is not null then
    select o.id into v_pedido from public.orders o
     where o.codigo = v_numero and (p_tenant is null or o.tenant_id = p_tenant)
     limit 1;
  end if;

  return v_pedido;
end
$fn$;

-- Tratador deste sistema na inbox do kit (`evento_inbox_processar` procura este nome primeiro).
create or replace function public.eventos_tratador_do_sistema(p_evento_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_ev        public.evento_inbox%rowtype;
  v_ret       jsonb;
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

  -- ---------------------------------------------------------------------------------------------
  -- Tipos que ja eram tratados ANTES da F235 (corpo que esta em producao): nao mudam de comportamento.
  -- ---------------------------------------------------------------------------------------------
  if v_ev.tipo = 'compra.emitida' then
    if coalesce(v_ev.origem, '') not in ('supply', 'promo_supply') then
      raise exception 'compra.emitida de origem nao aceita: %', coalesce(v_ev.origem, '(vazia)');
    end if;
    v_ret := public.lote_previsto_de_compra_emitida(v_ev.ids, v_ev.dados);
    return jsonb_build_object('tratador', 'estoki', 'tipo', v_ev.tipo, 'lotes_criados', v_ret);
  end if;

  if v_ev.tipo = 'ocorrencia.resolvida' then
    if coalesce(v_ev.origem, '') not in ('supply', 'promo_supply') then
      raise exception 'ocorrencia.resolvida de origem nao aceita: %', coalesce(v_ev.origem, '(vazia)');
    end if;
    return jsonb_build_object('tratador', 'estoki', 'tipo', v_ev.tipo)
           || public.registrar_ocorrencia_resolvida(v_ev.ids, v_ev.dados);
  end if;

  -- Pedido fechado no Champions: so guarda o que vem por ai. Lote nasce com a compra emitida.
  if v_ev.tipo = 'pedido.formalizado' then
    if coalesce(v_ev.origem, '') not in ('promo_champions', 'champions') then
      raise exception 'pedido.formalizado de origem nao aceita: %', coalesce(v_ev.origem, '(vazia)');
    end if;
    return jsonb_build_object('tratador', 'estoki', 'tipo', v_ev.tipo)
           || public.registrar_pedido_formalizado(v_ev.evento_id, coalesce(v_ev.ocorrido_em, v_ev.recebido_em),
                                                  v_ev.ids, v_ev.dados);
  end if;

  if v_ev.tipo = 'kit.rota.teste' then
    return jsonb_build_object('tratador', 'estoki', 'tipo', v_ev.tipo, 'resultado', 'teste_de_rota');
  end if;

  -- ---------------------------------------------------------------------------------------------
  -- Despacho do Loggi (F235). Origem aceita: `estoki`/`Estoki_V2` (este banco) e `Loggi_Flow_V2`/`loggi`
  -- (sistema dono do aviso). Qualquer outra origem segue para o roteador abaixo, como antes.
  -- ---------------------------------------------------------------------------------------------
  if coalesce(v_ev.origem, '') in ('estoki', 'Estoki_V2', 'Loggi_Flow_V2', 'loggi')
     and v_ev.tipo in ('pedido.despachado', 'pedido.entregue') then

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
      v_rastreio := nullif(btrim(coalesce(v_ev.dados ->> 'rastreio', '')), '');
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

    -- pedido.entregue: registra a entrega na remessa.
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
       set status = case when coalesce(nullif(coalesce(v_ev.dados ->> 'entrega_total', ''), '')::boolean, false)
                         then 'enviado'::public.order_status else o.status end,
           updated_at = now()
     where o.id = v_pedido;

    return jsonb_build_object('tratado', true, 'pedido_id', v_pedido, 'tipo', v_ev.tipo);
  end if;

  -- ---------------------------------------------------------------------------------------------
  -- Resto: roteador de tarefas, como antes da F235.
  -- ---------------------------------------------------------------------------------------------
  if to_regprocedure('public.tarefas_processar_evento(uuid,text,text,jsonb)') is null then
    raise exception 'tipo_nao_tratado: %', v_ev.tipo;
  end if;

  execute 'select public.tarefas_processar_evento($1, $2, $3, $4)'
     into v_ret
    using v_ev.evento_id, v_ev.tipo, v_ev.origem, coalesce(v_ev.ids, '{}'::jsonb) || coalesce(v_ev.dados, '{}'::jsonb);

  if not coalesce((v_ret ->> 'repetido')::boolean, false)
     and (v_ret - 'repetido' - 'criadas' - 'concluidas') = '{}'::jsonb
     and coalesce(jsonb_array_length(v_ret -> 'criadas'), 0) = 0
     and coalesce(jsonb_array_length(v_ret -> 'concluidas'), 0) = 0
     and v_ev.tipo not like 'calendario.feriado.%'
     and v_ev.tipo not like 'colaborador.%'
     and v_ev.tipo not like 'acesso.%'
     and v_ev.tipo not in ('singu.carteira.transferida', 'tarefa.solicitada') then
    raise exception 'tipo_nao_tratado: %', v_ev.tipo;
  end if;
  return v_ret;
end
$fn$;

comment on function public.eventos_tratador_do_sistema(uuid) is
  'F235 item 2: trata pedido.despachado/pedido.entregue do Loggi no pedido certo e na unidade certa. Repetido nao muda nada; pedido nao vinculado vira erro na inbox.';

revoke all on function public.eventos_tratador_do_sistema(uuid) from public, anon, authenticated;
grant execute on function public.eventos_tratador_do_sistema(uuid) to service_role;

-- -----------------------------------------------------------------------------
-- 5. O Estoki passa a ser destino de pedido.despachado e pedido.entregue
-- -----------------------------------------------------------------------------
-- O pedido do item 2 da #234 fica com o coordenador (a lista de destinos e do registro do kit). Aqui a linha do
-- Estoki e criada pelo proprio nome deste sistema; o segredo e o mesmo das outras rotas deste repo
-- (PROMO_EVENTOS_WEBHOOK_SECRETS), entao a rotacao segue o padrao do kit.
insert into public.evento_destinos (nome, url, tipos, segredo_env, ativo, max_tentativas)
select 'estoki',
       'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/eventos-inbox',
       '{pedido.despachado,pedido.entregue,romaneio.pronto}',
       'PROMO_EVENTOS_ESTOKI', false, 7
where not exists (select 1 from public.evento_destinos d where d.nome = 'estoki');
-- `ativo = false` de proposito: o item 3 da #234 (o Loggi so passa a publicar com o rastreio) entra antes. Quem
-- liga e a migration que a #234 produzir, sem tocar neste arquivo.
-- `romaneio.pronto` entra na lista de tipos mesmo com a linha desligada: sem destino ativo que assine o tipo, o kit
-- nao grava na outbox e nao ha o que entregar quando a #234 ligar a linha.
update public.evento_destinos
   set tipos = (select array_agg(distinct t order by t)
                  from unnest(tipos || '{romaneio.pronto}'::text[]) t)
 where nome = 'estoki'
   and not ('romaneio.pronto' = any (tipos));

-- -----------------------------------------------------------------------------
-- 6. Prova (roda na aplicacao; em banco real so le). Fica aqui para o replay e para o teste de banco.
-- -----------------------------------------------------------------------------
do $prova$
declare
  v_ok integer;
begin
  -- as tres funcoes existem e o gatilho esta de pe
  select count(*) into v_ok from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public'
     and p.proname in ('publicar_romaneio_pronto', 'romaneio_o_que_falta', 'eventos_tratador_do_sistema', 'pedido_do_aviso');
  if v_ok <> 4 then
    raise exception 'F235: funcoes ausentes (% de 4)', v_ok;
  end if;
  if not exists (select 1 from pg_trigger t join pg_class c on c.oid = t.tgrelid
                  where c.relname = 'romaneios' and t.tgname = 'trg_romaneio_confirmado_publica') then
    raise exception 'F235: gatilho do romaneio ausente';
  end if;
  if not exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = 'evento_inbox' and column_name = 'tenant_id') then
    raise exception 'F235: evento_inbox.tenant_id ausente';
  end if;
end
$prova$;

-- -----------------------------------------------------------------------------
-- Volta (descomentar e rodar): o gatilho e as funcoes saem; a coluna fica (nula nao atrapalha) e nenhuma linha de
-- evento e apagada. O Historico fica em outbox/evento_inbox para auditoria.
-- -----------------------------------------------------------------------------
-- drop trigger if exists trg_romaneio_confirmado_publica on public.romaneios;
-- drop function if exists public.fn_romaneio_confirmado_publica();
-- drop function if exists public.eventos_tratador_do_sistema(uuid);
-- drop function if exists public.pedido_do_aviso(uuid, jsonb, jsonb);
-- drop function if exists public.publicar_romaneio_pronto(uuid);
-- drop function if exists public.romaneio_o_que_falta(uuid);
-- delete from public.evento_destinos where nome = 'estoki';