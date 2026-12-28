-- OCORRENCIA COM A QUANTIDADE REAL, e toda reprovacao na triagem abre uma para Compras.
--
-- O saldo do fornecedor espera enquanto ha ocorrencia aberta, e a quantidade dizia pouco: o alerta de volume ausente
-- gravava 1, que e um volume e nao uma peca; reabrir nao avisava ninguem; e peca reprovada na triagem nem abria
-- ocorrencia, nem quando o lote inteiro era reprovado.
--
-- 1. Quantidade: o numero real, ou vazia com o motivo quando ninguem sabe. Nunca zero no lugar de "nao sei". Em falta,
--    recusadas e devolvidas vao separadas. "Aceita com desconto" nao vai daqui: quem decide e Compras.
--    Toda ocorrencia leva `estoki_lote_id`: a aprovacao de um lote nao serve ao aceite de outro.
-- 2. Corrigir a quantidade ou reabrir manda aviso novo da mesma ocorrencia.
-- 3. Toda reprovacao na triagem abre ocorrencia, com o id da primeira triagem; a repescagem usa o mesmo id. Se
--    reprova de novo, vai o que sobrou. Se aprova tudo, vai zero, com `zerada_por`, e o Supply resolve sozinho.
-- 4. Compras aceitou as pecas (com desconto ou como vieram): a nova triagem abre sozinha, com o pedido e um aviso para
--    quem tria. Vale tambem depois da quarta repescagem: a quinta so existe por esse caminho.
-- 5. A lista de compras sem lote deixa de mostrar a que ja virou lote por outro aviso.
--
-- Depende da 20270105250000. SO APLICAR quando o Supply e o Finance tiverem o kit 0.23.4: o anterior pode recusar a
-- quantidade vazia. O destino do Finance continua desligado.
-- Nenhuma ocorrencia ou triagem existente muda, e nada antigo e avisado. Idempotente.
-- Volta: estado-anterior-estoki/volta-ocorrencia-quantidade.sql (coordenacao).
set local lock_timeout = '5s';

alter table public.ocorrencias_perda alter column quantidade drop not null;
alter table public.ocorrencias_perda alter column quantidade drop default;
alter table public.ocorrencias_perda add column if not exists quantidade_devolvida integer;
alter table public.ocorrencias_perda add column if not exists quantidade_desconhecida_motivo text;
comment on column public.ocorrencias_perda.quantidade is
  'Pecas. Vazia quer dizer que ninguem sabe ainda: o motivo fica em quantidade_desconhecida_motivo.';
comment on column public.ocorrencias_perda.quantidade_devolvida is
  'Das pecas da ocorrencia, quantas voltaram ao fornecedor.';
alter table public.ocorrencias_perda drop constraint if exists ocorrencias_perda_quantidade_real;
alter table public.ocorrencias_perda add constraint ocorrencias_perda_quantidade_real check (
  (coalesce(quantidade, 0) > 0
   or (quantidade is null and length(btrim(coalesce(quantidade_desconhecida_motivo, ''))) >= 3))
  and (quantidade_devolvida is null
       or (quantidade_devolvida >= 0 and quantidade_devolvida <= coalesce(quantidade, quantidade_devolvida)))
);

alter table public.eventos_triagem add column if not exists aceite_de_compras text;
comment on column public.eventos_triagem.aceite_de_compras is
  'Triagem aberta porque Compras aceitou as pecas reprovadas: aceita_com_desconto ou aceita_como_veio.';
alter table public.eventos_triagem drop constraint if exists eventos_triagem_aceite_de_compras_check;
alter table public.eventos_triagem add constraint eventos_triagem_aceite_de_compras_check
  check (aceite_de_compras is null or aceite_de_compras in ('aceita_com_desconto', 'aceita_como_veio'));
alter table public.eventos_triagem drop constraint if exists eventos_triagem_repescagem_check;
alter table public.eventos_triagem add constraint eventos_triagem_repescagem_check
  check (repescagem >= 0 and repescagem <= case when aceite_de_compras is null then 4 else 5 end);

