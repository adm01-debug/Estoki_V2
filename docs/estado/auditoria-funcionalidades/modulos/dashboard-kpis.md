# Dashboard e KPIs

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 8             | 24       | 4                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Componente PerformanceChart

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:181` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Gráfico nomeado 'PerformanceChart' continua inexistente; nenhum gráfico de performance de operador/picking no dashboard
- **Evidência no HEAD:**
  - grep -rn PerformanceChart src: zero ocorrências; não existe src/components/dashboard/PerformanceChart.tsx
  - src/components/dashboard/DashboardCharts.tsx:9,19 importa BarChart/LineChart do recharts; :93 e :140 renderizam ocupação por porta-palete e movimentações 7 dias (equivalente funcional, sem gráfico de performance de operador/picking)
  - src/pages/Dashboard.tsx:13 importa DashboardCharts e :181 a renderiza

### M2. Dashboard gerencial multi-filial validado

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:55` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum seletor/consolidação por filial ou armazém em nenhum dashboard
  - Nenhum teste/validação de visão multi-filial
- **Evidência no HEAD:**
  - grep -rln 'warehouse_id\|filial\|armazem_id' em src/features/dashboard, src/pages/Dashboard*.tsx, src/features/analytics, src/components/dashboard, src/pages/admin/ObservabilidadePage.tsx: zero arquivos
  - src/features/dashboard/hooks/useDashboard.ts:95-152 (bloco de queries) continua sem nenhum filtro por filial/armazém

### M3. Gráficos Victory ^36.8.0

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:189` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Dependência Victory continua inexistente; nenhum gráfico usa a lib
- **Evidência no HEAD:**
  - grep -n 'victory' package.json: nenhuma ocorrência
  - grep -rln "from 'victory" src: zero arquivos — gráficos continuam via Recharts (DashboardCharts.tsx, ObservabilidadePage.tsx, etc.)

### M4. Stories Storybook KPICard, MenuButton, ProgressRing, QuickActionButton

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:128` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Continua sem nenhum *.stories.tsx e sem .storybook/; dependências com majors incompatíveis persistem no package.json
- **Evidência no HEAD:**
  - find . -iname '_.stories._' (fora node_modules): nenhum arquivo
  - ls .storybook: 'No such file or directory'
  - package.json:26-27 ainda tem scripts storybook/build-storybook; :186-187 ainda tem @storybook/addon-essentials ^8.6.14 e @storybook/react ^10.6.0 (majors divergentes, sem config)

### M5. Arquitetura feature-first do módulo Dashboard

- **Fonte:** `.lovable/plan.md:15` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Dois dashboards continuam fora de um único módulo feature-first (/dashboard em src/pages/Dashboard.tsx vs / em features/dashboard)
  - config/menu.ts e SimpleSidebar.tsx continuam código morto (sem importador do barrel components/layout/index.ts)
- **Evidência no HEAD:**
  - src/App.tsx:15-17 — ainda 3 entradas: rota 'dashboard' carrega src/pages/Dashboard.tsx (fora de features), rota índice '/' carrega features/dashboard/pages/DashboardPage, rota 'monitor' carrega src/pages/DashboardOperacional.tsx. Padrão igual ao antigo
  - FIX: src/pages/DashboardPage.tsx (a página morta paralela de 60 linhas) foi DELETADO — não existe mais no HEAD
  - src/config/menu.ts e src/components/layout/SimpleSidebar.tsx continuam existindo e continuam só importados pelo barrel src/components/layout/index.ts, que por sua vez não é importado por nenhum arquivo em src/ (grep vazio) — permanecem mortos

### M6. Componente ActivitySummary

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:182` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Componente com o nome exato 'ActivitySummary' continua inexistente; equivalente é DashboardActivityFeed
- **Evidência no HEAD:**
  - grep -rn ActivitySummary src: zero ocorrências; ls src/components/dashboard/ não lista ActivitySummary.tsx
  - src/components/dashboard/DashboardActivityFeed.tsx:17 exporta DashboardActivityFeed (equivalente funcional com outro nome), :2 usa useAuditLog
  - src/pages/Dashboard.tsx:17 importa DashboardActivityFeed e :208 a renderiza (rota /dashboard -> src/pages/Dashboard.tsx, confirmado em App.tsx:15)

### M7. Componente KPICard

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:180` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - src/components/dashboard/KPICard.tsx continua código morto (sem importador)
  - Continuam 3 KPICard duplicados (dashboard/, kpi/, ocupacao/); só ocupacao/KPICard está em tela
