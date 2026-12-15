-- =============================================================================
-- Corrente "compra → recebimento → triagem ok → Finance", PR 4 (RB-101)
-- (anexo PLANO-CORRENTE-COMPRA-TRIAGEM do manual do ecossistema).
--
-- `concluir_triagem` passa a publicar `triagem.ok` v1 (contrato
-- `contratos/eventos/triagem.ok/v1.json` do kit promo-tarefas) pelo `eventos_publicar`
-- do barramento (20261221090000), montado a partir do gancho `triagem_evento_ok`
-- que já existe (RB-100) e dos ids do lote (20261221100000).
--
-- Regras:
--   * o contrato exige em `ids` só `supply_pedido_compra_id`, `champions_pedido_id`
--     e `champions_item_id` (+ `singu_fornecedor_id` opcional) e NÃO aceita outro
--     id ali (`additionalProperties: false`). Os ids internos do gancho (triagem,
--     lote, produto, pedido_compra, nf_entrada) vão para `dados`, que aceita extra;
--   * `dados.aprovado_em` = fim da triagem; `dados.quantidade_aprovada` = peças
--     aprovadas; `dados.lote` = número do lote;
--   * só publica quando o gancho publica: triagem concluída com quantidade
--     liberada > 0 (RB-100);
--   * lote sem os 3 ids obrigatórios (lote manual, lote antigo, OC do Design) NÃO
--     publica: a tentativa fica em `evento_publicacao_falha` com o motivo
--     `sem_ids:<quais>`, e a triagem conclui normalmente. Qualquer erro da
--     publicação também vira linha lá (`erro:<sqlstate>:<mensagem>`), nunca
--     derruba a conclusão;
--   * chave de negócio `triagem:<id da triagem>:v<repescagem + 1>`: termina em
--     `:v<n>` como o kit exige para `triagem.ok` (chaveNegocio.ts, TIPOS_COM_CICLO).
--     Cada repescagem é uma triagem nova e publica o seu evento;
--   * destinos: `finance` (libera a parcela `triagem_aprovada` da OC, consumidor
--     em Promo_Finance_V2 20261214100100_recebe_pagamento_solicitado.sql) e
--     `supply` (o registro de contratos do kit lista o Supply como destino);
--   * o `eventos-despachante` passa a rodar a cada minuto pelo pg_cron, no padrão
--     dos crons deste banco (header `x-cron-secret` lido do Vault `cron_secret`).
-- =============================================================================

