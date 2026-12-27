-- LOTE 1 - RECEBIMENTO E CONFERENCIA (junta F132 e F291, que nunca foram ao banco)
--
-- Substitui 20261229190000, 20261230110000, 20270102120000 e 20270102120001, arquivadas em
-- _archived/2026-12-27-nunca-aplicadas. Motivo de juntar: aplicadas como estavam, elas se anulam.
--   * As duas usam a coluna `quantidade_conferida` com sentidos diferentes: na F132 e a contagem do
--     conferente; na F291 era "quanto ja foi para o estoque". A tela grava a contagem ANTES de
--     chamar `concluir_conferencia_lote`; a funcao lia essa mesma coluna, achava diferenca zero e
--     o material conferido nunca entrava no estoque.
--   * A F291 marcava como "ja no estoque" lote de recebimento manual que tem saldo mas nao tem
--     posicao: a conferencia dele tambem nao lancaria nada.
--   * A 20270102120001 fazia o lote da nota nascer `aguardando`, e nenhuma tela passa de
--     `aguardando` para `recebido`: a nota importada nao poderia ser conferida. Aqui ele nasce
--     `recebido`, como hoje. Nao ha aviso falso: o gatilho de aviso so dispara em UPDATE.
--
-- Como fica:
--   quantidade_conferida  a contagem do conferente (F132), gravada pela tela;
--   quantidade_lancada    quanto dessa contagem ja foi para `estoque_posicao` (nova). E a base da
--                         diferenca: conferir de novo move so o que mudou;
--   quantidade_atual      o saldo do lote, igual ao que ha nas posicoes depois da conferencia.
--
-- Nada e apagado. Idempotente. Volta: estado-anterior-estoki/volta-lote1.sql (coordenacao).
set local lock_timeout = '5s';

-- 1. Colunas ------------------------------------------------------------------------------------
alter table public.lotes add column if not exists quantidade_conferida integer;
alter table public.lotes add column if not exists quantidade_lancada integer;

comment on column public.lotes.quantidade_conferida is
  'F132: unidades contadas pelo conferente no recebimento. Separado de quantidade_atual, que e o saldo remanescente do lote.';
comment on column public.lotes.quantidade_lancada is
  'F291: quanto da contagem ja foi lancado em estoque_posicao por concluir_conferencia_lote. NULL = ainda nao passou por ela.';

alter table public.lotes drop constraint if exists ck_lotes_qtd_conferida_nao_negativa;
alter table public.lotes add constraint ck_lotes_qtd_conferida_nao_negativa
  check (quantidade_conferida is null or quantidade_conferida >= 0);
alter table public.lotes drop constraint if exists ck_lotes_qtd_lancada_nao_negativa;
alter table public.lotes add constraint ck_lotes_qtd_lancada_nao_negativa
  check (quantidade_lancada is null or quantidade_lancada >= 0);

-- Lote ja conferido tem o numero certo em `conferencia_contexto` (F136). Sem esse registro fica
-- NULL de proposito: chutar `quantidade_atual` seria inventar contagem.
update public.lotes l
   set quantidade_conferida = (l.conferencia_contexto ->> 'quantidade_conferida')::integer
 where l.quantidade_conferida is null
   and (l.conferencia_contexto ->> 'quantidade_conferida') ~ '^[0-9]{1,9}$';

create index if not exists idx_lotes_quantidade_conferida_nula
  on public.lotes (tenant_id)
  where quantidade_conferida is null and status = 'conferido';