- **Evidência no HEAD:**
  - src/components/dashboard/KPICard.tsx:46 ainda define export const KPICard = memo(...)
  - src/components/dashboard/index.ts:1 reexporta KPICard, mas grep -rn "components/dashboard'" em src (fora da própria pasta) não retorna nada — barrel sem importador
  - grep -rln 'components/dashboard/KPICard' src: nenhum arquivo — import direto também sem importador

### M8. Curva ABC

- **Fonte:** `README.md:24 \| README_PT.md:24` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Estado de erro ignorado em ABCAnalysisPage.tsx
  - abcService.ts e useABCAnalysis.ts continuam código morto
  - abc-analysis sem chamador de produção fora de SimulationPage.tsx (simulação/teste)
- **Evidência no HEAD:**
  - FIX: src/pages/CurvaABC.tsx foi DELETADO (não existe mais) — o código morto citado como 'implementado' incorretamente foi removido
  - src/services/abcService.ts e src/hooks/useABCAnalysis.ts continuam existindo mas continuam mortos: abcService só é referenciado pelo barrel src/services/index.ts, e useABCAnalysis não tem nenhum importador em src/ (grep vazio para ambos)
  - ABCAnalysisPage.tsx (src/features/analytics/pages/ABCAnalysisPage.tsx) continua sem usar o `error` retornado por useCurvaABC.ts:189 — só desestrutura {produtos, loading, recalcular, getEstatisticas}

### M9. Dashboard /monitor (OperationalMonitorPage)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:27,73 \| docs/estado/EVIDENCIAS.md:302` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Rota /monitor continua sem ProtectedRoute por papel
  - Realtime/polling em produção continua não verificável estaticamente (depende de deploy/dados reais)
- **Evidência no HEAD:**
  - FIX: src/features/analytics/pages/OperationalMonitorPage.tsx:193-198 agora trata error — `if (error && !data) { return <ErrorState message={error.message} onRetry={() => refetch()} /> }`, antes ignorava
  - src/App.tsx:48-51 — a rota 'monitor' continua sem ProtectedRoute por papel, só dentro do AppLayout geral (igual ao antigo)
  - src/features/analytics/hooks/useOperationalLive.ts:237 confirma polling real de 30s (`refetchInterval: 30000`) e busca tabelas reais; funcionamento 'live' em produção continua NÃO VERIFICADO (depende de deploy/dados reais)

### M10. Dashboard Principal (src/pages/Dashboard.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:179` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - giroMedio ainda invalido pelo .limit(1) na query de rastreamento_historico
  - valorParado ainda calculado com peso_unitario, nao preco/custo
  - Continuam dois dashboards distintos ('/' e '/dashboard'), ainda que o arquivo morto antigo tenha sido removido
- **Evidência no HEAD:**
  - src/features/dashboard/hooks/useDashboard.ts:93 declara 'hoje' e agora É usado: :117 triagensHoje filtra .gte('created_at', inicioDoDiaISO); :130 entradasHoje filtra .gte('data_recebimento', hoje); :137 saidasHoje filtra .gte('data_conferencia', inicioDoDiaISO) — a lacuna de 'hoje não usado / KPIs não filtrados' foi corrigida
  - giroMedio continua quebrado: :147-151 a query em rastreamento_historico mantém .limit(1), e :247 usa giroData.data?.length (no máx. 1) como totalMovimentacoes — giroMedio praticamente sempre ~0
  - valorParado continua usando peso_unitario em vez de preço/custo: :143 seleciona produtos(sku, nome, peso_unitario) e :241 calcula valor = quantidade * peso_unitario

### M11. Dashboard gerencial avançado

