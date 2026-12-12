-- F723: Realtime — publica as tabelas operacionais que as telas assinam.
--
-- Em 07/12/2026 a publicacao `supabase_realtime` estava com 0 tabelas, mas 18 arquivos de `src/`
-- assinam `postgres_changes` (Dashboard Tempo Real, Kanban, Picking, Triagem, Recebimento,
-- Romaneios, Alertas). O canal assinava com sucesso (o selo "Conectado" acendia) e nenhum
-- evento chegava. Policies RLS (inclusive `tenant_isolation`) continuam valendo: o Realtime
-- entrega a linha so a quem poderia le-la.
--
-- Ficam FORA de proposito:
--  * notificacoes, trocas_devolucoes, ocorrencias_perda, custodia_transferencias — retiradas
--    do Realtime por migrations anteriores (20260404160621, 20260405111355);
--  * produtos — o sync do catalogo regrava milhares de linhas a cada 30 min (tempestade de eventos).
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'lotes', 'eventos_triagem', 'tarefas', 'posicoes_estoque', 'estoque_posicao',
    'alertas_historico', 'rastreamento_historico', 'eventos_picking',
    'metricas_operacionais', 'romaneios', 'romaneio_itens'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = t
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
    END IF;
  END LOOP;
END $$;
