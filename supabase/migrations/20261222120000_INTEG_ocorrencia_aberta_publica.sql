-- =============================================================================
-- Corrente "divergência no recebimento → retenção do saldo do fornecedor" (RN-34)
-- Fecha o outro lado do evento `ocorrencia.aberta` v1 (contrato
-- `contratos/eventos/ocorrencia.aberta/v1.json` do kit promo-tarefas).
--
-- O Supply já tem o recebedor (PR #1233, migration 20261215103000): handler na
-- edge `eventos-inbox`, tabela `pedido_ocorrencias` e RPC
-- `registrar_ocorrencia_aberta`, que RETÉM a parcela `triagem_aprovada` da OC
-- enquanto a ocorrência estiver aberta. Faltava o emissor: este banco nunca
-- publicou o evento, então a retenção nunca acontecia — o saldo do fabricado
-- ficava só no comentário do código.
--
-- Esta camada cobre o caso que a 20261215120000 nao alcanca: a perda/avaria que o
-- operador registra em `ocorrencias_perda` DEPOIS da conferencia (lote ja
-- `conferido`, ou divergencia que apareceu no manuseio). A 20261215120000 publica
-- na transicao do lote para `divergencia`, com chave `ocorrencia:lote:<id>`; esta
-- usa chave `ocorrencia:<ocorrencia_id>` e `dados.ocorrencia_id` = a ocorrencia,
-- entao as duas correntes convivem no Supply sem se sobrescrever (a idempotencia
-- la e por `tenant+origem+ocorrencia_id`) e cada uma tem o seu motivo real.
--
-- Regras (mesmo padrão do `triagem.ok`, 20261221110000):
--   * nasce na mesma transação do fato: gatilho AFTER INSERT em
--     `ocorrencias_perda` chama `publicar_ocorrencia_aberta_da_ocorrencia(id)`;
--   * só publica ocorrência que casou com lote previsto e tem os ids da corrente
--     (`supply_pedido_compra_id` e `champions_item_id`, os obrigatórios do
--     contrato). Ocorrência de lote manual/antigo (sem ids) NÃO publica: a
--     tentativa fica em `evento_publicacao_falha` com o motivo `sem_ids:<quais>`;
--   * `dados.quantidade_divergente` = `quantidade` da ocorrência; `dados.motivo`
--     = tipo + zona + descrição, resumido; `dados.aberta_em` = `created_at`;
--     `dados.ocorrencia_id` = id da ocorrência aqui (o Supply usa como chave de
--     idempotência por `tenant+origem+ocorrencia_id`);
--   * chave de negócio `ocorrencia:<id>`: o mesmo fato publicado 2× vira um
--     evento só (`ocorrencia.aberta` não tem ciclo, ver chaveNegocio.ts);
--   * `dados` aceita campo extra (`additionalProperties: true`), então os ids
--     internos do Estoki (lote, triagem, produto) viajam ali sem quebrar o
--     contrato;
--   * qualquer erro da publicação vai para `evento_publicacao_falha` e NUNCA
--     derruba o registro da ocorrência pelo operador;
--   * a ocorrência é do `authenticated` (INSERT com RLS): o gatilho é
--     SECURITY DEFINER e valida o tenant da própria linha contra
--     `effective_tenant_id()` quando há sessão;
--   * destino: `supply` (o registro de destinos do kit lista o Supply como
--     consumidor de `ocorrencia.aberta`). O destino `supply` já existe com o
--     segredo PROMO_EVENTOS_SUPPLY desde 20261221110000; aqui ele passa a
--     assinar também este tipo.
-- =============================================================================

-- 1. Montar e publicar o ocorrencia.aberta de uma ocorrência ---------------------
-- Devolve o evento_id publicado, ou null quando não publicou (sem lote, sem ids,
-- sem destino, erro). SECURITY DEFINER porque `eventos_publicar` é só do
-- service_role e quem chama é a sessão do operador (INSERT em ocorrencias_perda).
CREATE OR REPLACE FUNCTION public.publicar_ocorrencia_aberta_da_ocorrencia(p_ocorrencia_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
DECLARE
  v_oc        record;
  v_tenant    uuid;
  v_chave     text;
  v_faltam    text[] := '{}';
  v_ids       jsonb;
  v_dados     jsonb;
  v_motivo    text;
  v_id        uuid;
BEGIN
  SELECT o.id, o.codigo, o.tipo, o.quantidade, o.zona_detectada, o.parecer,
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
    'quantidade_divergente', coalesce(v_oc.quantidade, 0),
    'motivo', coalesce(nullif(v_motivo, ''), 'divergencia no recebimento'),
    'aberta_em', v_oc.created_at,
    -- extras aceitos pelo contrato (additionalProperties: true)
    'codigo', v_oc.codigo,
    'lote', nullif(btrim(v_oc.numero_lote), ''),
    'lote_id', v_oc.lote_id::text,
    'produto_id', v_oc.produto_id::text,
    'valor_prejuizo', v_oc.valor_prejuizo
  ));

  BEGIN
    v_id := public.eventos_publicar('ocorrencia.aberta', 'estoki', v_dados, v_ids, v_chave, 1);
  EXCEPTION WHEN others THEN
    INSERT INTO public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    VALUES ('ocorrencia.aberta', v_chave, 'estoki', left('erro:' || SQLSTATE || ':' || SQLERRM, 500));
    RETURN NULL;
  END;
  RETURN v_id;                                         -- null = sem destino ativo (o kit registra)