- **Fonte:** `docs/ROADMAP.md:13` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - metricas_operacionais sem writer válido (calculate-kpis grava colunas tipo/valor/dados que não existem na tabela)
  - Nenhuma tela com seletor ou consolidação por filial/armazém
- **Evidência no HEAD:**
  - get_dashboard_metrics e refresh_dashboard_materialized_views ganharam chamador real: src/pages/admin/ObservabilidadePage.tsx:97 chama supabase.rpc('get_dashboard_metrics', ...) e :114 chama supabase.rpc('refresh_dashboard_materialized_views') (rota /admin/observabilidade, confirmada no base_fatos)
  - supabase/functions/dashboard-stats/index.ts:31 também passou a chamar get_dashboard_metrics (função reescrita, ver idx178)
  - Nova migration supabase/migrations/20261126194000_OBS_refresh_mv_dashboard_cron.sql:24-31 agenda cron.schedule('dashboard-mv-refresh','20 7 * * *', REFRESH MATERIALIZED VIEW CONCURRENTLY das 3 MVs) — antes nenhum cron atualizava as MVs

### M12. Edge function calculate-kpis

- **Fonte:** `.qa-report/execucao-final.md:22` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem Zod e sem withLogging
  - Insert grava em colunas inexistentes na tabela (tipo/valor/dados), erro do insert ignorado
  - select sem .limit() em eventos_triagem e posicoes_estoque
  - Sem chamador de produção/cron
- **Evidência no HEAD:**
  - FIX: supabase/functions/calculate-kpis/index.ts:10-11 agora chama `exigirSessao(req)` e devolve 401 sem sessão/service_role — antes qualquer JWT disparava a escrita
  - Ainda sem Zod (grep vazio) e sem withLogging (grep vazio) no arquivo
  - O insert em metricas_operacionais (:40-44) continua gravando {tipo, valor, dados}, colunas que a tabela (supabase/migrations/20251216161833_...sql:2-45) não tem — nenhum ALTER adiciona essas colunas (grep só acha a própria CREATE TABLE); erro do insert continua não verificado (resultado da chamada não é destruturado)

