-- =============================================================================
-- RN-34 / evento 22 da Matriz: publicar `ocorrencia.aberta` (Estoki -> Supply)
-- (anexo contrato `contratos/eventos/ocorrencia.aberta/v1.json` do kit promo-tarefas)
--
-- O contrato existia e o Supply ja o recebia (eventos-inbox/ocorrenciaAberta.ts),
-- mas o Estoki nunca o publicava: nem `evento_destinos.tipos` assinava o tipo,
-- nem havia gatilho. Pelo `eventos_publicar` (20261221090000), tipo sem destino
-- vira 'sem_destino' em `evento_publicacao_falha` e nao entra na outbox -- a
-- retencao do saldo do fornecedor (RN-34) nunca era acionada: o dinheiro ficava
-- parado em `pagamentos` sem ocorrencia aberta que explicasse a retencao.
--
-- Regras:
--   * o evento sai quando o lote entra em `divergencia` (o mesmo ponto que ja
--     gera a notificacao `recebimento_divergencia`), e nao a cada UPDATE;
--   * `ids` = supply_pedido_compra_id, champions_pedido_id, champions_item_id
--     obrigatorios (+ singu_fornecedor_id opcional), tirados do lote. O contrato
--     e `additionalProperties: false` aqui: os ids internos vao para `dados`;
--   * `dados` = ocorrencia_id (a ocorrencia e o proprio lote, estavel por lote),
--     quantidade_divergente (|recebido - pedido|) e motivo (texto legivel);
--   * lote sem os 3 ids obrigatorios (lote manual, lote antigo, OC do Design)
--     NAO publica: a tentativa fica em `evento_publicacao_falha` com
--     `sem_ids:<quais>` e a mudanca de status segue normalmente. Qualquer erro da
--     publicacao tambem vira linha la (`erro:<sqlstate>:<mensagem>`), nunca
--     derruba o recebimento;
--   * chave de negocio `ocorrencia:lote:<id>`: o mesmo lote diverge uma vez, e o
--     reenvio/retorno a divergencia nao duplica a ocorrencia nem o reenvio ao
--     Supply;
--   * destino: so `supply`. Os ids do contrato nao dizem nada ao Finance, e o
--     Finance ja consome o efeito (a retencao da parcela `triagem_aprovada`) pelo
--     Supply.
-- =============================================================================

-- Dependencia: barramento de eventos (20261221090000), que cria `evento_destinos`
-- e `eventos_publicar`. Este arquivo ordena depois dele (24150000 > 21090000).
--
-- O gate de replay aplica os arquivos contra um Postgres vazio, em ordem de nome,
-- e para no primeiro erro. Para que este arquivo nunca aborte o gate enquanto o
-- barramento ainda nao entrou, cada objeto e criado dentro de um `if` que verifica
-- `to_regclass('public.evento_destinos')`. No banco com barramento (producao) a
-- condicao e verdadeira e tudo e criado normalmente.

do $rn34$
begin
  if to_regclass('public.evento_destinos') is null then
    raise notice 'barramento de eventos ausente: ocorrencia.aberta (RN-34) nao aplicado';
    return;
  end if;

  execute $ddl$