-- 2. Conferencia: move para a posicao so a diferenca --------------------------------------------
create or replace function public.concluir_conferencia_lote(
  p_lote_id uuid,
  p_quantidade integer,
  p_posicao_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_user     uuid := auth.uid();
  v_tenant   uuid := public.effective_tenant_id();
  v_lote     public.lotes%rowtype;
  v_saldo    integer;
  v_lancada  integer;
  v_delta    integer;
  v_falta    integer;
  v_posicao  uuid;
  v_presumida boolean := false;
  v_status   public.status_recebimento;
  r          record;
begin
  -- SECURITY DEFINER nao passa por RLS: papel, unidade e filial sao conferidos aqui.
  if v_user is null or v_tenant is null
     or not (public.has_role(v_user, 'admin')
             or public.has_role(v_user, 'supervisor')
             or public.has_role(v_user, 'operador')) then
    raise exception 'nao autorizado a conferir recebimento' using errcode = '42501';
  end if;
  if p_quantidade is null or p_quantidade < 0 then
    raise exception 'quantidade conferida invalida: %', p_quantidade using errcode = '22023';
  end if;

  select * into v_lote from public.lotes where id = p_lote_id for update;
  if not found or v_lote.tenant_id is distinct from v_tenant then
    raise exception 'lote nao encontrado' using errcode = 'P0002';
  end if;
  if v_lote.warehouse_id is not null
     and v_lote.warehouse_id is distinct from public.user_warehouse_id()
     and not public.has_role(v_user, 'admin') then
    raise exception 'lote de outra filial' using errcode = '42501';
  end if;
  if v_lote.status in ('cancelado', 'quarentena') then
    raise exception 'lote % esta em % e nao aceita conferencia', v_lote.numero_lote, v_lote.status
      using errcode = '23514';
  end if;

  perform 1 from public.estoque_posicao ep where ep.lote_id = v_lote.id for update;
  select coalesce(sum(ep.quantidade), 0) into v_saldo
    from public.estoque_posicao ep where ep.lote_id = v_lote.id;

  -- Primeira conferencia: o que ja esta nas posicoes conta como lancado (recebimento antigo que
  -- entrou no estoque sem passar por aqui). Da segunda em diante vale o que esta funcao lancou.
  v_lancada := coalesce(v_lote.quantidade_lancada, v_saldo);
  v_delta   := p_quantidade - v_lancada;

  if v_delta > 0 then
    if p_posicao_id is not null then
      select pe.id into v_posicao from public.posicoes_estoque pe
       where pe.id = p_posicao_id and pe.tenant_id = v_tenant and pe.status in ('livre', 'ocupado');
      if v_posicao is null then
        raise exception 'posicao de destino indisponivel ou inexistente' using errcode = '22023';
      end if;
    else
      -- Sem leitura da posicao: a do proprio lote, depois a ultima do produto, depois a primeira
      -- livre (o que a tela ja fazia). O retorno avisa que a posicao foi presumida.
      v_presumida := true;
      select ep.posicao_id into v_posicao
        from public.estoque_posicao ep
        join public.posicoes_estoque pe on pe.id = ep.posicao_id
       where ep.produto_id = v_lote.produto_id and ep.tenant_id = v_tenant
         and pe.status in ('livre', 'ocupado')
         and (v_lote.warehouse_id is null or pe.warehouse_id is not distinct from v_lote.warehouse_id)
       order by (ep.lote_id is not distinct from v_lote.id) desc, ep.updated_at desc
       limit 1;
      if v_posicao is null then
        select pe.id into v_posicao from public.posicoes_estoque pe
         where pe.tenant_id = v_tenant and pe.status = 'livre'
           and (v_lote.warehouse_id is null or pe.warehouse_id is not distinct from v_lote.warehouse_id)
         order by pe.codigo limit 1;
      end if;
      if v_posicao is null then
        raise exception 'lote %: sem posicao de estoque para receber a conferencia. Leia a etiqueta da posicao.',
          v_lote.numero_lote using errcode = '22023';
      end if;
    end if;

    insert into public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade, data_entrada, tenant_id)
    values (v_lote.produto_id, v_posicao, v_lote.id, v_delta, now(), v_tenant)
    on conflict (posicao_id, produto_id, lote_id)
    do update set quantidade = public.estoque_posicao.quantidade + excluded.quantidade,
                  updated_at = now();
    update public.posicoes_estoque set status = 'ocupado', updated_at = now()
     where id = v_posicao and status = 'livre';

  elsif v_delta < 0 then
    v_falta := -v_delta;
    if v_falta > v_saldo then
      raise exception 'lote %: nao e possivel baixar % un, so ha % un no estoque deste lote',
        v_lote.numero_lote, v_falta, v_saldo using errcode = '23514';
    end if;
    -- A falta e do lote, nao de uma posicao: baixa comecando pela maior ate completar. A posicao
    -- fica com zero, nao e apagada.
    for r in select ep.id, ep.quantidade from public.estoque_posicao ep
              where ep.lote_id = v_lote.id and ep.quantidade > 0
              order by ep.quantidade desc, ep.id loop
      exit when v_falta = 0;
      update public.estoque_posicao
         set quantidade = r.quantidade - least(r.quantidade, v_falta), updated_at = now()
       where id = r.id;
      v_falta := v_falta - least(r.quantidade, v_falta);
    end loop;
    update public.posicoes_estoque pe set status = 'livre', updated_at = now()
     where pe.status = 'ocupado'
       and pe.id in (select ep.posicao_id from public.estoque_posicao ep
                      where ep.lote_id = v_lote.id and ep.quantidade = 0)
       and not exists (select 1 from public.estoque_posicao ep
                        where ep.posicao_id = pe.id and ep.quantidade > 0);
  end if;

  v_status := case when p_quantidade = coalesce(v_lote.quantidade_pedida, v_lote.quantidade_inicial)
                   then 'conferido' else 'divergencia' end;

  update public.lotes
     set quantidade_conferida = p_quantidade,
         quantidade_lancada   = p_quantidade,
         quantidade_atual     = v_saldo + v_delta,
         status               = v_status,
         conferido_por        = coalesce(conferido_por, v_user),
         data_conferencia     = coalesce(data_conferencia, now())
   where id = p_lote_id
     and (quantidade_conferida, quantidade_lancada, quantidade_atual, status)
         is distinct from (p_quantidade, p_quantidade, v_saldo + v_delta, v_status);

  return jsonb_build_object(
    'lote_id', p_lote_id,
    'status', v_status,
    'quantidade_conferida', p_quantidade,
    'delta_estoque', v_delta,
    'posicao_id', v_posicao,
    'posicao_presumida', v_presumida,
    'inalterado', v_delta = 0
  );
