-- INF: fecha as duas lacunas reais do baseline replicavel e registra no ledger as
-- migrations de branch cujo DDL ja esta aplicado em producao.
--
-- Medido em 19/12/2026 contra o projeto ookjbflsnoefnsixrspc:
--   1) `public.webhook_events` EXISTE em producao (RLS ligada, policy webhook_events_leitura_admin,
--      3 edges escrevem nela: stripe-webhook, carrier-webhooks, webhook-handler) mas NAO estava no
--      `00000000000000_baseline_public.sql` nem em `_history/`. Ambiente recriado do baseline
--      subiria sem a tabela e os tres webhooks quebrariam com PGRST205.
--   2) `idx_posicoes_mapa_ordem` EXISTE em producao (OcupacaoVisual.tsx ordena por
--      porta_palete, secao, nivel) mas o baseline nao o tem.
--
-- O bloco 3 registra no ledger as 39 versoes que vivem em branches, nao estao na main nem no
-- ledger, e cujo efeito foi conferido objeto por objeto em producao (pg_class, pg_constraint,
-- pg_policies, pg_proc, pg_trigger, information_schema.columns). Sem isso, qualquer `db push`
-- futuro tenta reexecuta-las e trava em CREATE POLICY / CREATE INDEX duplicado.
--
-- Idempotente: os blocos 1 e 2 usam IF NOT EXISTS / DO + duplicate_object, e o bloco 3 usa
-- NOT EXISTS. Rodar duas vezes nao muda nada.

-- =========================================================== 1. webhook_events (estado de producao)
CREATE TABLE IF NOT EXISTS public.webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  external_id text,
  event_type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.webhook_events IS
  'Eventos de webhook de ENTRADA: auditoria do payload cru e dedup por (source, external_id). Escrita so por service_role; leitura so por admin.';

CREATE INDEX IF NOT EXISTS idx_webhook_events_source_created
  ON public.webhook_events (source, created_at DESC);

-- Unico PARCIAL: so vale para quem manda external_id. UNIQUE normal com NULLS NOT DISTINCT
-- limitaria toda origem sem id a um evento para sempre.
CREATE UNIQUE INDEX IF NOT EXISTS webhook_events_source_external_id_key
  ON public.webhook_events (source, external_id) WHERE external_id IS NOT NULL;

ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.webhook_events FROM anon;
GRANT SELECT ON public.webhook_events TO authenticated;
GRANT ALL ON public.webhook_events TO service_role;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies
                  WHERE schemaname = 'public' AND tablename = 'webhook_events'
                    AND policyname = 'webhook_events_leitura_admin') THEN
    CREATE POLICY webhook_events_leitura_admin ON public.webhook_events
      FOR SELECT TO authenticated
      USING (public.has_role(auth.uid(), 'admin'::public.app_role));
  END IF;
END $$;

-- =========================================================== 2. indice do mapa de ocupacao
CREATE INDEX IF NOT EXISTS idx_posicoes_mapa_ordem
  ON public.posicoes_estoque (tenant_id, porta_palete, secao, nivel);

-- =========================================================== 3. ledger das 39 versoes de branch
INSERT INTO supabase_migrations.schema_migrations (version, name, statements)
SELECT t.version, t.name, ARRAY[]::text[]
  FROM (VALUES
    ('20261202160000', 'WEBHOOK_events'),
    ('20261211190000', 'PERF_indices_lotes_tarefas_204_215'),
    ('20261212080000', 'SEC_090_integration_logs_staff'),
    ('20261212082000', 'SEC_113_ajuste_solicitante_ve_proprio'),
    ('20261212083000', 'SEC_216_checks_quantidades'),
    ('20261212084000', 'SEC_234_242_romaneio_lote_unico_ativo'),
    ('20261212085000', 'SEC_259_suppliers_reorder_stock_papeis'),
    ('20261212086000', 'SEC_264_recebimentos_triagens_update'),
    ('20261212087000', 'SEC_266_cadastros_has_role'),
    ('20261212088000', 'SEC_270_shipments_papeis_delete'),
    ('20261212090000', 'SEC_produtos_ativo_e_fk_restrict_085_118'),
    ('20261212140000', 'SEC_trocas_update_supervisor_263'),
    ('20261212160000', 'SEC_grant_est01_por_policy_260'),
    ('20261212190000', 'QUAL_eventos_triagem_resultado_check_217'),
    ('20261212193000', 'SEC_revoga_escrita_anon_tabelas_262'),
    ('20261213140000', 'PERF_posicoes_estoque_mapa_ordem'),
    ('20261214001000', 'WMS242_lote_unico_romaneio_ativo'),
    ('20261214008000', 'SEC077_259_policies_legado'),
    ('20261214010000', 'ENUM_status_recebimento_alinhado'),
    ('20261214011000', 'FIX_audit_log_colunas_identidade'),
    ('20261214012000', 'FIX_colunas_ausentes_types_vs_repo'),
    ('20261214013000', 'WMS204_215_indices_kanban_produtividade'),
    ('20261214014000', 'FIX_documento_sem_codigo_obrigatorio'),
    ('20261214015000', 'SEC113_ajustes_solicitante_ve_proprio'),
    ('20261214016000', 'INT217_eventos_triagem_resultado_check'),
    ('20261214017000', 'CAT118_produtos_ativo_e_delete_admin'),
    ('20261214022000', 'SEC264_update_recebimentos_triagens'),
    ('20261214023000', 'SEC090_integration_logs_leitura_admin'),
    ('20261214024000', 'SEC266_policies_has_role'),
    ('20261214025000', 'SEC113_solicitante_ve_ajuste'),
    ('20261214026000', 'FIX_audit_log_colunas_e_cast'),
    ('20261214027000', 'ENUM_status_recebimento_alinhado'),
    ('20261214030000', 'INTEG216_order_items_quantidades'),
    ('20261214034000', 'SEC259_270_escrita_por_papel'),
    ('20261214035000', 'SEC266_has_role_cadastros'),
    ('20261214036000', 'SEC113_ajuste_solicitante_select'),
    ('20261214037000', 'AUDIT_fix_audit_sensitive_row_change'),
    ('20261214039000', 'FIX_lotes_colunas_status_conferencia'),
    ('20261215050000', 'F466b_audit_log_colunas_trigger')
  ) AS t(version, name)
 WHERE NOT EXISTS (
   SELECT 1 FROM supabase_migrations.schema_migrations m WHERE m.version = t.version
 );