-- Compras resolveu, e nenhum aviso saiu depois disso.
create or replace function public.ocorrencia_ja_resolvida(p_ocorrencia_id text)
returns boolean
language sql
stable
set search_path = ''
as $fn$
  select exists (
    select 1 from public.rastreamento_historico h
     where h.detalhes ->> 'ocorrencia_id' = p_ocorrencia_id and h.detalhes ? 'desfecho'
       and h.created_at >= coalesce((select max(o.ocorrido_em) from public.outbox o
                                      where o.tipo = 'ocorrencia.aberta'
                                        and o.dados ->> 'ocorrencia_id' = p_ocorrencia_id), '-infinity'));
$fn$;
revoke all on function public.ocorrencia_ja_resolvida(text) from public, anon, authenticated, service_role;
create index if not exists idx_rastreamento_desfecho
  on public.rastreamento_historico ((detalhes ->> 'ocorrencia_id')) where detalhes ? 'desfecho';

-- 1. Falta no recebimento: corpo da 20270105200000 --------------------------------------------------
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
$function$;
revoke all on function public.publicar_ocorrencia_aberta(uuid) from public, anon, authenticated;
grant execute on function public.publicar_ocorrencia_aberta(uuid) to service_role;

-- 2. Ocorrencia registrada na tela: corpo que esta em producao em 27/12/2026 ------------------------
CREATE OR REPLACE FUNCTION public.publicar_ocorrencia_aberta_da_ocorrencia(p_ocorrencia_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_oc        record;
  v_tenant    uuid;
  v_chave     text;
  v_faltam    text[] := '{}';
  v_ids       jsonb;
  v_dados     jsonb;
  v_motivo    text;
  v_id        uuid;
  v_avisos    integer;
BEGIN
  SELECT o.id, o.codigo, o.tipo, o.quantidade, o.quantidade_devolvida, o.quantidade_desconhecida_motivo,
         o.zona_detectada, o.parecer,
         o.valor_prejuizo, o.created_at, o.tenant_id, o.lote_id, o.produto_id,
         l.numero_lote, l.supply_pedido_compra_id, l.champions_pedido_id,
         l.champions_item_id, l.singu_fornecedor_id
    INTO v_oc
    FROM public.ocorrencias_perda o
    LEFT JOIN public.lotes l ON l.id = o.lote_id
   WHERE o.id = p_ocorrencia_id;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  -- Guarda: sessão de usuário só publica ocorrência do próprio tenant. Sem
  -- sessão (service_role) segue.
  IF auth.uid() IS NOT NULL AND v_oc.tenant_id IS DISTINCT FROM public.effective_tenant_id() THEN
    RAISE EXCEPTION 'sem permissao para publicar esta ocorrencia' USING ERRCODE = '42501';
  END IF;

  v_chave := 'ocorrencia:' || p_ocorrencia_id::text;

  -- Ocorrência sem lote previsto da corrente (lote manual, lote antigo, avaria
  -- de estoque) não tem OC do Supply para reter: registra o motivo e segue.
  IF v_oc.supply_pedido_compra_id IS NULL THEN
    INSERT INTO public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    VALUES ('ocorrencia.aberta', v_chave, 'estoki',
            CASE WHEN v_oc.lote_id IS NULL THEN 'sem_lote' ELSE 'sem_ids:supply_pedido_compra_id' END);
    RETURN NULL;
  END IF;

  IF nullif(btrim(v_oc.champions_item_id), '') IS NULL THEN
    v_faltam := v_faltam || 'champions_item_id'::text;
  END IF;
  IF array_length(v_faltam, 1) IS NOT NULL THEN
    INSERT INTO public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    VALUES ('ocorrencia.aberta', v_chave, 'estoki', 'sem_ids:' || array_to_string(v_faltam, ','));
    RETURN NULL;
  END IF;

  -- Correcao ou reabertura: a mesma ocorrencia, em aviso novo.
  SELECT count(*) INTO v_avisos FROM public.outbox x
   WHERE x.tipo = 'ocorrencia.aberta' AND x.dados ->> 'ocorrencia_id' = p_ocorrencia_id::text;
  IF v_avisos > 0 THEN
    v_chave := v_chave || ':v' || (v_avisos + 1)::text;
  END IF;

  v_ids := jsonb_strip_nulls(jsonb_build_object(
    'supply_pedido_compra_id', v_oc.supply_pedido_compra_id,
    'champions_item_id', v_oc.champions_item_id,
    'champions_pedido_id', nullif(btrim(v_oc.champions_pedido_id), ''),
    'singu_fornecedor_id', nullif(btrim(v_oc.singu_fornecedor_id), '')
  ));

  v_motivo := btrim(concat_ws(' - ',
    coalesce(nullif(btrim(v_oc.tipo), ''), 'divergencia'),
    nullif(btrim(v_oc.zona_detectada), ''),
    nullif(btrim(left(coalesce(v_oc.parecer, ''), 200)), '')
  ));

  v_dados := jsonb_strip_nulls(jsonb_build_object(
    'ocorrencia_id', p_ocorrencia_id::text,
    'quantidade_desconhecida_motivo', CASE WHEN v_oc.quantidade IS NULL THEN v_oc.quantidade_desconhecida_motivo END,
    'quantidade_em_falta', CASE WHEN v_oc.tipo IN ('perda', 'extravio', 'furto') THEN v_oc.quantidade END,
    'quantidade_devolvida', v_oc.quantidade_devolvida,
    'motivo', coalesce(nullif(v_motivo, ''), 'divergencia no recebimento'),
    'aberta_em', v_oc.created_at,
    -- extras aceitos pelo contrato (additionalProperties: true)
    'codigo', v_oc.codigo,
    'lote', nullif(btrim(v_oc.numero_lote), ''),
    'lote_id', v_oc.lote_id::text,
    -- Mesmo nome dos avisos da falta e da triagem: o Supply liga a ocorrencia ao lote por ele.
    'estoki_lote_id', v_oc.lote_id::text,
    'produto_id', v_oc.produto_id::text,
    'valor_prejuizo', v_oc.valor_prejuizo
  -- Vazia quer dizer "ninguem sabe", e o campo vai assim mesmo: zero nao segura o saldo.
  )) || jsonb_build_object('quantidade_divergente', v_oc.quantidade);

  BEGIN
    v_id := public.estoki_evento_publicar('ocorrencia.aberta', 'estoki', v_dados, v_ids, v_chave, 1);
  EXCEPTION WHEN others THEN
    INSERT INTO public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    VALUES ('ocorrencia.aberta', v_chave, 'estoki', left('erro:' || SQLSTATE || ':' || SQLERRM, 500));
    RETURN NULL;
  END;
  RETURN v_id;                                         -- null = sem destino ativo (o kit registra)
END
$function$;
revoke all on function public.publicar_ocorrencia_aberta_da_ocorrencia(uuid) from public, anon, authenticated;
grant execute on function public.publicar_ocorrencia_aberta_da_ocorrencia(uuid) to service_role;

create or replace function public.tg_ocorrencia_corrigida()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_aberta  boolean := new.status not in ('encerrado', 'encerrada', 'descartada');
  v_reabriu boolean := v_aberta and old.status in ('encerrado', 'encerrada', 'descartada');
begin
  if v_reabriu then
    insert into public.rastreamento_historico
      (tipo_evento, produto_id, lote_id, quantidade, descricao, operador_id, tenant_id, detalhes)
    values ('conferencia', new.produto_id, new.lote_id, new.quantidade, format('Ocorrência %s reaberta', new.codigo),
            auth.uid(), new.tenant_id, jsonb_build_object('ocorrencia_reaberta', new.id));
  end if;
  -- Corrigir a quantidade do que Compras ja resolveu nao reabre: para isso existe reabrir.
  if v_reabriu
     or (v_aberta and (new.quantidade, new.quantidade_devolvida, new.quantidade_desconhecida_motivo)
                      is distinct from (old.quantidade, old.quantidade_devolvida, old.quantidade_desconhecida_motivo)
         and not public.ocorrencia_ja_resolvida(new.id::text)) then
    begin
      perform public.publicar_ocorrencia_aberta_da_ocorrencia(new.id);
    exception when others then
      raise warning 'falha ao publicar a correcao da ocorrencia % (sqlstate %, %); registro preservado',
        new.id, sqlstate, sqlerrm;
    end;
  end if;
  return null;
end;
$fn$;
revoke all on function public.tg_ocorrencia_corrigida() from public, anon, authenticated;
drop trigger if exists ocorrencia_corrigida on public.ocorrencias_perda;
create trigger ocorrencia_corrigida
  after update of quantidade, quantidade_devolvida, quantidade_desconhecida_motivo, status on public.ocorrencias_perda
  for each row execute function public.tg_ocorrencia_corrigida();

-- 3. Reprovacao na triagem --------------------------------------------------------------------------
create or replace function public.publicar_ocorrencia_da_triagem(p_triagem_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $fn$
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
$fn$;
comment on function public.publicar_ocorrencia_da_triagem(uuid) is
  'Reprovacao na triagem: ocorrencia.aberta com o id da primeira triagem. Aprovada inteira na repescagem, vai zero.';
revoke all on function public.publicar_ocorrencia_da_triagem(uuid) from public, anon, authenticated;
grant execute on function public.publicar_ocorrencia_da_triagem(uuid) to service_role;

create or replace function public.tg_triagem_avisa_reprovacao()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  -- A triagem nao depende do barramento: a falha do aviso nao desfaz a conclusao.
  begin
    perform public.publicar_ocorrencia_da_triagem(new.id);
  exception when others then
    raise warning 'falha ao avisar a reprovacao da triagem % (sqlstate %, %); triagem preservada',
      new.id, sqlstate, sqlerrm;
  end;
  return null;
end;
$fn$;
revoke all on function public.tg_triagem_avisa_reprovacao() from public, anon, authenticated;
drop trigger if exists triagem_avisa_reprovacao on public.eventos_triagem;
create trigger triagem_avisa_reprovacao
  after update of data_fim on public.eventos_triagem
  for each row when (old.data_fim is null and new.data_fim is not null)
  execute function public.tg_triagem_avisa_reprovacao();

-- 4. Resolucao de Compras: corpo da 20270105250000 com a ocorrencia que nasceu na triagem -----------
create or replace function public.registrar_ocorrencia_resolvida(p_ids jsonb, p_dados jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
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
$fn$;
revoke all on function public.registrar_ocorrencia_resolvida(jsonb, jsonb) from public, anon, authenticated, service_role;


-- 5. Compras sem lote: corpo da 20270105230000, sem a compra que outro aviso ja transformou em lote ------
create or replace function public.compras_sem_lote()
returns table (evento_id uuid, numero text, fornecedor text, motivo text, recebido_em timestamptz)
language sql
stable
security definer
set search_path = ''
as $fn$
  select i.evento_id,
         nullif(btrim(i.dados ->> 'numero'), ''),
         coalesce(case when jsonb_typeof(i.dados -> 'fornecedor_nome') = 'string' then i.dados ->> 'fornecedor_nome' end,
                  case when jsonb_typeof(i.dados -> 'fornecedor') = 'string' then i.dados ->> 'fornecedor' end),
         case when e.erro like 'OC %' or e.erro like 'compra.emitida %' then e.erro end,
         i.recebido_em
    from public.evento_inbox i
    join public.evento_inbox_erros e on e.evento_id = i.evento_id
   where i.tipo = 'compra.emitida'
     and i.processado_em is null
     and e.resolvido_em is null
     and i.origem in ('supply', 'promo_supply')
     -- Outro aviso da mesma compra ja virou lote: a mercadoria esta sendo esperada.
     and not exists (select 1 from public.lotes l where l.supply_pedido_compra_id = i.ids ->> 'supply_pedido_compra_id')
     and public.effective_tenant_id() = public.default_tenant_id()
     and (public.has_role((select auth.uid()), 'admin'::public.app_role)
          or public.has_role((select auth.uid()), 'supervisor'::public.app_role))
   order by i.recebido_em desc
   limit 100;
$fn$;
revoke all on function public.compras_sem_lote() from public, anon;
grant execute on function public.compras_sem_lote() to authenticated;
