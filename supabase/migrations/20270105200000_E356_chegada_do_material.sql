-- E356 - CHEGADA DO MATERIAL: o lote `aguardando` ou `em_transito` passa a ter saida.
--
-- Toda compra emitida no Supply vira lote `aguardando`, e a conferencia so aceita lote `recebido`.
-- Nenhuma tela fazia a passagem: a compra parava ali.
--
-- `registrar_chegada_lote` e a passagem. Quem recebe na doca diz quantas pecas a nota traz, em
-- quantos volumes e o numero da nota, SEM ABRIR as caixas (quem abre e conta e a conferencia e a
-- triagem). Fica gravado quem, quando e o que.
--   * chegou tudo      -> o lote vira `recebido` e segue para a conferencia;
--   * chegou parte e o resto vem -> o lote fica com o que chegou e nasce outro, `aguardando`, com o
--                         que falta, da mesma compra. A compra so fecha quando o ultimo for conferido;
--   * chegou parte e o resto nao vem -> o lote segue com a quantidade comprada; a conferencia acusa
--                         a falta e o Supply e avisado pelo caminho que ja existe;
--   * nao veio nada e nao vem mais -> `divergencia` com contagem zero e motivo; o Supply e avisado
--                         da falta inteira. So supervisor ou administrador. Se chegar depois, a
--                         chegada pode ser registrada;
--   * veio sem nota    -> so supervisor ou administrador recebe, com motivo; a nota e informada depois.
--
-- Na mesma migration, tres acertos do recebimento: lote que ainda nao chegou nao e conferido; posicao
-- de outra filial e recusada; mercadoria em duas linhas da nota soma num lote so.
--
-- A mesma nota pode entrar por mais de um caminho, e cada um criava um lote: conferidos os dois, 100 pecas
-- viravam 200. Quando a nota e o produto ja tem lote, a tela mostra os dois lado a lado e pergunta; um
-- supervisor responde:
--   * e a mesma mercadoria -> vale o lote da compra, que tem o vinculo com o pedido; as pecas saem do lote
--     importado, ainda sem contagem, e quando nao sobra nada ele fica cancelado. Se o importado ja foi
--     contado, a mercadoria ja entrou: a compra fecha por ele, sem mexer no saldo, e ele ganha o vinculo;
--   * e outra parte da nota, ou outra nota de mesmo numero -> seguem os dois.
-- Nao e uma chave unica por nota e produto porque uma nota de 100 atende uma compra de 60 e outra de 40, e
-- em 27/12/2026 ja ha 9 notas com dois lotes do mesmo produto. A comparacao e a trava sao uma rotina so,
-- usada pela chegada, pela nota informada depois e pela importacao; Novo Recebimento e a tela de importar
-- perguntam antes de gravar. Respondeu por engano: o administrador reabre.
--
-- Nenhum lote muda sozinho: a migration nao atualiza linha nenhuma. O saldo continua entrando so na
-- conferencia (20270105100000). Nada e apagado. Idempotente. Depende da 20270105100000.
-- Volta: estado-anterior-estoki/volta-chegada.sql (coordenacao).
set local lock_timeout = '5s';

-- 1. Quem recebeu, quando, e de qual lote veio o resto ------------------------------------------
alter table public.lotes add column if not exists recebido_em timestamptz;
alter table public.lotes add column if not exists recebido_por uuid references auth.users(id);
alter table public.lotes add column if not exists lote_origem_id uuid references public.lotes(id);
alter table public.lotes add column if not exists nota_abatida integer;

comment on column public.lotes.recebido_em is
  'E356: momento em que a chegada foi registrada. `data_recebimento` nasce preenchida ate em lote so previsto.';
comment on column public.lotes.recebido_por is 'E356: quem registrou a chegada na doca.';
comment on column public.lotes.lote_origem_id is
  'E356: aponta para o primeiro lote da compra. Preenchido no resto de uma chegada parcial e no lote importado que fechou a compra.';

comment on column public.lotes.nota_abatida is
  'E356: no lote criado pela importacao da nota, quantas pecas sairam dele porque chegaram pela compra.';

