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
-- Nenhum lote muda sozinho: a migration nao atualiza linha nenhuma. O saldo continua entrando so na
-- conferencia (20270105100000). Nada e apagado. Idempotente. Depende da 20270105100000.
-- Volta: estado-anterior-estoki/volta-chegada.sql (coordenacao).
set local lock_timeout = '5s';

-- 1. Quem recebeu, quando, e de qual lote veio o resto ------------------------------------------
alter table public.lotes add column if not exists recebido_em timestamptz;
alter table public.lotes add column if not exists recebido_por uuid references auth.users(id);
alter table public.lotes add column if not exists lote_origem_id uuid references public.lotes(id);

comment on column public.lotes.recebido_em is
  'E356: momento em que a chegada foi registrada. `data_recebimento` nasce preenchida ate em lote so previsto.';
comment on column public.lotes.recebido_por is 'E356: quem registrou a chegada na doca.';
comment on column public.lotes.lote_origem_id is
  'E356: preenchido no lote que guarda o resto de uma chegada parcial; aponta para o primeiro lote da compra.';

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

-- 2. Registrar a chegada ------------------------------------------------------------------------
create or replace function public.registrar_chegada_lote(
  p_lote_id uuid,
  p_quantidade integer,
  p_volumes integer default null,
  p_nota text default null,
  p_resto_vem boolean default null,
  p_observacao text default null,
  p_avaria boolean default false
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
            'lote_resto_id', v_resto)));

  return jsonb_build_object('lote_id', v_lote.id, 'status', 'recebido',
                            'lote_resto_id', v_resto, 'lote_resto_numero', case when v_resto is not null then v_numero end,
                            'sem_nota', v_nota is null);
end;
$fn$;

comment on function public.registrar_chegada_lote(uuid, integer, integer, text, boolean, text, boolean) is
  'E356: registra a chegada do material na doca (aguardando ou em_transito -> recebido), inclusive parcial, sem nota e "nao vem mais". Nao mexe em saldo.';

revoke all on function public.registrar_chegada_lote(uuid, integer, integer, text, boolean, text, boolean) from public, anon;
grant execute on function public.registrar_chegada_lote(uuid, integer, integer, text, boolean, text, boolean) to authenticated;

-- 3. Triagem de chegada parcial nao diz "total" --------------------------------------------------
-- O aviso `triagem.ok` leva `liberacao` total ou parcial, e o pagamento do saldo depende disso. Com
-- parte da compra ainda por chegar, aprovar o que veio nao completa o item.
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
             -- E356: o item so esta completo quando nao ha outro lote da mesma compra por conferir.
             AND NOT EXISTS (
               SELECT 1 FROM public.lotes o
                WHERE o.supply_pedido_compra_id = l.supply_pedido_compra_id
                  AND o.champions_item_id = l.champions_item_id
                  AND o.produto_id = l.produto_id
                  AND o.id <> l.id AND o.status NOT IN ('conferido', 'cancelado'))
          THEN 'total' ELSE 'parcial' END,
      'quantidade_recebida', t.quantidade_recebida,
      'quantidade_aprovada', t.quantidade_aprovada,
      'quantidade_reprovada', t.quantidade_reprovada,
      'quantidade_liberada', t.quantidade_liberada,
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
