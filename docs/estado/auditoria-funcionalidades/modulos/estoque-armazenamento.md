# Estoque e armazenamento

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 23            | 33       | 4                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge function stock-snapshot (Snapshot de Estoque)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:229` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma lógica de snapshot, nenhuma tabela de snapshot, sem chamador ou cron
- **Evidência no HEAD:**
  - supabase/functions/stock-snapshot/index.ts: continua não existindo
  - supabase/functions/inventory-snapshot/index.ts:4-29 continua stub de eco idêntico ao estado antigo
  - grep 'inventory-snapshot' em src/supabase-functions/.github: sem chamador e sem cron

### M2. Stories Storybook (PosicaoCard, PosicaoGrid, NovaPosicaoDialog, PosicaoDetalhesDialog, WarehouseMap, LocationPicker)

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:140,144` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma *.stories.tsx para os componentes citados (PosicaoCard, PosicaoGrid, NovaPosicaoDialog, PosicaoDetalhesDialog, WarehouseMap, LocationPicker)
  - Sem .storybook/ (main/preview)
  - Dependências com majors incompatíveis entre addon-essentials e @storybook/react
  - Nenhum workflow de CI roda build-storybook
- **Evidência no HEAD:**
  - `find . -name "*.stories.tsx" -not -path "./node_modules/*"` no HEAD 37217c6 não retorna nenhum arquivo
  - Diretório .storybook/ não existe no HEAD
  - package.json:26-27 ainda tem scripts 'storybook'/'build-storybook'; package.json:186-187 ainda declara @storybook/addon-essentials ^8.6.14 e @storybook/react ^10.6.0 (majors incompatíveis), sem binário instalado

### M3. inventory-reserve usa inventory_reservations inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:161` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela inventory_reservations nunca foi criada
  - Nenhuma reserva real de estoque ocorre
  - Sem chamador em produção, só teste de contrato
- **Evidência no HEAD:**
  - supabase/functions/inventory-reserve/index.ts:27-37 ainda insere em .from("inventory_reservations") com .catch(console.error) e responde success:true (:39-45) mesmo se o insert falhar
  - grep por 'inventory_reservations' em supabase/migrations/: zero ocorrências — tabela continua inexistente
  - Único arquivo que cita a função é supabase/functions/inventory-reserve/contract.test.ts — sem chamador real em src/ ou outra edge

### M4. transfer-stock usa location_stock, stock_transfers inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:180` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - location_stock e stock_transfers continuam inexistentes: a função quebra em runtime
  - Não atômica: débito, crédito e registro em chamadas separadas
  - Sem withLogging; validação genérica (GenericPayloadSchema) e uso de __raw
  - Sem chamador real (apenas em teste)
- **Evidência no HEAD:**
  - supabase/functions/transfer-stock/index.ts:17,25,29,36,41 ainda usa .from("location_stock"); :45 .from("stock_transfers") — arquivo idêntico ao da auditoria antiga
  - `grep -rln 'CREATE TABLE.*location_stock\\|CREATE TABLE.*stock_transfers' supabase/migrations/` retorna vazio: tabelas continuam inexistentes
  - supabase/functions/transfer-stock/index.ts:8-10 ainda usa __raw + GenericPayloadSchema; :11 userId lido do corpo; :12-15 service_role; sem withLogging

### M5. Curva ABC — classes A (80%), B (15%, acumulado 95%) e C (5%)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:249-251` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Classificação final ainda mistura critério de giro com critério de valor, fora do padrão 80/15/5 estrito
  - peso_unitario continua como proxy de preço, não um valor real de movimento
  - useABCAnalysis.ts (hook antigo) continua código morto
  - Página ainda não renderiza estado de erro do hook (embora o hook agora exponha 'error', não utilizado)
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useCurvaABC.ts:89-90 — comentário e código idênticos: 'Sem coluna de valor no schema: usa peso_unitario como proxy de valor unitário'
  - mesmo arquivo:130-152 — percentual_acumulado <=80/<=95 (linhas 130-136) ainda é sobrescrito por giro_mensal>100 (linha 138) promovendo a classe final para A mesmo fora do corte de valor (linhas 146-152), quebrando a divisão 80/15/5 tal como antes
  - src/hooks/useABCAnalysis.ts (hook separado) continua sem nenhum consumidor em src/ (grep = 0)