create index if not exists idx_lotes_recebido_por on public.lotes (recebido_por);
create index if not exists idx_lotes_lote_origem_id on public.lotes (lote_origem_id);

-- Um item de compra nasce em um lote so (reenvio do mesmo aviso nao duplica). O resto de uma chegada
-- parcial e do mesmo item: fica fora da trava. Ela so e refeita se ainda estiver na forma antiga.
do $trava$
begin
  if exists (select 1 from pg_indexes
              where schemaname = 'public' and indexname = 'lotes_compra_item_produto_uidx'
                and indexdef not like '%lote_origem_id%') then
    drop index public.lotes_compra_item_produto_uidx;
  end if;
end
$trava$;
create unique index if not exists lotes_compra_item_produto_uidx
  on public.lotes (supply_pedido_compra_id, champions_item_id, produto_id)
  where supply_pedido_compra_id is not null and champions_item_id is not null and lote_origem_id is null;

-- O numero da nota, venha como vier: '000.970', '970/1', '970 serie 1' e 'serie 1 nota 970' sao a 970, e a
-- chave de 44 digitos do codigo de barras traz o numero nas posicoes 26 a 34.
create or replace function public.numero_da_nota(p_nota text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(ltrim(case
           when length(regexp_replace(coalesce(p_nota, ''), '[^0-9]', '', 'g')) = 44
             then substr(regexp_replace(p_nota, '[^0-9]', '', 'g'), 26, 9)
           else coalesce(
             substring(regexp_replace(replace(coalesce(p_nota, ''), '.', ''),
                                      '\m(s[eé]rie|ser|s)[[:space:]:-]*[0-9]+', '', 'gi') from '[0-9]+'),
             substring(replace(coalesce(p_nota, ''), '.', '') from '[0-9]+'))
         end, '0'), '')
$$;
revoke all on function public.numero_da_nota(text) from public, anon, authenticated, service_role;

-- Uma nota de cada vez por unidade: sem a trava, chegada e importacao no mesmo instante nao se enxergam e
-- nascem dois lotes.
create or replace function public.travar_nota(p_tenant uuid, p_nota text)
returns void
language sql
set search_path = ''
as $$
  select pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    'nota:' || coalesce(p_tenant::text, '') || ':' || public.numero_da_nota(p_nota), 0))
   where public.numero_da_nota(p_nota) is not null
$$;
revoke all on function public.travar_nota(uuid, text) from public, anon, authenticated, service_role;

-- O lote de uma compra que ainda nao chegou nao conta: nada entrou por ele. Partes da mesma compra tambem
-- nao: cada uma tem a sua quantidade. Devolve o que foi respondido, ou nulo se a nota nao tinha lote.
-- So as funcoes de recebimento a chamam.
create or replace function public.comparar_nota(
  p_lote public.lotes,
  p_nota text,
  p_quantidade integer,
  p_chefia boolean,
  p_mesma_mercadoria boolean
)
returns jsonb
language plpgsql
set search_path = ''
as $fn$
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
$fn$;
revoke all on function public.comparar_nota(public.lotes, text, integer, boolean, boolean)
  from public, anon, authenticated, service_role;

-- A nota importada ja foi contada, e a compra dela ainda espera: a mercadoria e a mesma. A compra fecha pelo lote
-- importado, que ganha o vinculo com ela; o saldo nao muda. O aviso de recebimento sai pelo caminho de sempre, e
-- o das triagens que ele ja teve sai agora, porque sem o vinculo nao podia. So as funcoes de recebimento a chamam.
create or replace function public.fechar_compra_pela_nota(
  p_lote public.lotes,
  p_existente uuid,
  p_nota text,
  p_resto_vem boolean,
  p_user uuid
)
returns jsonb
language plpgsql
set search_path = ''
as $fn$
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
$fn$;
revoke all on function public.fechar_compra_pela_nota(public.lotes, uuid, text, boolean, uuid)
  from public, anon, authenticated, service_role;