end;
$fn$;

comment on function public.concluir_conferencia_lote(uuid, integer, uuid) is
  'F291: lanca a contagem do lote em estoque_posicao, movendo so a diferenca desde o ultimo lancamento. Reenviar a mesma contagem nao mexe no estoque.';

revoke all on function public.concluir_conferencia_lote(uuid, integer, uuid) from public, anon;
grant execute on function public.concluir_conferencia_lote(uuid, integer, uuid) to authenticated;

-- 3. Importacao de NF-e: recusa fracao com mensagem clara e nao da o lote por conferido ----------
CREATE OR REPLACE FUNCTION public.import_nfe(p_payload jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_user        uuid := auth.uid();
  v_tenant      uuid := public.effective_tenant_id();
  v_nfe_id      uuid;
  v_access_key  text := nullif(p_payload->>'chave_acesso', '');
  v_numero      text := coalesce(nullif(p_payload->>'numero', ''), '');
  v_emitente    text := coalesce(p_payload->'emitente'->>'razao_social', '');
  v_item        jsonb;
  v_produto_id  uuid;
  v_qtd         numeric;
  v_numero_lote text;
  v_conhecidos  text[];
  v_skus_faltando text;
BEGIN
  IF NOT (public.has_role(v_user, 'admin') OR public.has_role(v_user, 'supervisor')) THEN
    RAISE EXCEPTION 'nao autorizado a importar NF-e'
      USING ERRCODE = '42501';
  END IF;

  IF v_access_key IS NULL THEN
    RAISE EXCEPTION 'chave de acesso obrigatoria' USING ERRCODE = '22023';
  END IF;

  IF jsonb_typeof(p_payload->'itens') IS DISTINCT FROM 'array'
     OR jsonb_array_length(p_payload->'itens') = 0 THEN
    RAISE EXCEPTION 'NF-e sem itens' USING ERRCODE = '22023';
  END IF;

  -- SECURITY DEFINER roda como o dono e portanto NAO passa por RLS: todo SELECT aqui e escopado
  -- por tenant na mao. Sem isso a busca por SKU poderia achar o produto de outro tenant (o SKU
  -- e unico por tenant desde a etapa 206, nao global).
  --
  -- Pre-validacao de SKU: fora da transacao o cliente checava item a item e quebrava no meio.
  SELECT array_agg(p.sku) INTO v_conhecidos
    FROM public.produtos p
   WHERE v_tenant IS NULL OR p.tenant_id = v_tenant;
  -- Aceita o codigo OU o EAN (o cliente ja casava os dois contra produtos.sku; sem isso um
  -- item cujo codigo do fornecedor e o EAN passaria na pre-checagem e quebraria aqui).
  SELECT string_agg(i->>'codigo', ', ')
    INTO v_skus_faltando
    FROM jsonb_array_elements(p_payload->'itens') AS i
   WHERE NOT ((i->>'codigo') = ANY (coalesce(v_conhecidos, ARRAY[]::text[])))
     AND NOT (nullif(i->>'ean', '') = ANY (coalesce(v_conhecidos, ARRAY[]::text[])));
  IF v_skus_faltando IS NOT NULL THEN
    RAISE EXCEPTION 'produtos sem cadastro: %', v_skus_faltando USING ERRCODE = '23503';
  END IF;

  INSERT INTO public.nfe_documents (
    access_key, number, series, issue_date, emitter_cnpj, emitter_name, total_nfe,
    xml_content, status
  )
  VALUES (
    v_access_key,
    nullif(v_numero, '')::integer,
    nullif(p_payload->>'serie', '')::integer,
    nullif(p_payload->>'data_emissao', '')::timestamptz,
    p_payload->'emitente'->>'cnpj',
    v_emitente,
    coalesce((p_payload->>'valor_total')::numeric, 0),
    coalesce(p_payload->>'xml_content', ''),
    'imported'
  )
  ON CONFLICT (access_key) DO UPDATE
    SET number     = excluded.number,
        series     = excluded.series,
        issue_date = excluded.issue_date,
        emitter_cnpj = excluded.emitter_cnpj,
        emitter_name = excluded.emitter_name,
        total_nfe  = excluded.total_nfe,
        status     = excluded.status,
        updated_at = now()
  RETURNING id INTO v_nfe_id;

  DELETE FROM public.nfe_items WHERE nfe_id = v_nfe_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_payload->'itens')
  LOOP
    v_qtd := coalesce((v_item->>'quantidade')::numeric, 0);
    IF v_qtd <= 0 THEN
      RAISE EXCEPTION 'quantidade invalida no item %', v_item->>'codigo' USING ERRCODE = '22023';
    END IF;

    INSERT INTO public.nfe_items (
      nfe_id, product_code, description, quantity, unit_price, total
    )
    VALUES (
      v_nfe_id,
      v_item->>'codigo',
      v_item->>'descricao',
      v_qtd,
      coalesce((v_item->>'valor_unitario')::numeric, 0),
      coalesce((v_item->>'valor_total')::numeric, 0)
    );

    SELECT p.id INTO v_produto_id
      FROM public.produtos p
     WHERE p.sku IN (v_item->>'codigo', nullif(v_item->>'ean', ''))
       AND (v_tenant IS NULL OR p.tenant_id = v_tenant)
     ORDER BY (p.sku = v_item->>'codigo') DESC
     LIMIT 1;
    IF v_produto_id IS NULL THEN
      CONTINUE;
    END IF;

    v_numero_lote := v_numero || '-' || (v_item->>'codigo');

    -- F291: fracao nao cabe em lotes.quantidade_* (INTEGER). Arredondar 0,4 para 0 criava lote vazio;
    -- arredondar 1,5 para 2 inflaria o saldo conferido. Recusa o item com o numero da nota na mensagem.
    IF v_qtd <> trunc(v_qtd) THEN
      RAISE EXCEPTION
        'NF-e %: o item "%" tem quantidade fracionada (%) e o controle de lote deste sistema aceita apenas unidade inteira. Ajuste a quantidade na nota ou cadastre o produto em unidade inteira.',
        v_numero, coalesce(v_item->>'descricao', v_item->>'codigo'), v_qtd
        USING ERRCODE = '22023';
    END IF;

    -- Regra de lote preservada do cliente: numero `${numero_nf}-${codigo}`, status 'recebido'.
    -- A existencia e checada na mao em vez de `on conflict`: a etapa 206 reescopa a unique de
    -- (produto_id, numero_lote) para (tenant_id, produto_id, numero_lote), e um `on conflict`
    -- fixo quebra ("no unique or exclusion constraint matching") conforme qual das duas valeu.
    -- F291: quantidade_atual nasce 0 porque o lote chegou e ainda nao foi conferido. Antes nascia
    -- igual a quantidade pedida, entao o recebimento ja aparecia 100% conferido. A quantidade pedida
    -- continua registrada em quantidade_pedida.
    INSERT INTO public.lotes (
      produto_id, numero_lote, quantidade_inicial, quantidade_atual, quantidade_pedida,
      fornecedor, nf_entrada, status
    )
    SELECT
      v_produto_id,
      v_numero_lote,
      v_qtd::integer,
      0,
      v_qtd::integer,
      v_emitente,
      v_numero,
      'recebido'::public.status_recebimento
    WHERE NOT EXISTS (
      SELECT 1 FROM public.lotes l
       WHERE l.produto_id = v_produto_id
         AND l.numero_lote = v_numero_lote
         AND (v_tenant IS NULL OR l.tenant_id IS NULL OR l.tenant_id = v_tenant)
    );
  END LOOP;

  RETURN v_nfe_id;