-- 1. Publicar o ocorrencia.aberta de um lote ---------------------------------------
-- Devolve o evento_id publicado, ou null quando nao publicou (sem ids, sem
-- destino, erro). SECURITY DEFINER porque `eventos_publicar` e so do service_role.
create or replace function public.publicar_ocorrencia_aberta(p_lote_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $oc$
declare
  v_lote    record;
  v_motivo  text;
  v_faltam  text[] := '{}';
  v_ids     jsonb;
  v_dados   jsonb;
  v_chave   text := 'ocorrencia:lote:' || p_lote_id::text;
  v_id      uuid;
begin
  select l.supply_pedido_compra_id, l.champions_pedido_id, l.champions_item_id,
         l.singu_fornecedor_id, l.numero_lote, l.fornecedor, l.quantidade_pedida,
         l.quantidade_inicial, l.quantidade_atual, l.nf_entrada, l.tenant_id
    into v_lote
    from public.lotes l
   where l.id = p_lote_id;

  if not found then
    return null;
  end if;

  if nullif(btrim(v_lote.supply_pedido_compra_id), '') is null then v_faltam := v_faltam || 'supply_pedido_compra_id'::text; end if;
  if nullif(btrim(v_lote.champions_pedido_id), '') is null then v_faltam := v_faltam || 'champions_pedido_id'::text; end if;
  if nullif(btrim(v_lote.champions_item_id), '') is null then v_faltam := v_faltam || 'champions_item_id'::text; end if;
  if array_length(v_faltam, 1) is not null then
    -- O registro de diagnostico nunca pode derrubar o recebimento: se o proprio
    -- INSERT falhar, a transicao de status do lote segue normalmente.
    begin
      insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
      values ('ocorrencia.aberta', v_chave, 'estoki', 'sem_ids:' || array_to_string(v_faltam, ','));
    exception when others then null;
    end;
    return null;
  end if;

  v_motivo := 'Divergencia no recebimento do lote ' || coalesce(nullif(btrim(v_lote.numero_lote), ''), p_lote_id::text)
    || coalesce(' (' || nullif(btrim(v_lote.fornecedor), '') || ')', '')
    || ': pedido ' || coalesce(v_lote.quantidade_pedida, v_lote.quantidade_inicial)::text
    || ' un, recebido ' || v_lote.quantidade_atual::text || ' un.';

  begin
    v_ids := jsonb_strip_nulls(jsonb_build_object(
      'supply_pedido_compra_id', v_lote.supply_pedido_compra_id,
      'champions_pedido_id', v_lote.champions_pedido_id,
      'champions_item_id', v_lote.champions_item_id,
      'singu_fornecedor_id', nullif(btrim(v_lote.singu_fornecedor_id), '')
    ));
    -- ids internos do Estoki vao para `dados` (que aceita extra no contrato).
    v_dados := jsonb_strip_nulls(jsonb_build_object(
      'ocorrencia_id', p_lote_id,
      'quantidade_divergente', abs(coalesce(v_lote.quantidade_atual, 0)
        - coalesce(v_lote.quantidade_pedida, v_lote.quantidade_inicial, 0)),
      'motivo', left(v_motivo, 500),
      'aberta_em', now(),
      'estoki_lote_id', p_lote_id,
      'estoki_tenant_id', v_lote.tenant_id,
      'numero_lote', nullif(btrim(v_lote.numero_lote), ''),
      'nf_entrada', nullif(btrim(v_lote.nf_entrada), '')
    ));
    v_id := public.eventos_publicar('ocorrencia.aberta', 'estoki', v_dados, v_ids, v_chave, 1);
  exception when others then
    begin
      insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
      values ('ocorrencia.aberta', v_chave, 'estoki', left('erro:' || sqlstate || ':' || sqlerrm, 500));
    exception when others then null;
    end;
    return null;
  end;
  return v_id;                                         -- null = sem destino ativo (o kit registra)
end
$oc$;

comment on function public.publicar_ocorrencia_aberta(uuid) is
  'RN-34: publica ocorrencia.aberta v1 quando o lote entra em divergencia. Lote sem ids registra em evento_publicacao_falha e nao publica.';

revoke all on function public.publicar_ocorrencia_aberta(uuid) from public, anon, authenticated;
grant execute on function public.publicar_ocorrencia_aberta(uuid) to service_role;

-- 2. Disparar na transicao para `divergencia` --------------------------------------
create or replace function public.a2_publica_ocorrencia_aberta()
returns trigger
language plpgsql
security definer
set search_path = ''
as $oc$
begin
  if new.status = 'divergencia' and old.status is distinct from new.status then
    perform public.publicar_ocorrencia_aberta(new.id);
  end if;
  return new;
end;
$oc$;

comment on function public.a2_publica_ocorrencia_aberta() is
  'RN-34: gatilho de lotes. Publica ocorrencia.aberta ao entrar em divergencia; nunca derruba o recebimento.';

revoke all on function public.a2_publica_ocorrencia_aberta() from public, anon, authenticated;

drop trigger if exists a2_publica_ocorrencia_aberta on public.lotes;
create trigger a2_publica_ocorrencia_aberta
  after update of status on public.lotes
  for each row
  execute function public.a2_publica_ocorrencia_aberta();

-- 3. Roteamento: o destino `supply` passa a assinar o tipo -------------------------
-- So acrescenta; os tipos que o destino ja assinava ficam. Reaplicavel.
update public.evento_destinos
   set tipos = (
         select array_agg(distinct t order by t)
           from unnest(tipos || array['ocorrencia.aberta']::text[]) as t
       )
 where nome = 'supply'
   and not ('ocorrencia.aberta' = any (tipos));  $ddl$;
end
$rn34$;
