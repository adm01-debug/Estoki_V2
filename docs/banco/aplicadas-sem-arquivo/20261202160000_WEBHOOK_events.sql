-- Etapa E-028 do docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md: tabela de eventos de webhook de
-- ENTRADA (idempotencia + auditoria). Decisoes em docs/adr/0002-webhooks.md.
--
-- Estado medido em 02/12/2026, antes desta migration:
--   grep -rln "webhook_events" supabase/migrations/  -> vazio (a tabela nao existe no repo)
--   os 5 webhooks nao deduplicam e nenhum persiste o payload cru; webhook-handler/index.ts:84-90
--   insere em alertas_historico a CADA chamada, inclusive no retry da origem.
--
-- NAO aplicada em producao nesta sessao: aplicar DDL em producao e manual e e decisao do dono
-- (AGENTS.md, regra 8). Ensaiada num Postgres descartavel (ver relatorio da PR).
--
-- Esta migration e IDEMPOTENTE de proposito: o job "Replay das migrations (Postgres descartavel)"
-- do .github/workflows/qa.yml reexecuta a pasta inteira num banco vazio.

-- ---------------------------------------------------------------------------- tabela
CREATE TABLE IF NOT EXISTS public.webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Origem do evento: 'stripe', 'carrier', 'generico', 'interno'. Texto livre e nao enum porque
  -- origem nova (transportadora nova) nao pode exigir DDL.
  source text NOT NULL,
  -- Id do evento NO SISTEMA DE ORIGEM (event.id da Stripe, id do evento da transportadora).
  -- NULAVEL: origem que nao identifica o evento nao da como deduplicar. Ver o UNIQUE abaixo.
  external_id text,
  event_type text,
  -- Versao do contrato em que o payload CHEGOU (ADR 0002, decisao 6). Com default para nao
  -- quebrar insert antigo; sem CHECK para a v2 do E-054/E-055 nao precisar de ALTER TABLE.
  version text NOT NULL DEFAULT 'v1',
  -- Payload COMO CHEGOU, nao normalizado: normalizar destruiria a evidencia e faria o replay do
  -- E-043 reexecutar algo que nunca chegou.
  payload jsonb NOT NULL,
  -- Resultado da verificacao de assinatura. Nulavel para o caso em que nem houve verificacao.
  signature_valid boolean,
  status text NOT NULL DEFAULT 'recebido',
  erro text,
  tentativas integer NOT NULL DEFAULT 0,
  recebido_em timestamptz NOT NULL DEFAULT now(),
  processado_em timestamptz
);

-- Sem tenant_id, de proposito (ADR 0002, decisao 5). Medido: grep -rc tenant nos 5 index.ts dos
-- webhooks devolve 0 em todos. Webhook de entrada chega sem sessao e nenhuma origem identifica
-- tenant hoje; coluna que ninguem preenche e pior que coluna ausente. O isolamento aqui e por
-- papel (policy admin-only), nao por tenant.
COMMENT ON TABLE public.webhook_events IS
  'Eventos de webhook de ENTRADA: idempotencia por (source, external_id) e auditoria do payload cru. Escrita so por service_role; leitura so por admin. Ver docs/adr/0002-webhooks.md.';

-- CHECK e nao enum: ALTER TYPE ... ADD VALUE nao roda dentro de transacao em toda versao, e a
-- migration deste repo e append-only. Os 4 valores sao exatamente os que markProcessed escreve
-- ('recebido' e o estado inicial; 'ignorado' e o duplicado/no-op).
DO $$
BEGIN
  ALTER TABLE public.webhook_events
    ADD CONSTRAINT webhook_events_status_check
    CHECK (status IN ('recebido', 'processado', 'erro', 'ignorado'));
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN duplicate_table THEN NULL;
END $$;

-- ARMADILHA MEDIDA NESTA SESSAO: aqui NAO pode ser `UNIQUE NULLS NOT DISTINCT`. external_id e
-- nulavel; com NULLS NOT DISTINCT todos os eventos sem external_id da mesma origem seriam a MESMA
-- linha e o segundo INSERT abortaria com 23505 — a origem generica ficaria limitada a um evento
-- para sempre. UNIQUE normal (nulos DISTINTOS) e o correto: quem nao manda id nao e deduplicado,
-- e isso esta certo (ADR 0002, decisao 3).
DO $$
BEGIN
  ALTER TABLE public.webhook_events
    ADD CONSTRAINT webhook_events_source_external_id_key UNIQUE (source, external_id);
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN duplicate_table THEN NULL;
END $$;

-- Indices que o painel do E-042 consome: lista por origem na ordem de chegada, e filtro por
-- status (reprocessar o que falhou).
CREATE INDEX IF NOT EXISTS webhook_events_source_recebido_em_idx
  ON public.webhook_events (source, recebido_em DESC);
CREATE INDEX IF NOT EXISTS webhook_events_status_idx
  ON public.webhook_events (status);