-- Para as telas que perguntam ANTES de gravar (Novo Recebimento e importar NF-e): os lotes que a nota ja tem,
-- e os que chegaram sem nota e ainda esperam o numero dela (sem_nota): pode ser esta mesma mercadoria.
create or replace function public.lotes_da_nota(p_nota text, p_produto_id uuid default null)
returns table (numero_lote text, fornecedor text, produto text, sku text, quantidade integer, situacao text, sem_nota boolean)
language sql
stable
security definer
set search_path = ''
as $fn$
  select l.numero_lote, l.fornecedor, p.nome, p.sku,
         coalesce(nullif(l.quantidade_inicial, 0), l.quantidade_pedida, 0), l.status::text, l.nf_entrada is null
    from public.lotes l
    join public.produtos p on p.id = l.produto_id
   where l.tenant_id = public.effective_tenant_id()
     and l.status <> 'cancelado'
     and (p_produto_id is null or l.produto_id = p_produto_id)
     and public.numero_da_nota(p_nota) is not null
     and (public.numero_da_nota(l.nf_entrada) = public.numero_da_nota(p_nota)
          or (l.nf_entrada is null and l.recebido_em is not null))
     and (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'supervisor')
          or public.has_role(auth.uid(), 'operador'))
     -- Lote importado nasce sem filial e aparece para todas. Administrador ve todas.
     and (l.warehouse_id is null or l.warehouse_id is not distinct from public.user_warehouse_id()
          or public.has_role(auth.uid(), 'admin'))
   order by (l.nf_entrada is null), l.created_at desc
   limit 50
$fn$;
comment on function public.lotes_da_nota(text, uuid) is
  'E356: lotes que ja tem esta nota, na filial de quem pergunta, para a tela perguntar antes de criar outro.';
revoke all on function public.lotes_da_nota(text, uuid) from public, anon;
grant execute on function public.lotes_da_nota(text, uuid) to authenticated;