### M13. Edge function dashboard-stats

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:195` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem withLogging()
  - Sem chamador real em produção (só smoke test/simulação)
  - calculate-kpis mantém filtro de status divergente e grava em colunas inexistentes
- **Evidência no HEAD:**
  - Função foi reescrita: supabase/functions/dashboard-stats/index.ts:16 agora chama exigirSessao, :22 valida body com Zod via corpoValidado(req, DashboardStatsSchema), :31 chama a RPC real get_dashboard_metrics e devolve audit/alertas/notificacoes reais — já não é stub que ecoa o input
  - Erro interno agora usa erroInterno() (:56), que em supabase/functions/_shared/envelope.ts:118-124 responde 500 para exceção não tratada — corrige o '400 em vez de 500' de antes
  - Ainda sem withLogging(): grep 'withLogging' no arquivo não encontra nada; é sistêmico (só 2 de 247 funções no repo usam withLogging)

### M14. Edge function dashboard-stats

- **Fonte:** `.qa-report/execucao-final.md:23` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem withLogging
  - Sem chamador real via functions.invoke em produção — só chave de cache local do React Query
- **Evidência no HEAD:**
  - FIX GRANDE: supabase/functions/dashboard-stats/index.ts deixou de ser stub — agora chama `supabase.rpc("get_dashboard_metrics", { _dias })` (:31-33) e retorna audit/alertas/notificacoes/generated_at reais (:45-57), com Zod via DashboardStatsSchema (:10-12) e exigirSessao (:16-17)
  - FIX: erro interno agora retorna 500 via erroInterno() (supabase/functions/_shared/envelope.ts:111-123), não mais 400
  - Ainda sem withLogging (grep vazio no arquivo)

### M15. Feature page src/features/dashboard/pages/DashboardPage.tsx

- **Fonte:** `docs/estado/EVIDENCIAS.md:302` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Página continua sem estado de erro explícito para os hooks useDashboard/useAtividadeRecente/useRecebimentos/useEstoque
- **Evidência no HEAD:**
  - FIX: ocupacaoBoxes (src/features/dashboard/pages/DashboardPage.tsx:62-67) deixou de usar 'taxaOcupacao * 0.82' — agora vem de `estatisticas.taxaOcupacaoBox`, calculado de verdade em src/features/inventory/hooks/useEstoque.ts:125-132 por tipo de posição real (`taxaPorTipo('box')`), com comentário no código citando o ticket 'E-153: o painel inferia boxes como 82% da taxa global'
  - FIX: SystemHealthMonitor (usado nesta página) deixou de usar Math.random — ver idx 590
  - Continua SEM tratamento de erro na página: grep por 'error\|Error' em DashboardPage.tsx retorna vazio; os hooks (useDashboard, useAtividadeRecente, useRecebimentos, useEstoque) não têm seu erro tratado na UI

### M16. KPIs operacionais

- **Fonte:** `README.md:24 \| README_PT.md:24` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem pipeline/cron que popule metricas_operacionais
  - Sem estado vazio explícito em KPIsPage.tsx
  - SEO path (/kpis) divergente da rota real (/kpis-operacionais)
- **Evidência no HEAD:**
  - FIX: src/pages/KPIsOperacionais.tsx (re-export morto de 2 linhas) foi DELETADO — não existe mais no HEAD
  - Rota real continua src/routes/analyticsRoutes.tsx:8,33,38 carregando features/analytics/pages/KPIsPage, com o alias local 'KPIsOperacionais' só no import, não é mais o arquivo morto
  - Continua SEM pipeline que popule metricas_operacionais: nenhum INSERT em migrations, nenhum cron.schedule referenciando a tabela ou calculate-kpis (grep vazio)

### M17. Lazy loading de componentes pesados (Recharts)

- **Fonte:** `docs/adr/0001-architecture-overview.md:17` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum lazy() específico para os componentes de gráfico continua verdadeiro; split segue só por vendor-chunk + rota
- **Evidência no HEAD:**
  - vite.config.ts:184 manualChunks ainda separa recharts/d3 em 'vendor-recharts'
  - src/App.tsx:15-17 e src/routes/featureRoutes.tsx:9-11 usam lazy() só por rota, não por componente de gráfico
  - grep 'lazy(() => import(' + 'chart' em src/**/*.tsx\|ts: 0 resultados

### M18. Métrica Acuracidade de Picking

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:202` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - metricas_operacionais.acuracidade_picking continua zerada (sem writer válido)
  - KPIsPage (/kpis-operacionais) continua mostrando acuracidade incorreta/zero
  - OperationalMonitorPage continua página órfã (sem rota), embora o cálculo correto exista em /monitor
- **Evidência no HEAD:**
  - metricas_operacionais.acuracidade_picking continua sem writer válido: grep -rln 'itens_separados\|erros_picking\|itens_triados' em supabase/functions e src mostra só leitores (src/features/analytics/hooks/useKPIsOperacionais/utils.ts:40,92) e o types.ts gerado; o único insert (calculate-kpis/index.ts:38-42) grava colunas tipo/valor/dados, que não existem na tabela
  - src/features/analytics/pages/KPIsPage.tsx:239 continua exibindo 'Acuracidade Picking' a partir dessa coluna nunca populada
  - Cálculo correto via eventos_picking.correto continua em produção na rota /monitor: src/features/analytics/hooks/useOperationalLive.ts:76 filtra .eq('correto', true) (rota /monitor -> src/pages/DashboardOperacional.tsx, base_fatos)

### M19. Métrica Itens Triados

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:205` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - metricas_operacionais.itens_triados continua sem writer válido
  - Critérios de 'hoje' ainda divergem entre telas (created_at vs data_fim)
- **Evidência no HEAD:**
  - metricas_operacionais.itens_triados continua sem writer válido: único insert é calculate-kpis/index.ts:38-42 com colunas tipo/valor/dados, inexistentes na tabela (schema em 20251216161833...sql:7); KPIsPage (utils.ts:29,89,109) continua lendo essa coluna nunca populada
  - src/features/dashboard/hooks/useDashboard.ts agora FILTRA triagensHoje por data: :113-117 usa .gte('created_at', inicioDoDiaISO) — a lacuna específica 'Dashboard principal rotula como hoje um total acumulado sem filtro de data' foi corrigida (antes era contagem total sem filtro)
  - Contagem do dia por operador em /triador continua: src/features/quality/pages/DashboardTriador.tsx:107-112 filtra eventos_triagem por data_fim >= hojeStr

### M20. Métrica Taxa de Aprovação (triagem)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:206` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - metricas_operacionais nunca recebe itens_triados/itens_aprovados/taxa_aprovacao reais (só o insert de calculate-kpis, que não inclui essas colunas)
  - taxaAprovacao em /monitor (useOperationalLive) continua contando triagens não concluídas no denominador, subestimando a taxa
