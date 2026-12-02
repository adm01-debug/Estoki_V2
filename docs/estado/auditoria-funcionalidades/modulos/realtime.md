# Realtime

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 0             | 5        | 4                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Dependência socket.io-client ^4.7.0 (WebSockets)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:896` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - socket.io-client continua ausente do package.json
  - websocket.ts e useWebSocket.ts continuam código morto
- **Evidência no HEAD:**
  - package.json: grep '"socket.io' sem resultado
  - src e supabase: grep 'socket.io' sem resultado
  - src/lib/websocket.ts e src/hooks/useWebSocket.ts: grep 'lib/websocket' e 'useWebSocket' só retorna o próprio hook — nenhum consumidor

### M2. Edge Function realtime-kpis (KPIs em Tempo Real)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:903` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Edge function realtime-kpis continua não existindo
  - kpi-calculator continua stub sem cálculo e sem chamador
- **Evidência no HEAD:**
  - ls supabase/functions \| grep -i kpi: só calculate-kpis e kpi-calculator, não existe realtime-kpis
  - supabase/functions/kpi-calculator/index.ts:17-25: ainda devolve só {success,function,timestamp,...params}, sem cálculo e sem leitura de tabela
  - calculate-kpis callers hoje: src/pages/admin/SimulationPage.tsx, supabase/functions/simulation-test/index.ts, supabase/functions/health-check/index.test.ts, .github/workflows/deploy-functions.yml (deploy, não chamador de app)

### M3. Edge Function realtime-updates (Realtime Updates)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:902` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Atualizações seguem via Supabase Realtime (postgres_changes) no cliente, sem edge function dedicada
- **Evidência no HEAD:**
  - ls supabase/functions não lista realtime-updates
  - src/features/analytics/hooks/useRealtimeKPIs.ts:69 usa 'kpi-realtime-updates' só como nome de canal do Supabase Realtime no cliente (.channel(...)), não uma edge function

### M4. Edge Function sse-stream (SSE Stream)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:905` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma edge function expõe text/event-stream
  - useSSE.ts continua código morto
- **Evidência no HEAD:**
  - ls supabase/functions não lista sse-stream
  - grep 'text/event-stream' em supabase/functions e src sem resultado
  - grep 'useSSE' em src: só o próprio src/hooks/useSSE.ts, sem consumidor

### M5. Broadcast postgres_changes para outras abas/usuários

- **Fonte:** `docs/ARCHITECTURE.md:111-113,122-124` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - queryKey divergente do doc (['estoque-posicoes'] vs ['estoque'])
  - tabelas escutadas por hooks não estão na publicação supabase_realtime (estado real em produção NÃO VERIFICADO)
  - canal de 'notificacoes' órfão após a tabela sair da publicação
- **Evidência no HEAD:**
  - src/features/inventory/hooks/useEstoque.ts:28-37 ainda invalida queryKey ['estoque-posicoes'], não ['estoque'] como diz docs/ARCHITECTURE.md:120,124
  - grep 'supabase_realtime ADD TABLE' em supabase/migrations/*.sql: estoque_posicao e lotes continuam de fora da publicação (só metricas_operacionais, posicoes_estoque, eventos_triagem, eventos_picking, tarefas, trocas_devolucoes -depois removida-, checkpoints_zona, ocorrencias_perda, custodia_transferencias -removidas em 20260404160621-)
  - supabase/migrations/20260405111355_b9deae89...sql:3 DROP TABLE public.notificacoes da publicação; src/hooks/useNotificationRealtime.ts:12-19 continua escutando 'notificacoes' (canal órfão)

### M6. Edge Function event-broadcast (Broadcast de Eventos)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:904` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Código ainda sem guarda de autorização e sem withLogging
  - Ainda sem chamador real em src/, outra edge ou migration
  - Estado em produção (se foi de fato removida) não é verificável neste checkout
- **Evidência no HEAD:**
  - supabase/functions/broadcast-event/index.ts (37-40): ainda usa service_role sem checar Authorization, canal é string livre; sem withLogging
  - grep 'broadcast-event' em src/supabase/.github/scripts: único hit é scripts/edge-functions/decisao-edges.json, não um chamador real de app
  - scripts/edge-functions/decisao-edges.json:229-232: registra decisão 'removido' para broadcast-event, 'sem guarda, nenhum chamador em src/', e afirma remoção de produção em 25/11/2026 (HTTP 404) — mas o arquivo-fonte ainda está no repo intacto (git log mostra só o bump de deps em 52b02f6 desde então)

### M7. Hook useRealtime que invalida queries

- **Fonte:** `docs/ARCHITECTURE.md:20,58-59` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - código morto: useRealtime.ts e lib/realtime.ts sem chamador
- **Evidência no HEAD:**
  - src/hooks/useRealtime.ts:6-31 ainda define useRealtime(table, queryKey); grep 'useRealtime(' e import de '@/hooks/useRealtime' em src/ não acham chamador fora da própria definição
  - src/lib/realtime.ts:4-17 createRealtimeChannel/removeChannel seguem sem nenhum import em src/ (grep 'lib/realtime' vazio)

### M8. Supabase Realtime

- **Fonte:** `README.md:32 \| README_PT.md:32` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - Algumas tabelas escutadas no front não aparecem confirmadas em ALTER PUBLICATION nesta checagem
  - Entrega de eventos em produção NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/migrations/20251216164246...sql:2-6 e 20260317202521...sql:99-101 ALTER PUBLICATION supabase_realtime ADD TABLE (várias tabelas)
  - src/features/analytics/hooks/useRealtimeKPIs.ts:71,81,90,95,110 .on('postgres_changes',...); usado em DashboardPage.tsx:12,44 e KPIsPage.tsx:17,81
  - src/hooks/useNotificationRealtime.ts:13,16 ainda escuta tabela 'notificacoes' via channel

### M9. Supabase Realtime via @supabase/supabase-js ^2.87.3

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:895` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Divergência publicação vs. listeners continua (notificacoes fora, lotes/alertas_historico/estoque_posicao nunca adicionadas)
  - Texto fixo fora de i18n persiste
  - Estado real da publicação em produção continua não verificável neste checkout (depende de pg_publication_tables)
- **Evidência no HEAD:**
  - supabase/migrations/20260405111355_b9deae89...sql:3 ainda remove notificacoes de supabase_realtime (ALTER PUBLICATION ... DROP TABLE public.notificacoes), nenhuma migration posterior a adiciona de volta
  - src/hooks/useNotificacoes.ts:139-140 ainda assina postgres_changes na tabela notificacoes (listener não dispara se a publicação não tiver a tabela)
  - grep 'ADD TABLE public.lotes/alertas_historico/estoque_posicao' em supabase/migrations: sem resultado — continuam assinadas (useRealtimeKPIs.ts:69, useNotificacoes.ts:148, RealtimeDashboardPage.tsx) sem estar na publicação
