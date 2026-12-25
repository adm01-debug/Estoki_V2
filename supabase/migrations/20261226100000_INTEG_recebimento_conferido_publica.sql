-- =============================================================================
-- Evento 21 da Matriz: publicar `recebimento.conferido` v1 (Estoki -> Finance)
-- (contrato `contratos/eventos/recebimento.conferido/v1.json` do kit promo-tarefas)
--
-- O Finance ja mapeia este tipo para o gatilho `recebimento_conferido` (saldo da
-- compra de liso, REGRAS-PAGAMENTO-FORNECEDOR B1/D7), mas nada no Estoki o publicava:
-- a parcela do fornecedor de liso ficava esperando para sempre.
--
-- Regras:
--   * a OC pode ter varios lotes (um por item do Champions) e o Finance libera a
--     parcela da OC inteira no primeiro aviso. Entao o evento sai UMA vez, quando o
--     ultimo lote da OC fecha: todos `conferido` ou `cancelado`, com pelo menos um
--     `conferido`;
--   * lote em `divergencia` segura o aviso: o saldo fica retido enquanto houver
--     ocorrencia aberta (A4 / RN-34) e o Finance nao olha `com_divergencia`. Quando a
--     divergencia e resolvida e o lote vira `conferido`, o aviso sai;
--   * por isso `com_divergencia` vai sempre `false`;
--   * `ids.estoki_recebimento_id` = o lote que fechou a OC; chave de negocio
--     `recebimento:<lote>:conferido`, a do registro do kit;
--   * lote sem `supply_pedido_compra_id` (manual, antigo) nao tem OC para avisar e
--     nao gera rastro. Erro de publicacao vai para `evento_publicacao_falha` e nunca
--     derruba a conferencia;
--   * destino: so `finance`. O kit lista tambem o Supply, mas a `eventos-inbox` dele
--     recusa o tipo (`tipo_nao_suportado`): assinar agora so encheria a fila morta.
-- =============================================================================

create or replace function public.publicar_recebimento_conferido(p_lote_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_oc      text;
  v_tenant  uuid;
  v_pedidos text[];
  v_fechado boolean;
  v_volumes integer;
  v_quando  timestamptz;
  v_chave   text := 'recebimento:' || p_lote_id::text || ':conferido';
  v_id      uuid;
begin
  select nullif(btrim(l.supply_pedido_compra_id), ''), l.tenant_id into v_oc, v_tenant
    from public.lotes l where l.id = p_lote_id;
  if v_oc is null then
    return null;
  end if;

  -- Dois lotes da mesma OC conferidos ao mesmo tempo: sem a trava, cada transacao
  -- veria o outro ainda aberto e nenhuma avisaria.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('recebimento.conferido:' || v_oc, 0));

  select bool_and(l.status in ('conferido', 'cancelado')) and bool_or(l.status = 'conferido'),
         array_agg(distinct nullif(btrim(l.champions_pedido_id), ''))
           filter (where nullif(btrim(l.champions_pedido_id), '') is not null),
         case when bool_and(coalesce(jsonb_typeof(l.volumes_conferencia), '') = 'array')
                     filter (where l.status = 'conferido')
              then sum(jsonb_array_length(l.volumes_conferencia)) filter (where l.status = 'conferido') end,
         max(l.data_conferencia)
    into v_fechado, v_pedidos, v_volumes, v_quando
    from public.lotes l
   where l.supply_pedido_compra_id = v_oc and l.tenant_id = v_tenant;
  if v_fechado is not true then
    return null;
  end if;

  begin
    v_id := public.eventos_publicar(
      'recebimento.conferido', 'estoki',
      jsonb_strip_nulls(jsonb_build_object(
        'conferido_em', coalesce(v_quando, now()),
        'com_divergencia', false,
        'volumes_recebidos', v_volumes
      )),
      jsonb_strip_nulls(jsonb_build_object(
        'supply_pedido_compra_id', v_oc,
        'estoki_recebimento_id', p_lote_id::text,
        -- OC que junta itens de varios pedidos nao tem um pedido so para dizer.
        'champions_pedido_id', case when cardinality(v_pedidos) = 1 then v_pedidos[1] end
      )),
      v_chave, 1);
  exception when others then
    insert into public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    values ('recebimento.conferido', v_chave, 'estoki', left('erro:' || sqlstate || ':' || sqlerrm, 500));
    return null;
  end;
  return v_id;                                         -- null = sem destino ativo (o kit registra)
end
$fn$;

comment on function public.publicar_recebimento_conferido(uuid) is
  'Evento 21: publica recebimento.conferido v1 quando o ultimo lote da OC fecha sem divergencia. Libera o saldo do liso no Finance.';

revoke all on function public.publicar_recebimento_conferido(uuid) from public, anon, authenticated;
grant execute on function public.publicar_recebimento_conferido(uuid) to service_role;

create or replace function public.a3_publica_recebimento_conferido()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  begin
    perform public.publicar_recebimento_conferido(new.id);
  exception when others then
    raise warning 'recebimento.conferido do lote % falhou (sqlstate %, %); recebimento preservado',
      new.id, sqlstate, sqlerrm;
  end;
  return null;
end
$fn$;

revoke all on function public.a3_publica_recebimento_conferido() from public, anon, authenticated;

drop trigger if exists a3_publica_recebimento_conferido on public.lotes;
create trigger a3_publica_recebimento_conferido
  after update of status on public.lotes
  for each row
  when (new.status in ('conferido', 'cancelado') and old.status is distinct from new.status
        and new.supply_pedido_compra_id is not null)
  execute function public.a3_publica_recebimento_conferido();

-- Roteamento: o destino `finance` (criado em 20261221110000) passa a assinar o tipo.
-- So acrescenta; ativo, url e chave ficam como estao.
update public.evento_destinos
   set tipos = tipos || array['recebimento.conferido']::text[]
 where nome = 'finance'
   and not ('recebimento.conferido' = any (tipos));

-- Reversao (nao apaga evento):
--   drop trigger if exists a3_publica_recebimento_conferido on public.lotes;
--   drop function if exists public.a3_publica_recebimento_conferido();
--   drop function if exists public.publicar_recebimento_conferido(uuid);
--   update public.evento_destinos set tipos = array_remove(tipos, 'recebimento.conferido')
--    where nome = 'finance';