- **Evidência no HEAD:**
  - supabase/functions/calculate-kpis/index.ts:40-44 — único insert em metricas_operacionais grava apenas {tipo, valor, dados}; não popula itens_triados/itens_aprovados/taxa_aprovacao
  - src/features/analytics/hooks/useKPIsOperacionais/utils.ts:65 ainda deriva taxaAprovacao = itensAprovados/itensTriados, dados que nunca são gravados por um writer real
  - src/features/analytics/pages/KPIsPage.tsx:222-223 exibe 'Taxa de Aprovação' (rota /kpis-operacionais ativa)

### M21. Métrica Taxa de Ocupação

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:201` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - supabase/functions/calculate-kpis/index.ts:29 continua filtrando status === 'ocupada' (não 'ocupado'), divergindo do valor real da coluna — bug não corrigido
- **Evidência no HEAD:**
  - src/features/dashboard/hooks/useDashboard.ts: filtra posicoes_estoque por status 'ocupado' (coerente com o enum real das migrations) e calcula taxaOcupacao=posicoesOcupadas/totalPosicoes*100, consumido por Dashboard.tsx:14,src/components/dashboard/DashboardKPIs.tsx:51-54
  - supabase/migrations/20260512213303_...sql:48 e 20260619152035_...sql:183 usam 'ocupado' como valor real do status

### M22. Métrica Tempo Médio de Separação

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:203` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem chamador em src/, workflow ou cron para report-picking-performance/reports(picking_performance); nenhuma tela exibe o tempo médio de separação
  - metricas_operacionais.tempo_total_picking_minutos continua sem writer
- **Evidência no HEAD:**
  - supabase/functions/report-picking-performance/index.ts:17-30 não é mais eco do payload: valida RelatorioPeriodoSchema e delega via fetch para a função `reports` com {report:'picking_performance'}
  - supabase/functions/reports/index.ts:621-679 (função pickingPerformance) calcula tempo_medio_minutos real a partir de tarefas.tempo_real_minutos ou (data_conclusao - data_inicio), não é mais stub
  - grep -rn "report-picking-performance\|picking_performance" src/ .github/workflows/ supabase/migrations/ só retorna o tipo declarado em src/types/reports.ts:29 (picking_performance: {avg_time, total_picks}) — nenhuma chamada real (functions.invoke) no front