END;
$fn$;

COMMENT ON FUNCTION public.import_nfe(jsonb) IS
  'Etapa 207/F028: importacao transacional e idempotente de NF-e (documento + itens + lotes). Reimportar a mesma chave de acesso atualiza o documento e recria os itens. F291: item fracionado e recusado com mensagem de negocio e o lote nasce com quantidade_atual 0 (conferencia pendente).';

REVOKE ALL ON FUNCTION public.import_nfe(jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.import_nfe(jsonb) FROM anon;
GRANT EXECUTE ON FUNCTION public.import_nfe(jsonb) TO authenticated;

-- 4. Aviso de divergencia: usa a contagem, nao o saldo ------------------------------------------
-- A tela grava a contagem e o status antes de o saldo entrar; pelo saldo, uma falta de 6 em 100
-- sairia para o Supply como falta de 100, e o pagamento do fornecedor ficaria retido inteiro.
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

  -- Divergencia para mais (recebeu o que pediu ou mais) nao retem dinheiro nenhum.
  if v_divergente <= 0 then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('ocorrencia.aberta', v_chave, 'estoki',
            'sem_divergencia:' || coalesce(v_pedido, 0)::text || '/' || v_recebido::text);
    return null;
  end if;

  v_motivo := 'Divergencia no recebimento do lote ' || coalesce(nullif(btrim(v_lote.numero_lote), ''), p_lote_id::text)
    || coalesce(' (' || nullif(btrim(v_lote.fornecedor), '') || ')', '')
    || ': pedido ' || coalesce(v_pedido, 0)::text
    || ' un, recebido ' || v_recebido::text || ' un.';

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
$function$;

CREATE OR REPLACE FUNCTION public.trigger_notificacao_recebimento()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_produto_nome TEXT;
  v_titulo TEXT;
  v_mensagem TEXT;
  v_tipo TEXT;
BEGIN
  -- Only trigger on status change
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    -- Get product name
    SELECT nome INTO v_produto_nome FROM public.produtos WHERE id = NEW.produto_id;
    
    -- Check for 'recebido' status
    IF NEW.status = 'recebido' THEN
      v_tipo := 'recebimento_chegou';
      v_titulo := 'Recebimento Chegou';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') chegou e está pronto para conferência.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
    
    -- Check for 'divergencia' status
    IF NEW.status = 'divergencia' THEN
      v_tipo := 'recebimento_divergencia';
      v_titulo := '⚠️ Divergência no Recebimento';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') tem divergência: ' ||
                   'Pedido ' || COALESCE(NEW.quantidade_pedida::TEXT, NEW.quantidade_inicial::TEXT) || ' un, ' ||
                   'Recebido ' || COALESCE(NEW.quantidade_conferida, NEW.quantidade_atual)::TEXT || ' un.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
    
    -- Check for 'conferido' status
    IF NEW.status = 'conferido' THEN
      v_tipo := 'recebimento_conferido';
      v_titulo := '✓ Recebimento Conferido';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') foi conferido com sucesso.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Recriar a funcao devolve EXECUTE a `authenticated` (gatilho fechar_execute_anon_funcao_nova); esta
-- so dispara por gatilho e estava fechada.
revoke all on function public.trigger_notificacao_recebimento() from public, anon, authenticated;
