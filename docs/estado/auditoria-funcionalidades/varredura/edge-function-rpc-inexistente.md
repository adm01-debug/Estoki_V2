# Edge Functions que chamam RPC inexistente

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 8 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 6.

### V1. cron-weekly lê activity_logs, chama RPC recalculate_weekly_stats e grava cron_logs — nada existe

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** A rotina semanal deleta de `activity_logs`, chama `recalculate_weekly_stats` e loga em `cron_logs`; nenhuma tabela/função existe nas migrations. A função é inteiramente inoperante. Sem agendamento nem chamador.
- **O que falta:**
  - Criar tabelas e função SQL (ou remover a edge) continua pendente
  - Sem agendamento
- **Evidência no HEAD:**
  - supabase/functions/cron-weekly/index.ts:32 `.from("activity_logs")`, :39 `supabase.rpc("recalculate_weekly_stats")`, :51 `.from("cron_logs")`
  - grep -rl 'activity_logs\\|recalculate_weekly_stats\\|cron_logs' em supabase/migrations/*.sql: nenhuma ocorrência
  - git log -- supabase/functions/cron-weekly/index.ts: só o bump 52b02f6

### V2. picking-confirm usa pick_list_items, pick_lists e RPC decrease_location_stock inexistentes

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Confirmação de picking atualiza `pick_list_items`, chama `decrease_location_stock` para baixar saldo e fecha `pick_lists`; nenhuma tabela/função existe. A confirmação de picking por esta função nunca baixa estoque. Sem chamador.
- **O que falta:**
  - Usar `pick_orders`/`eventos_picking` e a RPC existente `move_stock`/`transferir_estoque`
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/picking-confirm/index.ts:30,64 — ainda `.from("pick_list_items")`
  - supabase/functions/picking-confirm/index.ts:43 — ainda `await supabase.rpc("decrease_location_stock", {`
  - supabase/functions/picking-confirm/index.ts:72,78 — ainda `.from("pick_lists")`

### V3. check-reorder / reorder-check: reposição automática sem agendamento e quebrada

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** check-reorder chama RPC get_reorder_point (inexistente) e só é exercitada pelo SimulationPage aceitando 500. reorder-check usa supabase.raw (inexistente no v2), colunas current_stock/reorder_point inexistentes e grava em reorder_suggestions (inexistente). Nenhuma das duas tem agendamento.
- **O que falta:**
  - check-reorder segue sem cron.schedule/chamador de produção (só simulação)
  - o bug de passar o builder do RPC em check-reorder/index.ts:17 não foi corrigido, só deixou de importar
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:7-16 adiciona current_stock/reorder_point/reorder_quantity/safety_stock/avg_daily_sales/min_order_qty em products; :18-25 cria suppliers; :28-41 cria reorder_suggestions; :57-71 cria a RPC get_reorder_point — tudo que antes era 'inexistente' agora existe
  - supabase/migrations/20261121110000_EST01_reorder-check-cron.sql:11-17 agenda `cron.schedule('reorder-check-daily','30 6 * * *', ... reorder-check ...)` — reorder-check agora roda em produção todo dia, sobre tabelas/colunas reais
  - supabase/functions/reorder-check/index.ts:19-55 não usa mais `supabase.raw` (bug antigo); usa current_stock/reorder_point reais e grava em reorder_suggestions (existente)

### V4. check-reorder chama RPC get_reorder_point inexistente (e a usa como valor de filtro)

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A query usa `supabase.rpc("get_reorder_point")` como argumento de `.lte()`, função SQL que não existe em nenhuma migration (além de passar um QueryBuilder como valor, o que nunca funcionaria). O erro cai no fallback que ignora o ponto de pedido. É chamada pela tela de simulação admin e por `simulation-test`, que já aceitam status 500 — ou seja, o quebrado está normalizado.
- **O que falta:**
  - Linha 17 continua logicamente quebrada (RPC como valor de .lte), dependendo do catch/fallback para funcionar
  - Simulação ainda trata 500 como resultado esperado para essa função
- **Evidência no HEAD:**
  - supabase/functions/check-reorder/index.ts:17 — ainda `.lte("stock_quantity", supabase.rpc("get_reorder_point"))`, passando um QueryBuilder como valor do filtro (bug original não corrigido)
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:51-66 — RPC `get_reorder_point` agora existe (migration EST01, commit 79577c0, PR #138)
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:9 — coluna `products.reorder_point` agora existe (antes não existia)

### V5. move_stock usa ON CONFLICT (posicao_id, lote_id) sem constraint correspondente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A RPC grava estoque_posicao com ON CONFLICT (posicao_id, lote_id), mas a única unicidade declarada é UNIQUE(posicao_id, produto_id, lote_id). O Postgres rejeita ON CONFLICT sem índice único correspondente, então toda movimentação com destino falharia.
- **O que falta:**
  - move_stock (chamada por registrarEntrada quando há lote_id e por supabase/functions/stock-movement) continua com ON CONFLICT de 2 colunas sem unique index — a chamada ainda falharia com 42P10
  - Repro em Postgres descartável não foi refeita neste HEAD (tarefa restringiu acesso a banco; achado é por leitura estática do código, que está byte-idêntico ao já comprovado na auditoria anterior)
- **Evidência no HEAD:**
  - git diff 1412962 HEAD -- supabase/migrations/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql → sem diferença: arquivo idêntico ao commit da auditoria
  - supabase/migrations/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql:179 ainda ON CONFLICT (posicao_id, lote_id)
  - supabase/migrations/20261128100000_WMS_estoque_posicao_chave_upsert.sql:21-26 recria a UNIQUE em 3 colunas (posicao_id, produto_id, lote_id) com NULLS NOT DISTINCT — corrige o upsert direto de movimentacaoService.ts/usePutaway.ts, mas não toca na função move_stock, cujo ON CONFLICT continua em só 2 colunas, sem índice único correspondente

### V6. reports usa stock_balances, receiving_documents, shipments, lot_tracking e RPC get_inventory_summary — nada existe

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A função genérica de relatórios depende de 4 tabelas e 1 RPC que nenhuma migration cria; todos os relatórios (inventário, recebimento, expedição, lotes, dashboard) retornam erro/vazio. Não há chamador em `src/` (só chaves i18n). Agravante: a migration 20240117_inventory_count.sql referencia `lot_tracking(id)` como FK sem jamais criá-la, e 20240118_stock_reservations.sql faz `UPDATE stock_balances` dentro de função — ambas quebradas no apply.
- **O que falta:**
  - Sem chamador em src/ que invoque a função `reports`
- **Evidência no HEAD:**
  - supabase/functions/reports/index.ts (749 linhas, reescrito) — `grep -n "stock_balances\\|receiving_documents\\|lot_tracking\\|get_inventory_summary"` não retorna nada; cada relatório agora lê `produtos`, `estoque_posicao`, `lotes`, `stock_movements`, `shipments` (ex.: linha 158 `inventorySummary` usa `produtos`+`estoque_posicao`+`lotes`; linha 348 `shippingPerformance` usa `.from("shipments").sele
  - git show --no-patch 52fe7d7 → `fix(reports): relatorios usam tabelas que existem e de fato leem o WMS`; `git log --oneline -- supabase/functions/reports/index.ts` mostra esse commit como único desde 2026-11-20
  - grep -rn "invoke(\"reports\"\\|invoke('reports'\\|functions/v1/reports" src/ — nenhum resultado (só chaves i18n em src/i18n/locales/*.json, que não chamam a função)
