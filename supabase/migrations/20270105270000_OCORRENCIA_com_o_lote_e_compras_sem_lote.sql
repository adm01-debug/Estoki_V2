-- A ocorrencia registrada na tela leva o lote, e a lista de compras sem lote para de mostrar a que ja virou lote.
--
-- 1. `estoki_lote_id` vai tambem no aviso da ocorrencia registrada na tela, com o mesmo nome dos avisos da falta e da
--    triagem: e por ele que o Supply liga a ocorrencia ao lote, e a aprovacao de um lote nao serve ao aceite de outro.
-- 2. `compras_sem_lote`: corpo da 20270105230000, sem a compra que outro aviso ja transformou em lote.
--
-- Depende da 20270105260000. So troca o corpo de duas funcoes: nenhum dado muda. Idempotente.
-- Volta: estado-anterior-estoki/volta-ocorrencia-com-lote.sql (coordenacao).
set local lock_timeout = '5s';

-- 1. Ocorrencia registrada na tela: corpo da 20270105260000 -----------------------------------------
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

-- 2. Compras sem lote -------------------------------------------------------------------------------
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