### M23. Métrica Volumes Recebidos

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:204` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - KPIsPage continua mostrando 0 em Volumes Recebidos porque metricas_operacionais.volumes_recebidos nunca é escrita
- **Evidência no HEAD:**
  - src/features/dashboard/hooks/useDashboard.ts:126-129 entradasHoje agora filtra .eq('status','recebido').gte('data_recebimento', hoje) — antes contava todos os lotes 'recebido' sem filtro de data; corrigido no commit 586351d (#217)
  - grep -rn "volumes_recebidos" src/ supabase/functions/ supabase/migrations/ só mostra leitura (KPIsPage.tsx:144, useKPIsOperacionais/utils.ts:35, RealtimeDashboardPage.tsx:134/147) e o DEFAULT 0 da migration original (20251216161833...sql:35) — nenhum INSERT/UPDATE grava a coluna
  - supabase/functions/calculate-kpis/index.ts:40-44 confirma que o único insert em metricas_operacionais não inclui volumes_recebidos

### M24. Painel nativo /admin/saude-backend

- **Fonte:** `docs/OBSERVABILIDADE.md:131` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem entrada no menu admin (só acessível digitando a URL)
  - Edge function ainda sem withLogging() e sem validação Zod
  - CORS ainda local em vez do _shared/getCorsHeaders
- **Evidência no HEAD:**
  - src/components/layout/sidebar/sidebarNavData.ts:162-172 (sidebarAdminItems) ainda não lista /admin/saude-backend
  - src/routes/adminRoutes.tsx:26-27 ainda monta a rota admin/saude-backend -> BackendHealthPage
  - src/pages/admin/BackendHealthPage.tsx:124 useQuery com isLoading/error chamando supabase.functions.invoke('backend-health')

### M25. Tabela metas_kpi (Metas de KPI)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:989` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - falta GRANT explícito para metas_kpi; depende dos grants default do Supabase estarem ativos em produção — continua NÃO VERIFICADO
- **Evidência no HEAD:**
  - grep -rniE "grant .* on (all tables\|public\.metas_kpi\|metas_kpi)" supabase/migrations/*.sql — nenhum resultado: continua sem GRANT explícito para metas_kpi
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54-85 (novo desde o commit 1412962, PR #173) adiciona coluna tenant_id + policy RESTRICTIVE 'tenant_isolation' em metas_kpi, mas isso é policy, não GRANT
  - policy SELECT com 'TO authenticated' (supabase/migrations/20260317222315_eba763e3...sql:131-133) já existia antes da auditoria antiga (20260317 é anterior a 1412962, de 20/11/2026) e não mudou

### M26. Tabela metricas_operacionais (Métricas diárias)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:988` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Insert com colunas inexistentes continua quebrado silenciosamente
  - Sem agendamento (cron) para calculate-kpis
  - Sem Zod/withLogging na edge
  - Hook ainda sem .limit(500)
  - Presença real de linhas em produção: NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/functions/calculate-kpis/index.ts:40-44 — continua inserindo colunas tipo/valor/dados que não existem no schema (supabase/migrations/20251216161833_fa29eba2-ada4-4094-bacd-834357f7de93.sql:2-32 define data/itens_triados/acuracidade_picking/taxa_ocupacao etc., sem tipo/valor/dados); erro do insert não é tratado (sem `if (error)`)
  - grep 'calculate-kpis' fora da própria pasta = só src/pages/admin/SimulationPage.tsx:42 e supabase/functions/health-check/index.test.ts (smoke/teste), nenhum caller de produção nem cron.schedule
  - src/features/analytics/hooks/useKPIsOperacionais/index.ts:27-31 continua sem .limit(500)

### M27. Tabela produtividade_operador (Produtividade por operador)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:990` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Estrutura morta: nenhum job/trigger/edge popula a tabela e nenhuma tela a consome
- **Evidência no HEAD:**
  - grep 'produtividade_operador' em src/ e supabase/functions/ = 0 ocorrências (só aparece em migrations e em types.ts gerado): continua sem hook, tela ou edge que leia/escreva a tabela
  - supabase/migrations/20260317222315_eba763e3-4ed6-47d3-a81e-978955f1bbee.sql:213-222 confirma RLS endurecido (SELECT próprio operador ou admin/supervisor), mas isso não cria consumidor

### M28. Tabela sem consumidor: produtividade_operador

- **Fonte:** `docs/estado/EVIDENCIAS.md:66` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda nenhum consumidor real (hook/service/edge) da tabela; a migration nova apenas adiciona tenant_id/RLS, não um leitor/escritor de dados
  - Efetividade do GRANT/RLS em produção continua não verificável estaticamente
- **Evidência no HEAD:**
  - grep -rl 'produtividade_operador' src supabase/functions: só src/integrations/supabase/types.ts (nenhum hook/service/edge function real)
  - grep em supabase/migrations: aparece em 20251216160741 (CREATE TABLE/RLS/POLICY original), 20260315220450, 20260317222315 (recria policies) e também na nova 20261122134000_WMS9_fase2_tenant_isolation.sql (apenas inclui a tabela num DO $$ de isolamento multi-tenant, não é consumidor de dado)
  - Nenhum cron.schedule ou pg_net referenciando a tabela