END
$fn$;

COMMENT ON FUNCTION public.publicar_ocorrencia_aberta_da_ocorrencia(uuid) IS
  'RN-34: publica ocorrencia.aberta v1 a partir da ocorrencia e dos ids do lote previsto. Lote sem OC da corrente registra em evento_publicacao_falha e nao publica.';

-- 2. Gatilho: a ocorrência nasce e o evento sai na mesma transação --------------
CREATE OR REPLACE FUNCTION public.tg_ocorrencia_aberta_da_ocorrencia()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
BEGIN
  PERFORM public.publicar_ocorrencia_aberta_da_ocorrencia(NEW.id);
  RETURN NULL;
END
$fn$;

DROP TRIGGER IF EXISTS ocorrencia_aberta_da_ocorrencia ON public.ocorrencias_perda;
CREATE TRIGGER ocorrencia_aberta_da_ocorrencia
  AFTER INSERT ON public.ocorrencias_perda
  FOR EACH ROW EXECUTE FUNCTION public.tg_ocorrencia_aberta_da_ocorrencia();

-- 3. Destino: o Supply passa a assinar também `ocorrencia.aberta` ---------------
-- Linha que já existe mantém url/segredo (o dono pode ter trocado a chave); só
-- os tipos são somados.
INSERT INTO public.evento_destinos (nome, url, tipos, segredo_env)
VALUES
  ('supply', 'https://lmypcdfsrgfftzhxawao.supabase.co/functions/v1/eventos-inbox',
   '{ocorrencia.aberta}', 'PROMO_EVENTOS_SUPPLY')
ON CONFLICT (nome) DO UPDATE
  SET tipos = (
    SELECT array_agg(DISTINCT t ORDER BY t)
      FROM unnest(public.evento_destinos.tipos || EXCLUDED.tipos) AS t
  );

-- 4. Privilégios ----------------------------------------------------------------
-- authenticated NÃO executa nenhuma das duas: quem dispara é o gatilho (que roda
-- como o dono da função, SECURITY DEFINER).
REVOKE ALL ON FUNCTION public.publicar_ocorrencia_aberta_da_ocorrencia(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.publicar_ocorrencia_aberta_da_ocorrencia(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.tg_ocorrencia_aberta_da_ocorrencia() FROM PUBLIC, anon, authenticated;