# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — features-secundarias

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 2                  | 5        | 8          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F188. F188 — Desafios diários continuam sem cron: gerar-desafios-diarios nunca é chamada

- **Fonte:** `docs/qa/03-ACHADOS.md:1982` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - falta migration com cron.schedule chamando gerar-desafios-diarios, ou botão de admin expondo gerarDesafios
- **Evidência no HEAD:**
  - grep -rn 'cron.schedule' supabase/migrations/*.sql → 16 ocorrências em 6 migrations, nenhuma referencia 'gerar-desafios-diarios' (jobs existentes: produtos-sync, reorder-check, stock-alert, alert-expiration, db-health-check, refresh_mv_dashboard)
  - grep -rn 'gerar-desafios-diarios\|gerarDesafios' em src/ e supabase/ → só a definição em src/hooks/useDesafiosDiarios.ts:189-225, o painel de teste src/pages/admin/SimulationPage.tsx:47-48 e supabase/functions/simulation-test/index.ts:33 — nenhum componente de produção chama gerarDesafios
  - src/hooks/useDesafiosDiarios.ts:71-76 continua filtrando só `data_ativo = hoje`, e a tabela não é mais populada depois do seed de dez/2025

### F189. F189 — Check-in automático ao montar StreakResumo continua dando XP só por abrir a tela

- **Fonte:** `docs/qa/03-ACHADOS.md:1991` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Check-in continua sendo efeito de montagem, não ação explícita nem consequência de trabalho real (triagem/picking/tarefa)
- **Evidência no HEAD:**
  - src/components/gamificacao/StreakSystem.tsx:33-40 — comentário '// Auto check-in when component mounts' e useEffect chamando registrarCheckin() sempre que !checkedInToday && !loading
  - src/pages/Gamificacao.tsx:33,198-199 — StreakResumo ainda renderizado dentro da TabsContent 'visao-geral', que é a tab inicial (useState('visao-geral'))

### F190. F190 — Dashboard principal: tendências e boxes corrigidos, mas eficiência 98,4% e insight fixo continuam inventados

- **Fonte:** `docs/qa/03-ACHADOS.md:2000` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - IndexQuickStats.tsx:84 ainda 98.4% fixo
  - DynamicAIInsights.tsx:70-88 ainda empilha os dois insights fixos sem condição
- **Evidência no HEAD:**
  - src/features/dashboard/pages/DashboardPage.tsx:94-124 (kpiItems) — NÃO há mais campo `trend` em nenhum dos 4 itens (removido)
  - src/features/inventory/hooks/useEstoque.ts:124-132 — comentário 'Ocupacao real por tipo de posicao (E-153): o painel inferia boxes como 82% da taxa global' e nova função taxaPorTipo('box') calcula ocupados/total real a partir de posicoes_estoque filtrado por tipo
  - git log -S 'taxaOcupacaoBox' → commit 6e7ba57 'fix: remove tendencias inventadas e calcula ocupacao real por tipo (E-153) (#227)'

### F191. F191 — KPI 'Giro Médio' é sempre 0 (limit(1) usado como contagem)

- **Fonte:** `docs/qa/03-ACHADOS.md:2009` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - trocar .limit(1) por count exact head e usar count
  - revisar fórmula de giro com o dono
- **Evidência no HEAD:**
  - src/features/dashboard/hooks/useDashboard.ts:148-151 — query de giroData em rastreamento_historico ainda termina em `.limit(1)`
  - src/features/dashboard/hooks/useDashboard.ts:247-249 — `const totalMovimentacoes = giroData.data?.length \|\| 0;` e `giroMedio = totalMovimentacoes/totalPosicoes` (continua travado em 0 ou 1/totalPosicoes)
  - src/utils/dashboardExport.ts:35 — ainda exporta `Giro Médio: ${kpis.giroMedio} dias`

### F192. F192 — 'Valor parado' exibido em R$ mas calculado com peso_unitario (kg)

- **Fonte:** `docs/qa/03-ACHADOS.md:2018` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - adicionar coluna de custo em produtos OU renomear campo/rótulo para 'Peso Parado (kg)' — nenhuma feita
- **Evidência no HEAD:**
  - src/features/dashboard/hooks/useDashboard.ts:221 — `valor: (item.quantidade \|\| 0) * ((prod?.peso_unitario as number) \|\| 0)` inalterado
  - src/components/dashboard/DashboardKPIs.tsx:74 — continua ``subValue={`R$ ${safeKpis.valorParado.toLocaleString()}`}``
  - src/utils/dashboardExport.ts:103 — continua `Valor Total de Itens Parados: R$ ...`

### F194. F194 — metricas_dashboard sem produtor: gráfico 'Movimentações 7 dias' zerado

- **Fonte:** `docs/qa/03-ACHADOS.md:2036` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - falta trigger AFTER INSERT em rastreamento_historico ligando a incrementar_metrica_dashboard, ou troca da leitura por agregação direta
- **Evidência no HEAD:**
  - grep -rn incrementar_metrica_dashboard src/ supabase/functions/ supabase/migrations/ → zero chamadas reais; só aparece em types.ts e em 10+ migrations de GRANT/REVOKE/ALTER FUNCTION (nenhum PERFORM/trigger)
  - grep -rln metricas_dashboard supabase/functions/ src/ → só supabase/functions/_shared/schemas.ts (allowlist de export) e src/features/dashboard/hooks/useDashboard.ts (leitura, linhas 176-183), nenhum INSERT
  - src/features/dashboard/hooks/useDashboard.ts:179-200 continua lendo metricas_dashboard para montar movimentacoes7dias

### F195. F195 — Camada de KPIs operacionais depende de função que ninguém agenda

- **Fonte:** `docs/qa/03-ACHADOS.md:2045` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - calculate-kpis continua sem agendamento; 'KPIs Operacionais' e metricas_operacionais do Dashboard Tempo Real continuam vazios fora de simulação manual
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useKPIsOperacionais/index.ts:27-31 continua lendo metricas_operacionais diretamente
  - grep -l calculate-kpis supabase/migrations/*.sql → vazio; os 9 cron.schedule do repo (migrations 20261120185000, 20261121110000/120000/130000, 20261126090000/120000/130000/194000) não incluem calculate-kpis; únicos chamadores continuam src/pages/admin/SimulationPage.tsx:37 e supabase/functions/simulation-test/index.ts
  - PARTE RESOLVIDA (outro painel): get_dashboard_metrics agora tem consumidor real em supabase/functions/dashboard-stats/index.ts:31 e em src/pages/admin/ObservabilidadePage.tsx:97 (painel /admin/saude-backend, não o de KPIs Operacionais)

### F196. F196 — Curva ABC: implementações divergentes, stub de banco e coluna nunca gravada

- **Fonte:** `docs/qa/03-ACHADOS.md:2054` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - corrigir coluna consultada em abc-analysis (nenhuma das 3 existe em produtos — função sempre erra)
  - persistir classificação em produtos.curva_abc
  - unificar useCurvaABC / useABCAnalysis morto / abc-analysis e resolver o OR que distorce a repartição 80/15/5
- **Evidência no HEAD:**
  - RESOLVIDO EM PARTE: supabase/functions/abc-analysis/index.ts deixou de ser stub — agora busca lotes com produtos, soma valor por classe e devolve classificação 80/95 real (linhas ~40-115), provável PR 602f804 'feat(edges): envelope de erro 422 unico + 20 stubs executando regra de negocio real (#366)'
  - MAS: a função tenta `produtos(id, nome, sku, ${coluna})` para coluna em ['valor_unitario','preco_venda','preco_unitario'] (linha ~49) — nenhuma dessas colunas existe em produtos (bloco produtos em src/integrations/supabase/types.ts só tem peso_unitario/giro_mensal/curva_abc/etc.; `valor_unitario` pertence à tabela trocas_devolucoes, não a produtos) — logo `if (error) throw error` sempre dispara e
  - src/features/analytics/hooks/useCurvaABC.ts:89-91 ainda usa peso_unitario como proxy de valor (comentário idêntico)

### F197. F197 — Previsão de demanda IA: sazonalidade tabelada à mão e giro_mensal nunca preenchido

- **Fonte:** `docs/qa/03-ACHADOS.md:2063` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - calcular consumo real a partir de rastreamento_historico/eventos_picking em vez da constante 30 e da tabela de sazonalidade fixa
  - remover ou ligar as 3 funções mortas de useDemandForecast.ts (movingAverage, exponentialSmoothing, trend)
- **Evidência no HEAD:**
  - src/features/analytics/pages/DemandForecastPage.tsx:100 — `const giro = produto.giro_mensal ?? 30;` inalterado
  - src/features/analytics/pages/DemandForecastPage.tsx:105 — `fatorSazonal` como array hardcoded por mês inalterado
  - src/features/analytics/pages/DemandForecastPage.tsx:115 — tendencia ainda deriva só do fatorSazonal do mês

### F198. F198 — Multi-filial: warehouse_id lido no dashboard mas quase nenhum fluxo grava

- **Fonte:** `docs/qa/03-ACHADOS.md:2072` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - posicoes_estoque, lotes e tarefas continuam sem nenhum escritor de warehouse_id (via UI ou trigger) — tudo criado após o backfill continua ficando com filial nula nessas 3 tabelas
- **Evidência no HEAD:**
  - RESOLVIDO para `orders`: src/pages/orders/OrdersPage.tsx:81,156,378-380 — formulário agora tem campo warehouse_id, estado e passa `...(valor.warehouse_id ? { warehouse_id: valor.warehouse_id } : {})` ao criar pedido; src/services/orderService.ts:89-95 — `create()` foi ajustado para aceitar e inserir `warehouse_id` (comentário explícito: 'a coluna existe no banco mas não nos tipos gerados'). Commit
  - NÃO RESOLVIDO para as outras 3 tabelas da migration: grep -rn warehouse_id em src/features/inventory/components/BoxForm.tsx, PortaPaleteForm.tsx, src/hooks/useTarefas.ts, src/hooks/usePutaway.ts, supabase/functions/create-lot/index.ts, src/services/batchService.ts, src/services/receivingService.ts → zero ocorrências; nenhum desses fluxos de criação de posição, lote ou tarefa grava warehouse_id
  - supabase/migrations/20261122100000_WMS38_multi_filial_dashboard.sql:7-17 continua sem DEFAULT/trigger nas 4 tabelas

### F341. F341 — Gamificação e Dashboard Tempo Real engolem erro (parcialmente corrigido)

- **Fonte:** `docs/qa/03-ACHADOS.md:3558` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - useDesafiosDiarios, useStreaks e useConquistas continuam sem propagar error para a UI
  - GamificacaoLoja.tsx: sem leitura/checagem de error nas duas queries, sem estado vazio para itens.length===0, botão 'Histórico de Compras' continua sem onClick
- **Evidência no HEAD:**
  - src/hooks/useDesafiosDiarios.ts:96-99 — catch ainda só console.error em DEV, sem retornar error
  - src/hooks/useStreaks.ts:66-69 — catch idêntico, sem retornar error
  - src/hooks/useConquistas.ts:140-142 — catch idêntico, sem retornar error

### F342. F342 — Bônus de streak na tela até 15x o que o banco concede

- **Fonte:** `docs/qa/03-ACHADOS.md:3567` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Multiplicador anunciado na UI não existe em nenhuma função de banco
  - Divergência de XP (1500 prometido vs 100 pago) persiste mesmo na versão mais recente da função (20260619), que não foi citada no achado original mas confirma a mesma lacuna
- **Evidência no HEAD:**
  - src/hooks/useStreaks.ts:27-33 — STREAK_BONUSES idêntico: 30 dias = 1.5x/+1500 XP
  - src/components/gamificacao/StreakSystem.tsx:94,250 — ainda exibe {bonus.multiplicador}x XP literalmente
  - supabase/migrations/20260317223746_03b7dedd-9336-4ce5-9c4f-7fd456822457.sql:39-45 — registrar_checkin_diario ainda credita no máximo 100 XP (CASE >=30 THEN 100), sem multiplicador

### F343. F343 — Gráficos de ocupação/status calculados sobre amostra de 2000/50 linhas vs KPI exato

- **Fonte:** `docs/qa/03-ACHADOS.md:3576` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma agregação foi movida para o banco (GROUP BY/RPC); os limits continuam no caminho de cálculo
- **Evidência no HEAD:**
  - src/features/dashboard/hooks/useDashboard.ts:141 — select('porta_palete, status').limit(2000) sem order, ainda usado para ocupacaoPP/distribuicaoStatus
  - src/features/dashboard/hooks/useDashboard.ts:142-146 — select de estoque_posicao com .order('data_entrada').limit(50) ainda alimenta itensParados/valorParado
  - src/components/dashboard/DynamicAIInsights.tsx:61 — if (itensParados30dias > 50) continua inalcançável pela mesma razão