-- 2. Registrar a chegada ------------------------------------------------------------------------
create or replace function public.registrar_chegada_lote(
  p_lote_id uuid,
  p_quantidade integer,
  p_volumes integer default null,
  p_nota text default null,
  p_resto_vem boolean default null,
  p_observacao text default null,
  p_avaria boolean default false,
  p_mesma_mercadoria boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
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
$fn$;

comment on function public.registrar_chegada_lote(uuid, integer, integer, text, boolean, text, boolean, boolean) is
  'E356: registra a chegada do material na doca (aguardando ou em_transito -> recebido), inclusive parcial, sem nota e "nao vem mais". Nao mexe em saldo.';

revoke all on function public.registrar_chegada_lote(uuid, integer, integer, text, boolean, text, boolean, boolean) from public, anon;
grant execute on function public.registrar_chegada_lote(uuid, integer, integer, text, boolean, text, boolean, boolean) to authenticated;

-- 2.3 Nota informada depois ----------------------------------------------------------------------
-- Material recebido sem nota: enquanto ela nao vem, alguem pode importa-la. Passa pela mesma comparacao.
create or replace function public.informar_nota_lote(
  p_lote_id uuid,
  p_nota text,
  p_mesma_mercadoria boolean default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_user   uuid := auth.uid();
  v_tenant uuid := public.effective_tenant_id();
  v_nota   text := nullif(btrim(coalesce(p_nota, '')), '');
  v_lote   public.lotes%rowtype;
  v_repetida jsonb;
begin
  -- SECURITY DEFINER nao passa por RLS: papel, unidade e filial sao conferidos aqui.
  if v_user is null or v_tenant is null
     or not (public.has_role(v_user, 'admin') or public.has_role(v_user, 'supervisor')) then
    raise exception 'Só supervisor ou administrador informa a nota' using errcode = '42501';
  end if;
  if public.numero_da_nota(v_nota) is null then
    raise exception 'Informe o número da nota' using errcode = '22023';
  end if;
  if length(regexp_replace(v_nota, '[^0-9]', '', 'g')) = 44 then
    v_nota := public.numero_da_nota(v_nota);
  end if;

  perform public.travar_nota(v_tenant, v_nota);
  select * into v_lote from public.lotes where id = p_lote_id for update;
  if not found or v_lote.tenant_id is distinct from v_tenant then
    raise exception 'Lote não encontrado' using errcode = 'P0002';
  end if;
  if v_lote.warehouse_id is not null
     and v_lote.warehouse_id is distinct from public.user_warehouse_id()
     and not public.has_role(v_user, 'admin') then
    raise exception 'Este lote é de outra filial' using errcode = '42501';
  end if;
  if v_lote.recebido_em is null or nullif(btrim(coalesce(v_lote.nf_entrada, '')), '') is not null then
    raise exception 'O lote % não está esperando a nota', v_lote.numero_lote using errcode = '23514';
  end if;

  v_repetida := public.comparar_nota(v_lote, v_nota, v_lote.quantidade_inicial, true, p_mesma_mercadoria);
  if v_repetida ->> 'resposta' = 'ja_entrou' then
    -- O que faltava desta compra ja esta no lote do resto.
    perform public.fechar_compra_pela_nota(v_lote, (v_repetida ->> 'lote_id')::uuid, public.numero_da_nota(v_nota),
                                           false, v_user);
    return;
  end if;
  update public.lotes set nf_entrada = v_nota where id = v_lote.id;
  insert into public.audit_log (user_id, action, entity_type, entity_id, entity_label, old_values, new_values, tenant_id)
  values (v_user, 'update', 'lote', v_lote.id::text, v_lote.numero_lote,
          jsonb_build_object('nf_entrada', null),
          jsonb_strip_nulls(jsonb_build_object('nf_entrada', v_nota, 'nota_repetida', v_repetida)), v_tenant);
end;
$fn$;

comment on function public.informar_nota_lote(uuid, text, boolean) is
  'E356: supervisor informa a nota do material recebido sem ela, comparando com a que ja foi importada.';
revoke all on function public.informar_nota_lote(uuid, text, boolean) from public, anon;
grant execute on function public.informar_nota_lote(uuid, text, boolean) to authenticated;

-- Gravar a nota direto na tabela pularia a comparacao. Dentro das funcoes acima o usuario do banco e o dono
-- delas; pela API e `authenticated`.
create or replace function public.lotes_nota_pela_funcao()
returns trigger
language plpgsql
set search_path = ''
as $fn$
begin
  if current_user in ('authenticated', 'anon') then
    raise exception 'A nota do lote % só muda pelo botão "Informar nota"', old.numero_lote using errcode = '42501';
  end if;
  return new;
end;
$fn$;
revoke all on function public.lotes_nota_pela_funcao() from public, anon, authenticated;

drop trigger if exists trg_lotes_nota_pela_funcao on public.lotes;
create trigger trg_lotes_nota_pela_funcao
  before update of nf_entrada on public.lotes
  for each row
  when (old.recebido_em is not null and old.nf_entrada is distinct from new.nf_entrada)
  execute function public.lotes_nota_pela_funcao();

-- 2.4 Confirmou por engano ------------------------------------------------------------------------
-- As pecas voltam ao lote importado, que volta a esperar conferencia. So administrador, com motivo. A nota
-- do lote da compra nao muda aqui: corrigi-la e outra decisao.
create or replace function public.reabrir_nota_importada(p_lote_id uuid, p_motivo text)
returns void
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_user   uuid := auth.uid();
  v_tenant uuid := public.effective_tenant_id();
  v_motivo text := nullif(btrim(coalesce(p_motivo, '')), '');
  v_lote   public.lotes%rowtype;
begin
  if v_user is null or v_tenant is null or not public.has_role(v_user, 'admin') then
    raise exception 'Só administrador reabre a nota importada' using errcode = '42501';
  end if;
  if v_motivo is null or length(v_motivo) < 5 then
    raise exception 'Escreva o motivo' using errcode = '22023';
  end if;
  select * into v_lote from public.lotes where id = p_lote_id for update;
  if not found or v_lote.tenant_id is distinct from v_tenant then
    raise exception 'Lote não encontrado' using errcode = 'P0002';
  end if;
  if coalesce(v_lote.nota_abatida, 0) = 0 then
    raise exception 'Nenhuma peça do lote % foi recebida pela compra', v_lote.numero_lote using errcode = '23514';
  end if;
  if v_lote.quantidade_conferida is not null or v_lote.status not in ('recebido', 'cancelado') then
    raise exception 'O lote % já está em conferência', v_lote.numero_lote using errcode = '23514';
  end if;

  update public.lotes
     set status = 'recebido',
         quantidade_inicial = v_lote.quantidade_inicial + v_lote.nota_abatida,
         quantidade_pedida  = v_lote.quantidade_inicial + v_lote.nota_abatida,
         nota_abatida = 0,
         observacoes_conferencia = concat_ws(' | ', nullif(observacoes_conferencia, ''), 'Reaberto: ' || left(v_motivo, 300))
   where id = v_lote.id;
  insert into public.audit_log (user_id, action, entity_type, entity_id, entity_label, old_values, new_values, tenant_id)
  values (v_user, 'reopen', 'lote', v_lote.id::text, v_lote.numero_lote,
          jsonb_build_object('status', v_lote.status, 'quantidade_inicial', v_lote.quantidade_inicial, 'nota_abatida', v_lote.nota_abatida),
          jsonb_build_object('status', 'recebido', 'quantidade_inicial', v_lote.quantidade_inicial + v_lote.nota_abatida,
                             'motivo', left(v_motivo, 500)), v_tenant);
end;
$fn$;

comment on function public.reabrir_nota_importada(uuid, text) is
  'E356: administrador devolve ao lote importado as pecas confirmadas por engano como da compra, com motivo.';
revoke all on function public.reabrir_nota_importada(uuid, text) from public, anon;
grant execute on function public.reabrir_nota_importada(uuid, text) to authenticated;

-- 3. Triagem de chegada parcial nao diz "total" --------------------------------------------------
-- O aviso `triagem.ok` leva `liberacao` total ou parcial, e o pagamento do saldo depende disso. Com
-- parte da compra por chegar, por conferir ou por triar, aprovar o que veio nao completa o item. As
-- quantidades continuam as do lote triado; quem recebe soma por lote. `lote_quantidade_liberada` e o que
-- esse lote ja liberou ao todo, contando a repescagem.
CREATE OR REPLACE FUNCTION public.triagem_evento_ok(p_triagem_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  SELECT jsonb_build_object(
    'tipo', 'triagem.ok',
    'origem', 'estoki',
    'chave_unica', 'triagem:' || t.id::text || ':ok',
    'ids', jsonb_strip_nulls(jsonb_build_object(
      'estoki_triagem_id', t.id,
      'estoki_lote_id', t.lote_id,
      'estoki_produto_id', t.produto_id,
      'pedido_compra', l.pedido_compra,
      'nf_entrada', l.nf_entrada
    )),
    'dados', jsonb_build_object(
      'resultado', t.resultado,
      'liberacao', CASE
        WHEN coalesce(t.quantidade_reprovada, 0) = 0
             AND t.quantidade_liberada = coalesce(t.quantidade_aprovada, 0)
             AND (t.quantidade_recebida IS NULL OR t.quantidade_liberada >= t.quantidade_recebida)
             -- E356: outro lote da mesma compra por conferir, ou conferido e nao liberado inteiro.
             AND NOT EXISTS (
               SELECT 1 FROM public.lotes o
                WHERE o.supply_pedido_compra_id = l.supply_pedido_compra_id
                  AND o.champions_item_id = l.champions_item_id
                  AND o.produto_id = l.produto_id
                  AND o.id <> l.id AND o.status <> 'cancelado'
                  AND (o.status <> 'conferido'
                       OR (SELECT coalesce(sum(x.quantidade_liberada), 0) FROM public.eventos_triagem x
                            WHERE x.lote_id = o.id AND x.data_fim IS NOT NULL)
                          < coalesce(o.quantidade_conferida, o.quantidade_inicial, 0)))
          THEN 'total' ELSE 'parcial' END,
      'quantidade_recebida', t.quantidade_recebida,
      'quantidade_aprovada', t.quantidade_aprovada,
      'quantidade_reprovada', t.quantidade_reprovada,
      'quantidade_liberada', t.quantidade_liberada,
      'lote_quantidade_liberada', (SELECT sum(x.quantidade_liberada) FROM public.eventos_triagem x
                                    WHERE x.lote_id = t.lote_id AND x.data_fim IS NOT NULL),
      'repescagem', t.repescagem,
      'triagem_origem_id', t.triagem_origem_id,
      'fornecedor', l.fornecedor,
      'concluida_em', t.data_fim
    )
  )
  FROM public.eventos_triagem t
  LEFT JOIN public.lotes l ON l.id = t.lote_id
  WHERE t.id = p_triagem_id
    AND t.data_fim IS NOT NULL
    AND coalesce(t.quantidade_liberada, 0) > 0
$function$;

-- 4. Conferencia: recusa lote que nao chegou e posicao de outra filial ---------------------------
-- Corpo da 20270105100000 com essas duas recusas.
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
  -- E356: o que nao chegou nao se conta. A chegada e que leva o lote a `recebido`.
  if v_lote.status in ('aguardando', 'em_transito') then
    raise exception 'O lote % ainda não chegou. Registre a chegada antes de conferir', v_lote.numero_lote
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
      -- Material de uma filial guardado na posicao de outra sumiria da busca das duas.
      if exists (select 1 from public.posicoes_estoque pe
                  where pe.id = v_posicao and pe.warehouse_id <> v_lote.warehouse_id) then
        raise exception 'A posição lida é de outra filial. Leia uma posição da filial do lote %', v_lote.numero_lote
          using errcode = '22023';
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

-- 5. Importar nota: a mesma mercadoria em duas linhas soma num lote so ---------------------------
-- Corpo da 20270105100000 com essa soma e com a resposta da tela quando a nota ja tem lote (mesma_nota):
--   * true: e a nota desses lotes -> cria so o que falta neles;
--   * false: e outra nota de mesmo numero, de outro fornecedor -> cria tudo, sem descontar;
--   * sem resposta (tela antiga): desconta o que ja chegou pela compra.
-- A mesma chave de acesso e sempre a mesma nota, responda o que responder.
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
  -- Uma entrada por produto da nota: {produto_id: {numero, qtd}}.
  v_lotes       jsonb := '{}'::jsonb;
  v_mesma       boolean := (p_payload->>'mesma_nota')::boolean;
  v_ja_entrou   boolean;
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

  PERFORM public.travar_nota(v_tenant, v_numero);
  v_ja_entrou := EXISTS (SELECT 1 FROM public.nfe_documents d WHERE d.access_key = v_access_key);
  IF v_mesma IS NOT NULL AND v_ja_entrou THEN
    v_mesma := true;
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

    -- A mesma mercadoria pode vir em duas linhas da nota: a quantidade do lote e a soma delas. Antes o
    -- lote nascia da primeira linha e as outras se perdiam.
    v_lotes := jsonb_set(v_lotes, ARRAY[v_produto_id::text], jsonb_build_object(
      'numero', coalesce(v_lotes -> v_produto_id::text ->> 'numero', v_numero_lote),
      'qtd', coalesce((v_lotes -> v_produto_id::text ->> 'qtd')::integer, 0) + v_qtd::integer));
  END LOOP;

  -- Regra de lote preservada do cliente: numero `${numero_nf}-${codigo}`, status 'recebido'. Reimportar
  -- a nota nao cria lote de novo. F291: quantidade_atual nasce 0, a conferencia e que da entrada.
  INSERT INTO public.lotes (
    produto_id, numero_lote, quantidade_inicial, quantidade_atual, quantidade_pedida,
    fornecedor, nf_entrada, status
  )
  -- O que ja tem lote com esta nota nao entra de novo: importa so o que sobra.
  SELECT e.produto_id::uuid, num.numero, n.qtd, 0, n.qtd,
         v_emitente, v_numero, 'recebido'::public.status_recebimento
    FROM jsonb_each(v_lotes) AS e(produto_id, lote)
   CROSS JOIN LATERAL (
     SELECT (e.lote ->> 'qtd')::integer - coalesce(sum(
              CASE WHEN r.recebido_em IS NULL
                   THEN coalesce(nullif(r.quantidade_inicial, 0), r.quantidade_pedida, 0)
                   ELSE r.quantidade_inicial END), 0)::integer AS qtd
       FROM public.lotes r
      WHERE r.produto_id = e.produto_id::uuid AND r.status <> 'cancelado'
        AND CASE WHEN v_mesma IS NULL THEN r.recebido_em IS NOT NULL ELSE v_mesma END
        AND public.numero_da_nota(r.nf_entrada) = public.numero_da_nota(v_numero)
        AND (v_tenant IS NULL OR r.tenant_id = v_tenant)
   ) n
   -- O numero do lote ja existe e ainda ha o que criar (outra nota de mesmo numero, ou a sobra desta): o
   -- lote ganha /2, /3. Reenviar a mesma chave de acesso nao cria outro.
   CROSS JOIN LATERAL (
     SELECT (e.lote ->> 'numero')
            || CASE WHEN v_mesma IS NOT NULL AND NOT v_ja_entrou AND count(*) > 0 THEN '/' || (count(*) + 1)::text ELSE '' END AS numero
       FROM public.lotes o
      WHERE o.produto_id = e.produto_id::uuid
        AND (o.numero_lote = e.lote ->> 'numero' OR starts_with(o.numero_lote, (e.lote ->> 'numero') || '/'))
        AND (v_tenant IS NULL OR o.tenant_id IS NULL OR o.tenant_id = v_tenant)
   ) num
   WHERE n.qtd > 0 AND NOT EXISTS (
     SELECT 1 FROM public.lotes l
      WHERE l.produto_id = e.produto_id::uuid
        AND l.numero_lote = num.numero
        AND (v_tenant IS NULL OR l.tenant_id IS NULL OR l.tenant_id = v_tenant)
   );

  RETURN v_nfe_id;
END;
$fn$;

-- 6. Falta que diminui: avisa de novo --------------------------------------------------------------
-- "Nao vem mais" avisa a falta inteira. Se depois chega parte, ou se a recontagem muda o numero, o aviso
-- novo leva a mesma ocorrencia com a falta certa; zero quer dizer que nao falta mais nada. Antes o segundo
-- aviso tinha a mesma chave do primeiro e nao saia. Corpo da 20270105100000 com essa mudanca.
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

-- O gatilho so chamava na passagem para `divergencia`. Chama tambem quando a contagem muda e quando o lote
-- fica certo depois de uma falta ja avisada.
create or replace function public.a2_publica_ocorrencia_aberta()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  -- O recebimento nao pode depender do barramento: sem este bloco, uma falha nos
  -- registros de `evento_publicacao_falha` (ou em `eventos_publicar`) desfaz o
  -- update do lote e ele nunca chega a `divergencia`.
  begin
    if new.status = 'divergencia'
       and (old.status is distinct from new.status
            or old.quantidade_conferida is distinct from new.quantidade_conferida) then
      perform public.publicar_ocorrencia_aberta(new.id);
    elsif new.status = 'conferido' and old.status is distinct from new.status
       and exists (select 1 from public.outbox o
                    where o.tipo = 'ocorrencia.aberta' and o.dados ->> 'estoki_lote_id' = new.id::text) then
      perform public.publicar_ocorrencia_aberta(new.id);
    end if;
  exception when others then
    raise warning 'RN-34: falha ao publicar ocorrencia.aberta do lote % (sqlstate %, %); recebimento preservado',
      new.id, sqlstate, sqlerrm;
  end;
  return new;
end;
$function$;
revoke all on function public.a2_publica_ocorrencia_aberta() from public, anon, authenticated;