-- ----------------------------------------------------------------- GRANT -> RLS -> POLICY
-- Ordem exigida pelo AGENTS.md. Escrita e so de service_role (as edges usam service_role e
-- bypassam RLS); authenticated so LE, e a policy filtra para admin.
REVOKE ALL ON public.webhook_events FROM anon;
GRANT SELECT ON public.webhook_events TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.webhook_events TO service_role;

ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

-- Admin-only. Sem policy para anon: tabela de auditoria com payload de terceiro nao e publica.
DO $$
BEGIN
  CREATE POLICY webhook_events_select_admin ON public.webhook_events
    FOR SELECT TO authenticated
    USING (public.has_role(auth.uid(), 'admin'::public.app_role));
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- RESTRICTIVE combina com AND: nega de fato mesmo que alguem recrie uma permissiva depois. Mesmo
-- padrao de 20261202132000_SEC_livro_razao_append_only.sql:38-44.
DO $$
BEGIN
  CREATE POLICY webhook_events_sem_escrita_de_usuario ON public.webhook_events
    AS RESTRICTIVE FOR ALL TO authenticated, anon
    USING (public.has_role(auth.uid(), 'admin'::public.app_role))
    WITH CHECK (false);
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ------------------------------------------------------- registro atomico (recordEvent)
-- Por que uma funcao e nao dois round-trips do Deno: dedup em duas etapas (select e depois
-- insert) tem janela de corrida — duas invocacoes simultaneas do mesmo evento passariam as duas
-- pelo select vazio e a segunda abortaria com 23505. Aqui o INSERT ... ON CONFLICT DO NOTHING
-- resolve no banco, e o conflito devolve o id da linha ORIGINAL sem sobrescrever payload nenhum.
--
-- SECURITY INVOKER (default), nao DEFINER: quem chama e service_role, que ja tem o INSERT. Nao
-- ha privilegio a emprestar, logo nao ha guarda de autorizacao a escrever. `SET search_path`
-- ainda assim, para a funcao nao depender do search_path do chamador.
CREATE OR REPLACE FUNCTION public.webhook_event_registrar(
  p_source text,
  p_external_id text,
  p_event_type text,
  p_version text,
  p_payload jsonb,
  p_signature_valid boolean
) RETURNS jsonb
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  v_id uuid;
  v_duplicado boolean := false;
BEGIN
  INSERT INTO public.webhook_events
    (source, external_id, event_type, version, payload, signature_valid)
  VALUES
    (p_source, p_external_id, p_event_type, COALESCE(p_version, 'v1'), p_payload, p_signature_valid)
  ON CONFLICT (source, external_id) DO NOTHING
  RETURNING id INTO v_id;

  -- v_id nulo significa conflito, e conflito so acontece com external_id NAO nulo (nulos sao
  -- distintos no UNIQUE). Logo este SELECT nunca precisa tratar `external_id IS NULL`.
  IF v_id IS NULL THEN
    SELECT id INTO v_id
      FROM public.webhook_events
     WHERE source = p_source AND external_id = p_external_id;
    v_duplicado := true;
  END IF;

  RETURN jsonb_build_object('id', v_id, 'duplicado', v_duplicado);
END $$;

REVOKE ALL ON FUNCTION public.webhook_event_registrar(text, text, text, text, jsonb, boolean)
  FROM PUBLIC;
REVOKE ALL ON FUNCTION public.webhook_event_registrar(text, text, text, text, jsonb, boolean)
  FROM anon;
GRANT EXECUTE ON FUNCTION public.webhook_event_registrar(text, text, text, text, jsonb, boolean)
  TO service_role;

-- ------------------------------------------------ marcacao atomica (markProcessed)
-- `tentativas = tentativas + 1` via PostgREST exigiria ler-e-escrever, com corrida entre o replay
-- do E-043 e a chamada original. Aqui o incremento e um UPDATE unico.
CREATE OR REPLACE FUNCTION public.webhook_event_marcar_processado(
  p_id uuid,
  p_status text,
  p_erro text
) RETURNS jsonb
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  v_linha public.webhook_events;
BEGIN
  UPDATE public.webhook_events
     SET status = p_status,
         erro = p_erro,
         processado_em = now(),
         tentativas = tentativas + 1
   WHERE id = p_id
  RETURNING * INTO v_linha;

  IF v_linha.id IS NULL THEN
    RETURN jsonb_build_object('id', NULL, 'encontrado', false);
  END IF;

  RETURN jsonb_build_object(
    'id', v_linha.id,
    'encontrado', true,
    'status', v_linha.status,
    'tentativas', v_linha.tentativas
  );
END $$;

REVOKE ALL ON FUNCTION public.webhook_event_marcar_processado(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.webhook_event_marcar_processado(uuid, text, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.webhook_event_marcar_processado(uuid, text, text) TO service_role;