### M6. Edge function abc-analysis (Análise ABC)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:233` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - sem chamador de produto, só smoke test
  - teste de contrato desalinhado com o shape de resposta atual
- **Evidência no HEAD:**
  - supabase/functions/abc-analysis/index.ts:1-127 — deixou de ser stub de eco: agora exige sessão (exigirSessao, linha 25-26), exige POST (linha 27), valida com Zod (CortesSchema, linhas 10-13, 32), consulta lotes/produtos reais (linhas 41-54), calcula valor acumulado e classifica A/B/C pelos cortes 80/95 (linhas 84-99), tem try/catch com erroInterno (linha 124-125)
  - commit 602f804 (PR #366) 'feat(edges): envelope de erro 422 unico + 20 stubs executando regra de negocio real' — introduziu essa lógica
  - grep 'abc-analysis' em supabase/functions/*/index.ts (fora da própria pasta) = só supabase/functions/simulation-test/index.ts:30 (smoke test), confirmando que ainda não há chamador de produto

### M7. Edge function check-reorder-point (Verificação Ponto de Pedido)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:234` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - nome documentado check-reorder-point não existe (é check-reorder/reorder-check)
  - bug do rpc() como filtro não corrigido, só funciona via fallback
  - sem Zod e sem withLogging
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:6-16 adiciona reorder_point/reorder_quantity/safety_stock/avg_daily_sales/min_order_qty em products (ALTER TABLE aditivo)
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:29-43 CREATE TABLE reorder_suggestions (com RLS/GRANT em :93/:98-99); :57-72 CREATE FUNCTION get_reorder_point(uuid)
  - supabase/migrations/20261121110000_EST01_reorder-check-cron.sql:9-15 e 20261126190000_PERF_cron_timeout_pgnet.sql:46-61 cron.schedule('reorder-check-daily','30 6 * * *') chamando /functions/v1/reorder-check com x-cron-secret

### M8. Edge function safety-stock-calc (Estoque de Segurança)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:235` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - função ainda sem chamador de produto (nenhuma tela, hook ou cron)
  - sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/safety-stock/index.ts:17-117 deixou de ser stub de eco: agora valida com SafetyStockSchema (Zod, :17-21), lê produtos/estoque_posicao reais (:51-67) e calcula estoque de segurança/ponto de pedido por produto (:69-97)
  - src/hooks/useSafetyStock.ts não existe mais no HEAD (removido no commit beb469c '#235' — git log --diff-filter=D confirma a deleção); logo a cadeia morta 'hardcode 10 + sem consumidor' descrita na auditoria antiga não existe mais
  - grep 'safety-stock' em src/**: nenhum resultado — a função safety-stock continua sem chamador real (nem hook, nem UI, nem cron)

### M9. Edge function stock-adjust (Ajuste de Estoque)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:228` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela ajustes_inventario não criada em nenhuma migration
  - Auth comentada, sem withLogging, sem chamador
  - inventory-batch-adjust continua stub
- **Evidência no HEAD:**
  - supabase/functions/stock-adjust/index.ts: continua não existindo; equivalentes adjust-inventory e inventory-batch-adjust
  - supabase/functions/adjust-inventory/index.ts:22-24 checagem de auth continua comentada; :67 continua gravando em 'ajustes_inventario'
  - grep 'create table.*ajustes_inventario' em supabase/migrations/: sem resultado — tabela continua inexistente

### M10. Edge function stock-movement (Movimentação Geral)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:232` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - contract test valida esquema diferente do usado pela edge real
  - sem withLogging
  - sem chamador de produção (só batch-import, também sem chamador)
- **Evidência no HEAD:**
  - commit HEAD 37217c6 (#368) reescreveu supabase/functions/stock-movement/index.ts (523 linhas alteradas) para usar tabelas reais de produção: estoque_posicao, rastreamento_historico, lotes (via RPC move_stock), produtos, stock_alerts — comentário em :16-27 explica a migração saindo de stock_balances/stock_reservations/notifications (inexistentes)
  - stock-movement/index.ts:174 valida com StockMovementActionSchema (schema específico, não mais genérico) — definido em supabase/functions/_shared/schemas.ts:808
  - A action 'reserve_stock' (que dependia de stock_balances) foi removida: switch em :185-300 só tem create_movement/get_balance/get_movements — a lacuna antiga sobre stock_balances deixou de existir porque a ação não existe mais

### M11. Edge function stock-reconcile (Reconciliação)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:230` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Função ainda é stub sem lógica de reconciliação
  - Sem withLogging, sem chamador
- **Evidência no HEAD:**
  - supabase/functions/stock-reconcile/index.ts: continua não existindo; inventory-reconcile/index.ts:4-29 continua stub de eco idêntico (cria client service_role em :13-16 e não usa)
  - grep 'inventory-reconcile' em src/supabase-functions/.github: sem chamador

### M12. Edge function stock-release (Liberação de Estoque)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:226` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ambas funções continuam stub, sem liberar reserva de fato
  - Sem withLogging, sem chamador
- **Evidência no HEAD:**
  - supabase/functions/stock-release/index.ts: continua não existindo
  - supabase/functions/release-stock/index.ts:4-29 continua stub de eco (GenericPayloadSchema)
  - supabase/functions/inventory-release/index.ts:4-29 continua stub de eco (InventoryReleaseSchema)

### M13. Edge function stock-reserve (Reserva de Estoque)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:225` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela inventory_reservations não criada
  - reserve-stock continua stub; inventory-reserve só grava log de tentativa, sem reservar de fato
  - Sem withLogging, sem chamador de produto
- **Evidência no HEAD:**
  - supabase/functions/stock-reserve/index.ts: continua não existindo
  - supabase/functions/reserve-stock/index.ts:4-29 continua stub de eco
  - supabase/functions/inventory-reserve/index.ts:27-40 continua gravando em inventory_reservations; grep 'create table.*inventory_reservations' em supabase/migrations/: sem resultado (tabela continua inexistente)

### M14. Edge function stock-transfer (Transferência de Estoque)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:227` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - inventory-transfer continua sem chamador de produto, mesmo com RPC real
  - transfer-stock continua dependendo de tabelas inexistentes (location_stock, stock_transfers)
  - Sem withLogging nas duas funções
- **Evidência no HEAD:**
  - supabase/functions/stock-transfer/index.ts: continua não existindo
  - supabase/functions/inventory-transfer/index.ts:17 repassa Authorization; :35-41 chama RPC transferir_estoque — RPC com lógica real confirmada em supabase/migrations/20260519174315_f285d96c-116e-4423-86f2-06005b023329.sql:1-45 (bloqueio FOR UPDATE, decremento/incremento em estoque_posicao, insert em movimentacoes_estoque)
  - grep 'inventory-transfer' em src/.github: sem chamador — nenhuma tela ou serviço invoca essa edge function (a RPC existe e funciona, mas não é chamada por ela em produção via UI)

### M15. Edge function stock-valuation (Valoração de Estoque)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:231` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - products ainda não tem colunas cost/price usadas por report-valuation
  - inventory-valuation continua stub
  - Sem chamador em nenhuma das duas
- **Evidência no HEAD:**
  - supabase/functions/stock-valuation/index.ts: continua não existindo
  - supabase/functions/inventory-valuation/index.ts:4-29 continua stub de eco
  - supabase/functions/report-valuation/index.ts:11-14 continua selecionando products.cost e products.price sem schema Zod (grep 'Schema' vazio no arquivo)

### M16. Leitura autenticada via useQuery(['estoque', filtros])

- **Fonte:** `docs/ARCHITECTURE.md:75-79` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Key real não inclui filtros; getAll() não recebe filtros server-side
- **Evidência no HEAD:**
  - src/features/inventory/hooks/useEstoque.ts:48-56 useQuery<PosicaoEstoque[]> com queryKey: ["estoque-posicoes"] (sem filtros na key) e queryFn: () => inventoryService.getAll() (sem argumentos)
  - docs/ARCHITECTURE.md:76 ainda cita useQuery(['estoque', filtros])

### M17. Mapa de rack de 120 posições

- **Fonte:** `docs/agentes/regras-dominio.md:10-11 \| README.md:20 \| README_PT.md:20` · **Declarado:** afirmado_existente (README) / ausente_declarado (regras-dominio: NÃO VERIFICADO) · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Número 120 continua sem respaldo no seed (76 posições reais)
  - Quantidade real em produção não verificada (não consultei banco, proibido nesta tarefa)
- **Evidência no HEAD:**
  - src/pages/OcupacaoVisual.tsx:14 importa RackView de src/components/ocupacao/RackView.tsx, rota /ocupacao (src/routes/wmsRoutes.tsx), query em posicoes_estoque sem limite fixo (OcupacaoVisual.tsx:36-45)
  - Único seed: supabase/migrations/20260512191304_f45b7ac0-...sql — 3 porta-paletes × 5 seções × 4 níveis = 60 + 16 boxes = 76 posições, não 120
  - README.md:20 'Storage \| 120-position rack map...' e README_PT.md:20 'Mapa de 120 posições...' ainda citam 120

### M18. Movimentação de estoque sem dados: stock_movements, lot_movements

- **Fonte:** `docs/estado/EVIDENCIAS.md:39-46` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Sem GRANT explícito às duas tabelas
  - Fluxo real da UI continua gravando em rastreamento_historico, não em stock_movements/lot_movements
  - Novo elo batch-import→stock-movement não resolve, pois batch-import é código morto (sem chamador)
- **Evidência no HEAD:**
  - Tabelas existem: supabase/migrations/20260522135907_d6535911-...sql:83 stock_movements, :95 lot_movements; RLS habilitado :126-127
  - Nenhum GRANT explícito a stock_movements/lot_movements em nenhuma migration (grep 'GRANT.*stock_movements\|lot_movements': zero)
  - movimentacaoService.ts:16,101,120,155 continua gravando/lendo rastreamento_historico, não essas tabelas

### M19. Putaway sem dados: putaway_orders

- **Fonte:** `docs/estado/EVIDENCIAS.md:39-45` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Frontend real continua usando 'tarefas', não putaway_orders
  - Sem GRANT explícito à tabela
- **Evidência no HEAD:**
  - putaway_orders criada em supabase/migrations/20260522135907_d6535911-...sql:112, RLS :129; policies em 20260619150429_bd079333-...sql e refeitas em 20261122134000_WMS9_fase2_tenant_isolation.sql
  - Nenhum GRANT explícito encontrado (grep 'GRANT.*putaway_orders': zero)
  - src/hooks/usePutaway.ts:30,72 continua lendo/gravando em 'tarefas', não em putaway_orders

### M20. RPC get_reorder_point inexistente (check-reorder)

- **Fonte:** `docs/estado/EVIDENCIAS.md:205; :208-210` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem Zod/withLogging em check-reorder/index.ts
  - Sem cron ou chamador fora de SimulationPage para check-reorder
  - Uso de supabase.rpc() dentro de .lte() não é padrão documentado do supabase-js v2 — comportamento real NÃO VERIFICADO estaticamente
- **Evidência no HEAD:**
  - RPC get_reorder_point agora existe: supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:57-72, com GRANT EXECUTE a authenticated/service_role (:103) e REVOKE de PUBLIC (:106)
  - Colunas products.reorder_point e reorder_quantity agora existem (mesma migration, ADD COLUMN IF NOT EXISTS, linhas 9-10) e products.stock_quantity já existia (20260522135907_...sql:8)
  - supabase/functions/check-reorder/index.ts:14-15 continua chamando .lte("stock_quantity", supabase.rpc("get_reorder_point")).gt("reorder_point",0) com fallback (:17-24) que lê allProducts direto se o filtro der erro

### M21. RPC transferir_estoque existe (inventory-transfer/transfer-stock)

- **Fonte:** `docs/estado/EVIDENCIAS.md:201` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - transfer-stock continua gravando em tabelas sem CREATE TABLE em nenhuma migration
  - Nenhuma das duas edges tem chamador real no frontend
  - Sem withLogging em inventory-transfer
- **Evidência no HEAD:**
  - supabase/migrations/20260715150859_a42205e5-...sql:2 tinha REVOKE EXECUTE ... FROM authenticated — mas migration posterior supabase/migrations/20261124120000_SEC_revoke_anon_execute.sql regrava dinamicamente, por catálogo, GRANT EXECUTE a 'authenticated' em toda função pública não-trigger fora de uma allowlist (transferir_estoque citada explicitamente no comentário, linhas 10-12, como exemplo do p
  - supabase/functions/inventory-transfer/index.ts:12-19 chama supabaseClient (anon key + Authorization do usuário) .rpc("transferir_estoque",...) (:35) — agora compatível com o grant restaurado
  - supabase/functions/transfer-stock/index.ts:17-45 continua NÃO usando a RPC: grava em location_stock/stock_transfers, tabelas sem CREATE TABLE em nenhuma migration (grep: zero)

### M22. Schema Zod inventoryFormSchema.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:115` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Schema continua sem nenhum formulário que o use (código morto)
- **Evidência no HEAD:**
  - Arquivo continua em src/lib/schemas/inventoryFormSchema.ts:15 (export const inventoryFormSchema = z.object({...}))
  - grep 'inventoryFormSchema' em src/ fora do próprio arquivo: zero resultados — ainda sem importador
  - docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:115 continua citando '✅ inventoryFormSchema.ts' sem o caminho correto

### M23. Sugestão de endereçamento (putaway/slotting)

- **Fonte:** `docs/agentes/regras-dominio.md:12 \| README.md:20 \| README_PT.md:20` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem estado vazio explícito para 'sem posições livres'
  - confirmarArmazenamento não trata erro do update nem é atômico
  - Não grava rastreamento_historico ao armazenar
  - generate-putaway-list e usePutaway continuam desconectados desta tela
- **Evidência no HEAD:**
  - src/pages/EndereçamentoAutomatico.tsx:60-79 carregar() agora seta erro (setErro) em caso de falha e :211 renderiza <ErrorState message={erro} onRetry={...}/> — antes o erro era descartado
  - Commit que introduziu: e548a18 'feat(a11y): erro com nova tentativa nas telas administrativas (E-181 lote 4) (#254)'
  - src/pages/EndereçamentoAutomatico.tsx:35 rota /enderecamento ainda carrega este arquivo (confirmado em base_fatos_head.md:44); sidebarNavData ainda tem entrada de menu

### M24. Tabela estoque_posicao (Estoque por posição)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:975` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Nenhum GRANT explícito para estoque_posicao nas migrations (depende de default privileges, já documentado como não confiável no item 16)
  - SELECT continua USING (true) para qualquer authenticated — a restrição real de tenant depende só da policy RESTRICTIVE tenant_isolation combinada por AND
  - Estado real das policies em pg_policies de produção não consultado (não verificável estaticamente)
- **Evidência no HEAD:**
  - supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:96 CREATE TABLE; :218 ENABLE RLS
  - supabase/migrations/20260515144649_78c67800-4aac-4ed3-b0c7-50a01e9ee3b6.sql:20 SELECT TO authenticated USING (true) segue vigente
  - supabase/migrations/20260317222353_2deb04fd-97c5-43ca-8528-ada5034faa67.sql:26 FOR ALL restrito a has_role admin/supervisor

### M25. Tabela lotes (Lotes de produtos)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:973` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Sem GRANT explícito para lotes nas migrations (pode depender de default privileges do Supabase, não verificável estaticamente)
  - SELECT ainda USING (true) para qualquer authenticated, mitigado apenas pela RESTRICTIVE tenant_isolation adicional
  - Sem policy de DELETE explícita; estado real em pg_policies de produção não verificado
- **Evidência no HEAD:**
  - supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:77 CREATE TABLE; :217 ENABLE RLS; :250 SELECT TO authenticated USING (true) (nunca recriada)
  - supabase/migrations/20260516140930_06010ed1-5d32-4d8d-9c17-6c2c9a3a68b6.sql:39,44 INSERT/UPDATE com has_role sem TO; corrigido por 20260715174652_804d6330-54cb-4cd2-876b-d6eb2fa585c6.sql:10-11 ALTER POLICY ... TO authenticated (já existia antes da auditoria antiga)
  - Novo: 20261122134000_WMS9_fase2_tenant_isolation.sql:54 inclui lotes; :82-85 tenant_isolation RESTRICTIVE

### M26. Tabela posicoes_estoque (Posições no armazém)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:974` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Nenhum GRANT explícito para posicoes_estoque em migrations
  - Estado real em pg_policies não consultado
- **Evidência no HEAD:**
  - supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:38 CREATE TABLE; :215 ENABLE RLS
  - Lacuna antiga de INSERT/UPDATE USING (true) não procede no HEAD (nem no commit antigo): 20260317222353_2deb04fd-97c5-43ca-8528-ada5034faa67.sql:89-94 trocou por has_role admin/supervisor e 20260531125120_59015d9b-23c6-463b-a314-f807c5b7602c.sql:33 cria FOR ALL (inclui DELETE) com has_role
  - 20260712222818_625661f5-6323-4a17-936b-8ac9a64ddb27.sql:20 SELECT TO authenticated USING (true)

### M27. Tabela produtos (Cadastro de produtos)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:972` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum GRANT explícito para public.produtos em migrations
- **Evidência no HEAD:**
  - supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:56 CREATE TABLE; :216 ENABLE RLS
  - 20260713105443_865dfc58-538d-4fb7-8566-837286eeeef8.sql:23 SELECT TO authenticated; 20260715174652_804d6330-54cb-4cd2-876b-d6eb2fa585c6.sql:17-18 INSERT/UPDATE TO authenticated com has_role
  - Novo: 20261122134000_WMS9_fase2_tenant_isolation.sql:54,82-85 tenant_isolation RESTRICTIVE

### M28. Tabela regras_ponto_pedido (Regras de reposição)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:994` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum GRANT explícito
  - Tabela sem consumidor: nenhuma tela, hook, edge function ou RPC usa as regras de reposição
- **Evidência no HEAD:**
  - supabase/migrations/20251216161138_95eefea7-eb4a-44b6-bb2d-4cba5d09e1bb.sql:56 CREATE TABLE; :75 ENABLE RLS
  - 20260317222353_2deb04fd-97c5-43ca-8528-ada5034faa67.sql:83 FOR ALL com has_role admin/supervisor; 20260531123940_6a67e103-f200-4e50-a035-02cf2546e07c.sql:12 SELECT TO authenticated USING (true)
  - 20261122134000_WMS9_fase2_tenant_isolation.sql:54 inclui regras_ponto_pedido (tenant_isolation RESTRICTIVE)

### M29. Tabela sem consumidor: regras_ponto_pedido

- **Fonte:** `docs/estado/EVIDENCIAS.md:66` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum hook, service, página ou edge function lê/escreve regras_ponto_pedido: zero consumidor no front ou no backend
  - Sem GRANT explícito identificado nas migrations que tocam a tabela
- **Evidência no HEAD:**
  - `grep -rn regras_ponto_pedido src/` no HEAD retorna zero resultados fora de src/integrations/supabase/types.ts
  - `grep -rln regras_ponto_pedido supabase/functions/` retorna vazio
  - Tabela segue existindo com RLS: supabase/migrations/20251216161138_...sql:56,75,92,95

### M30. Tela/módulo de rastreabilidade

- **Fonte:** `docs/agentes/regras-dominio.md:42-43 \| docs/SOC2_GAP_ANALYSIS.md:117` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Limitado a 50 movimentações sem paginação/'carregar mais'
  - Textos fora de t() (zero ocorrências)
  - Bloco Timeline Operacional e card Setor de Conserto com dados mock fixos no código
  - EndereçamentoAutomatico ainda não grava rastreamento_historico ao mover estoque
- **Evidência no HEAD:**
  - src/pages/Rastreabilidade.tsx:39 `const { ..., error, refetch, ... } = useMovimentacoes()`; :72-81 `if (error) return <ErrorState message=... onRetry={() => refetch()} />` — antes o erro era ignorado
  - Commit que introduziu: cc47353 'feat(a11y): estados de erro e vazio nas telas operacionais do lote 2 (E-181) (#250)'
  - src/pages/Rastreabilidade.tsx:83-91 loading state (Loader2); :247-249 estado vazio quando movimentacoesFiltradas.length===0

### M31. Workflow de aprovações (aprovacoes_movimentacao)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:118` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum fluxo cria solicitações em aprovacoes_movimentacao (sem INSERT em src/ ou edge functions)
  - Aprovar/rejeitar só atualiza status; nenhuma RPC/trigger liga a decisão ao ajuste real de estoque
  - fetchAprovacoes continua sem .limit()
- **Evidência no HEAD:**
  - src/pages/AprovacaoMovimentacoes.tsx:45-55 useQuery com isError; :134-138 `isError ? <ErrorState message=... onRetry={() => refetch()} /> : ...` — antes só isLoading era lido
  - Commit que introduziu: 1d9faff 'feat(a11y): estados de erro e vazio nas telas de estoque (E-181 lote 3) (#251)'
  - src/pages/AprovacaoMovimentacoes.tsx:145-151 estado vazio por aba

### M32. create-lot usa lots inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:147` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador real de UI/service em src/ (só teste de guarda)
  - Sem withLogging()
- **Evidência no HEAD:**
  - supabase/functions/create-lot/index.ts:43-44 (lido agora) agora usa `.from("lotes")`, não mais `.from("lots")`
  - `git log --oneline 1412962..37217c6 -- supabase/functions/create-lot/index.ts` = 2 commits: 'cbcf2bd fix(seguranca): edges de lote exigem sessao (#346)' e '5d60d81 fix: create-lot volta a gravar em lotes com a sessao do chamador (#360)'
  - index.ts:16-33 (lido agora) agora chama exigirSessao(req) e usa SUPABASE_ANON_KEY com o Authorization do chamador (RLS decide), não mais SERVICE_ROLE_KEY irrestrito

### M33. from('estoque').select().limit(500)

- **Fonte:** `docs/ARCHITECTURE.md:81-82` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Diagrama ainda cita tabela/limite inexistentes (estoque, limit 500) em vez de posicoes_estoque/estoque_posicao com limit 1000
- **Evidência no HEAD:**
  - docs/ARCHITECTURE.md:81-82 (lido agora) ainda mostra "Q->>SB: from('estoque').select().limit(500)" e "PG->>RLS: USING (has_role(uid,'admin') OR owner=uid)"
  - `git log --oneline 1412962..37217c6 -- docs/ARCHITECTURE.md` = 0 commits — diagrama não mudou
  - src/services/inventoryService.ts:10-28 (lido agora) continua: getAll(limit = 1000) faz .from("posicoes_estoque").select(...saldos:estoque_posicao...).order("codigo").limit(limit)

### M34. invalidateQueries(['estoque']) após mutação

- **Fonte:** `docs/ARCHITECTURE.md:120-121` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Chave real continua ['estoque-posicoes'], doc não foi atualizado
  - Invalidação por realtime ainda condicionada a options.enableRealtime (useEstoque.ts:21)
- **Evidência no HEAD:**
  - src/features/inventory/hooks/useEstoque.ts:63 createPosicao onSuccess → invalidateQueries({ queryKey: ["estoque-posicoes"] }) — não ['estoque']
  - src/features/inventory/hooks/useEstoque.ts:31,35 realtime (dentro de if enableRealtime) também invalida ['estoque-posicoes']
  - docs/ARCHITECTURE.md:120,124 ainda documentam invalidateQueries(['estoque']) — divergência não corrigida

### M35. reorder-check: lógica de reposição grava em reorder_suggestions inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:89-91; :425-427; :174` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem Zod e sem withLogging em reorder-check/index.ts
  - Defaults hardcoded: safetyStock\|\|10, avgDailySales\|\|5, leadTime\|\|7 (index.ts:35-37)
  - Erro do upsert em reorder_suggestions não é capturado/tratado
- **Evidência no HEAD:**
  - supabase/functions/reorder-check/index.ts não usa mais supabase.raw (bug anterior resolvido): usa selects normais em suppliers/products e upsert em reorder_suggestions (:60-63)
  - Tabela reorder_suggestions agora existe: supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:29, com RLS (:93) e GRANT (:98-99)
  - Colunas products.current_stock, reorder_point, supplier_id, safety_stock, avg_daily_sales, min_order_qty agora existem: mesma migration, ALTER TABLE products ADD COLUMN IF NOT EXISTS (linhas 7-16)

### M36. stock-movement usa notifications, stock_balances, stock_reservations inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:179` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem withLogging() em stock-movement/index.ts
- **Evidência no HEAD:**
  - supabase/functions/stock-movement/index.ts:16-28 comentário próprio: 'Antes usava stock_balances, stock_reservations e notifications, que não existem... todas as actions morriam com 42P01'
  - supabase/functions/stock-movement/index.ts:1-307 função reescrita: usa estoque_posicao (:58-121), move_stock RPC quando há lote (:78-88), rastreamento_historico (:136), produtos.ponto_pedido (:143) e stock_alerts (:152-161) — todas tabelas reais
  - supabase/functions/_shared/schemas.ts:807-824 StockMovementActionSchema (Zod real por ação, não GenericPayloadSchema)

### M37. transferir_estoque() atômica via RPC

- **Fonte:** `.lovable/analysis_report.md:16,33` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Aplicação efetiva do GRANT em produção é NÃO VERIFICÁVEL estaticamente (migrations são apply manual, sem ledger neste repo)
  - Sem chamador no front: nenhum hook/service de src/ chama inventory-transfer
- **Evidência no HEAD:**
  - supabase/migrations/20260715150859_...sql:2 REVOKE EXECUTE...FROM authenticated (conflito identificado na auditoria antiga)
  - supabase/migrations/20261124120000_SEC_revoke_anon_execute.sql:9 cita 'transferir_estoque' nominalmente como uma das funções afetadas pela varredura; :28-60 DO $$ loop percorre toda função de public fora da allowlist 'publico' (que NÃO inclui transferir_estoque) e executa REVOKE ...FROM PUBLIC, anon seguido de GRANT EXECUTE ...TO authenticated e TO service_role — isto é posterior ao REVOKE de 2026
  - Commit: f006c97 'fix(sec): revoga EXECUTE de anon nas RPCs fora do fluxo publico (#280)'