-- 1. Montar e publicar o triagem.ok de uma triagem ----------------------------------
-- Devolve o evento_id publicado, ou null quando não publicou (sem gancho, lote sem
-- ids, erro). SECURITY DEFINER porque `eventos_publicar` é só do service_role; quem
-- chama é `concluir_triagem` (SECURITY INVOKER, sessão do operador).
CREATE OR REPLACE FUNCTION public.publicar_triagem_ok(p_triagem_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
DECLARE
  v_tenant  uuid;
  v_ev      jsonb;
  v_lote    record;
  v_chave   text;
  v_faltam  text[] := '{}';
  v_ids     jsonb;
  v_dados   jsonb;
  v_id      uuid;
BEGIN
  -- Guarda: usuário com sessão só publica triagem do próprio tenant. Sem sessão
  -- (service_role) segue; anon não tem EXECUTE (seção 4).
  SELECT t.tenant_id INTO v_tenant FROM public.eventos_triagem t WHERE t.id = p_triagem_id;
  IF auth.uid() IS NOT NULL AND v_tenant IS DISTINCT FROM public.effective_tenant_id() THEN
    RAISE EXCEPTION 'sem permissao para publicar esta triagem' USING ERRCODE = '42501';
  END IF;

  v_ev := public.triagem_evento_ok(p_triagem_id);
  IF v_ev IS NULL THEN
    RETURN NULL;                                       -- não concluída ou nada liberado
  END IF;

  SELECT l.numero_lote, l.supply_pedido_compra_id, l.champions_pedido_id,
         l.champions_item_id, l.singu_fornecedor_id, t.repescagem, t.data_fim, t.quantidade_aprovada
    INTO v_lote
    FROM public.eventos_triagem t
    LEFT JOIN public.lotes l ON l.id = t.lote_id
   WHERE t.id = p_triagem_id;

  v_chave := 'triagem:' || p_triagem_id::text || ':v' || (COALESCE(v_lote.repescagem, 0) + 1)::text;

  IF nullif(btrim(v_lote.supply_pedido_compra_id), '') IS NULL THEN v_faltam := v_faltam || 'supply_pedido_compra_id'::text; END IF;
  IF nullif(btrim(v_lote.champions_pedido_id), '') IS NULL THEN v_faltam := v_faltam || 'champions_pedido_id'::text; END IF;
  IF nullif(btrim(v_lote.champions_item_id), '') IS NULL THEN v_faltam := v_faltam || 'champions_item_id'::text; END IF;
  IF array_length(v_faltam, 1) IS NOT NULL THEN
    INSERT INTO public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    VALUES ('triagem.ok', v_chave, 'estoki', 'sem_ids:' || array_to_string(v_faltam, ','));
    RETURN NULL;
  END IF;

  BEGIN
    v_ids := jsonb_strip_nulls(jsonb_build_object(
      'supply_pedido_compra_id', v_lote.supply_pedido_compra_id,
      'champions_pedido_id', v_lote.champions_pedido_id,
      'champions_item_id', v_lote.champions_item_id,
      'singu_fornecedor_id', nullif(btrim(v_lote.singu_fornecedor_id), '')
    ));
    v_dados := COALESCE(v_ev -> 'dados', '{}'::jsonb)
      || COALESCE(v_ev -> 'ids', '{}'::jsonb)          -- ids internos do Estoki
      || jsonb_strip_nulls(jsonb_build_object(
           'aprovado_em', v_lote.data_fim,
           'quantidade_aprovada', COALESCE(v_lote.quantidade_aprovada, 0),
           'lote', nullif(btrim(v_lote.numero_lote), '')
         ));
    v_id := public.eventos_publicar('triagem.ok', COALESCE(v_ev ->> 'origem', 'estoki'), v_dados, v_ids, v_chave, 1);
  EXCEPTION WHEN others THEN
    INSERT INTO public.evento_publicacao_falha (tipo, chave_negocio, origem, motivo)
    VALUES ('triagem.ok', v_chave, 'estoki', left('erro:' || SQLSTATE || ':' || SQLERRM, 500));
    RETURN NULL;
  END;
  RETURN v_id;                                         -- null = sem destino ativo (o kit registra)
END
$fn$;

COMMENT ON FUNCTION public.publicar_triagem_ok(uuid) IS
  'RB-101: publica triagem.ok v1 a partir do gancho triagem_evento_ok e dos ids do lote. Lote sem ids registra em evento_publicacao_falha e nao publica.';

-- 2. concluir_triagem publica ao concluir --------------------------------------------
-- Corpo igual ao do RB-100 (baseline), com uma linha nova antes do RETURN: a
-- publicação. Ela nunca levanta exceção (seção 1), então não desfaz a conclusão.
CREATE OR REPLACE FUNCTION public.concluir_triagem(p_triagem_id uuid, p_quantidade_aprovada integer, p_quantidade_liberada integer DEFAULT NULL::integer, p_quantidade_recebida integer DEFAULT NULL::integer, p_grupos jsonb DEFAULT '[]'::jsonb, p_teste_funcional_ok boolean DEFAULT NULL::boolean, p_teste_funcional_obs text DEFAULT NULL::text, p_observacoes text DEFAULT NULL::text, p_checklist jsonb DEFAULT NULL::jsonb, p_amostragem jsonb DEFAULT NULL::jsonb) RETURNS jsonb
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
DECLARE
  v_triagem public.eventos_triagem%ROWTYPE;
  v_grupos jsonb := coalesce(p_grupos, '[]'::jsonb);
  v_reprovada integer;
  v_liberada integer;
  v_resultado text;
  v_grupo jsonb;
  v_n integer := 0;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'sem sessao' USING ERRCODE = '42501';
  END IF;

  -- A RLS de SELECT/UPDATE decide quem enxerga e quem conclui.
  SELECT * INTO v_triagem FROM public.eventos_triagem WHERE id = p_triagem_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'triagem % nao encontrada', p_triagem_id USING ERRCODE = 'P0002';
  END IF;
  IF v_triagem.data_fim IS NOT NULL THEN
    RAISE EXCEPTION 'triagem ja concluida' USING ERRCODE = '22023';
  END IF;
  -- Trava a linha; FOR UPDATE tambem passa pela policy de UPDATE (operador so na propria).
  PERFORM 1 FROM public.eventos_triagem WHERE id = p_triagem_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'sem permissao para concluir esta triagem' USING ERRCODE = '42501';
  END IF;

  IF jsonb_typeof(v_grupos) <> 'array' OR jsonb_array_length(v_grupos) > 4 THEN
    RAISE EXCEPTION 'no maximo 4 grupos de reprovacao' USING ERRCODE = '22023';
  END IF;
  IF p_quantidade_aprovada IS NULL OR p_quantidade_aprovada < 0 THEN
    RAISE EXCEPTION 'quantidade aprovada invalida' USING ERRCODE = '22023';
  END IF;

  SELECT coalesce(sum((g->>'quantidade')::integer), 0) INTO v_reprovada
    FROM jsonb_array_elements(v_grupos) g;

  IF p_quantidade_aprovada + v_reprovada = 0 THEN
    RAISE EXCEPTION 'informe as pecas aprovadas ou um grupo de reprovacao' USING ERRCODE = '22023';
  END IF;

  v_liberada := coalesce(p_quantidade_liberada, p_quantidade_aprovada);
  IF v_liberada < 0 OR v_liberada > p_quantidade_aprovada THEN
    RAISE EXCEPTION 'quantidade liberada (%) passa das aprovadas (%)', v_liberada, p_quantidade_aprovada
      USING ERRCODE = '22023';
  END IF;

  v_resultado := CASE
    WHEN v_reprovada = 0 THEN 'aprovado'
    WHEN p_quantidade_aprovada = 0 THEN 'reprovado'
    ELSE 'aprovado_parcial'
  END;

  FOR v_grupo IN SELECT * FROM jsonb_array_elements(v_grupos) LOOP
    v_n := v_n + 1;
    INSERT INTO public.triagem_reprovacoes
      (triagem_id, grupo, quantidade, motivo, destino, foto_url, observacao, tenant_id)
    VALUES (
      p_triagem_id, v_n, (v_grupo->>'quantidade')::integer, v_grupo->>'motivo',
      v_grupo->>'destino', nullif(v_grupo->>'foto_url', ''), nullif(v_grupo->>'observacao', ''),
      v_triagem.tenant_id
    );
  END LOOP;

  UPDATE public.eventos_triagem SET
    quantidade_recebida = coalesce(p_quantidade_recebida, quantidade_recebida),
    quantidade_aprovada = p_quantidade_aprovada,
    quantidade_reprovada = v_reprovada,
    quantidade_liberada = v_liberada,
    teste_funcional_ok = p_teste_funcional_ok,
    teste_funcional_obs = nullif(p_teste_funcional_obs, ''),
    observacoes = coalesce(p_observacoes, observacoes),
    resultado = v_resultado,
    -- Conserto sai dos proprios grupos (destino 'conserto'), sem parametro extra.
    quantidade_conserto = (
      SELECT coalesce(sum((g->>'quantidade')::integer), 0)
        FROM jsonb_array_elements(v_grupos) g
       WHERE g->>'destino' = 'conserto'
    ),
    checklist = coalesce(p_checklist, checklist),
    amostragem = coalesce(p_amostragem, amostragem),
    data_fim = now()
  WHERE id = p_triagem_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'sem permissao para concluir esta triagem' USING ERRCODE = '42501';
  END IF;

  -- RB-101: publica triagem.ok (lote sem ids registra o motivo e segue).
  PERFORM public.publicar_triagem_ok(p_triagem_id);

  RETURN jsonb_build_object(
    'resultado', v_resultado,
    'quantidade_aprovada', p_quantidade_aprovada,
    'quantidade_reprovada', v_reprovada,
    'quantidade_liberada', v_liberada,
    'evento', public.triagem_evento_ok(p_triagem_id)
  );
END
$$;



-- 3. Destinos do triagem.ok ----------------------------------------------------------
-- Linha que já existe fica como está (o dono pode ter desligado ou trocado a chave).
INSERT INTO public.evento_destinos (nome, url, tipos, segredo_env)
VALUES
  ('finance', 'https://bwwbeyolnnzppeuhgkcd.supabase.co/functions/v1/eventos-inbox', '{triagem.ok}', 'PROMO_EVENTOS_FINANCE'),
  ('supply',  'https://lmypcdfsrgfftzhxawao.supabase.co/functions/v1/eventos-inbox', '{triagem.ok}', 'PROMO_EVENTOS_SUPPLY')
ON CONFLICT (nome) DO NOTHING;

-- 4. Privilégios ---------------------------------------------------------------------
-- authenticated precisa de EXECUTE: concluir_triagem é SECURITY INVOKER e roda na
-- sessão do operador. A guarda do tenant está na 1ª linha; a chave de negócio faz a
-- 2ª chamada para a mesma triagem devolver o mesmo evento, sem duplicar.
REVOKE ALL ON FUNCTION public.publicar_triagem_ok(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.publicar_triagem_ok(uuid) TO authenticated, service_role;

-- 5. Cron do despachante (1 minuto) --------------------------------------------------
-- Sem ele nada esvazia a outbox. Mesmo padrão de 20261126120000_SEC_cron-header-x-cron-secret:
-- header `x-cron-secret` lido do Vault `cron_secret` em tempo de execução (o segredo
-- nunca fica em `cron.job.command`). O `eventos-despachante` compara com o env
-- `PROMO_EVENTOS_CRON_SECRET` da edge, que precisa ter o MESMO valor do `cron_secret`.
-- Banco sem pg_cron (teste descartável): só avisa. Com pg_cron e sem o segredo no
-- Vault: falha alto, para não deixar cron quebrado em silêncio.
do $cron$
declare
  v_jobid bigint;
begin
  if to_regnamespace('cron') is null or to_regnamespace('net') is null then
    raise notice 'pg_cron/pg_net ausentes: cron do eventos-despachante nao agendado';
    return;
  end if;
  if not exists (select 1 from vault.secrets where name = 'cron_secret') then
    raise exception 'vault.secrets.cron_secret ausente: rode o workflow edges-guarda-cron antes desta migration';
  end if;
  select jobid into v_jobid from cron.job where jobname = 'eventos-despachante-1min';
  if v_jobid is not null then
    perform cron.unschedule(v_jobid);
  end if;
  perform cron.schedule(
    'eventos-despachante-1min', '* * * * *',
    $job$select net.http_post(
      url := 'https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/eventos-despachante',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
      ),
      body := '{}',
      timeout_milliseconds := 60000
    );$job$
  );
end
$cron$;
