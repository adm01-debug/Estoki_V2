# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — features-ui

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 3                  | 4        | 10         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F054. F054 — páginas sem :id travam em spinner e faltam no menu

- **Fonte:** `docs/qa/03-ACHADOS.md:569` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - confirmei também que src/features/receiving/pages/ConferenciaRecebimento.tsx não tem guarda `if (!id)` nem EmptyState (grep vazio) — a lacuna de guarda ausente vale para as duas páginas, não só FormularioTriagem
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:91-92 — `if (!id) return;` ainda vem antes de `setLoadingTriagem(false)`; a rota sem id (`/formulario-triagem`, src/routes/wmsRoutes.tsx:320) ainda existe e continua travando em spinner permanente para quem a acessa sem id
  - src/components/layout/sidebar/sidebarNavData.ts:111 — item `{ path: "/recebimento", icon: Scan, label: "Conferência" }` continua apontando para `/recebimento` em vez de uma rota de conferência real
  - src/routes/wmsRoutes.tsx:310 (`path="triador"`) e :320 (`path="formulario-triagem"`) — nenhuma das duas aparece em src/components/layout/sidebar/sidebarNavData.ts (grep não achou 'triador' nem 'formulario-triagem' no arquivo)

### F199. F199 — Seleção múltipla e bloqueio/liberação em massa do Estoque inalcançáveis

- **Fonte:** `docs/qa/03-ACHADOS.md:2081` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - ligar onToggleSelect/selectedIds de EstoquePage a EstoqueVirtualList e EstoqueMapaTab — nada mudou desde o achado original
- **Evidência no HEAD:**
  - src/features/inventory/pages/EstoquePage.tsx:64-65 — `selectedIds`/`toggleSelection` ainda declarados, nada além da própria função os altera
  - src/features/inventory/pages/EstoquePage.tsx:480 — `onSelectPosition={(p) => { haptics.light(); setSelectedPosition(p); }}` passado a EstoqueMapaTab, sem toggleSelection
  - src/features/inventory/pages/EstoquePage.tsx:537 — `onSelect={(p) => { haptics.light(); setSelectedPosition(p); }}` passado a EstoqueVirtualList

### F202. F202 — Curva ABC classifica por peso, não por valor; 3 implementações mortas

- **Fonte:** `docs/qa/03-ACHADOS.md:2111` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - não existe coluna de valor em produtos
  - abcService.ts e useABCAnalysis.ts continuam no repo, mortos, consultando coluna inexistente
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useCurvaABC.ts:89-91 — ainda 'Sem coluna de valor no schema: usa peso_unitario como proxy de valor unitário' / valorUnitario = Number(p.peso_unitario)
  - src/services/abcService.ts:19,34 e src/hooks/useABCAnalysis.ts:19,34 — ainda consultam/multiplicam preco_venda
  - grep -rn preco_venda supabase/migrations/*.sql → nenhum resultado (coluna continua inexistente); grep -rn 'abcService\|useABCAnalysis' src/ → só o barrel src/services/index.ts:1 (zero consumidores reais)

### F203. F203 — Previsão de demanda apresentava sazonalidade inventada como IA

- **Fonte:** `docs/qa/03-ACHADOS.md:2121` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - cálculo heurístico de sazonalidade continua com constantes sem origem
  - teto de 20 produtos da Análise Global IA não é exibido na tela
- **Evidência no HEAD:**
  - src/features/analytics/pages/DemandForecastPage.tsx:189-192 — subtítulo agora é 'Recomendações por IA (Lovable) e estimativa heurística local de giro e sazonalidade' (antes dizia 'Análise preditiva avançada com Lovable AI' para a tela toda, sem distinguir)
  - src/features/analytics/pages/DemandForecastPage.tsx:100,105 — fatorSazonal ainda é array de 12 constantes fixas ([0.8,...,1.4]), cálculo heurístico inalterado
  - supabase/functions/previsao-demanda/index.ts:49 — ainda .limit(20); UI não mostra esse teto (grep '20 produtos\|teto\|máximo' na página não encontra nada)

### F204. F204 — Falha de consulta virava lista vazia em 7 de 15 páginas

- **Fonte:** `docs/qa/03-ACHADOS.md:2131` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - ABCAnalysisPage.tsx, DashboardPage.tsx e DashboardTriador.tsx (2 locais) continuam sem ler/tratar error
- **Evidência no HEAD:**
  - Corrigidas: src/features/shipping/pages/ShippingPage.tsx:48,239 (error desestruturado e renderizado); src/features/picking/pages/PickingPage.tsx:32,270 (idem); src/features/analytics/pages/OperationalMonitorPage.tsx:193-198 (ErrorState); src/features/analytics/pages/RealtimeDashboardPage.tsx:107,118,249-251 (erroKpisObj/erroFeedObj + ErrorState)
  - Ainda sem tratamento: src/features/analytics/pages/ABCAnalysisPage.tsx:16 (`const { produtos, loading, recalcular, getEstatisticas } = useCurvaABC();` sem error)
  - src/features/quality/pages/DashboardTriador.tsx:94,108 — `const { data } = await supabase...` e `const { count } = await supabase...` ainda descartam error

### F344. F344 — Conferência de recebimento valida com scan e voz simulados

- **Fonte:** `docs/qa/03-ACHADOS.md:3585` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum handler lê/compara código de barras real contra SKU/posição
  - Reconhecimento de voz continua sendo um timer fake
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:130-133 — handleScanItem ainda só setItemScanned(true)+toast, sem ler nenhum código
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:135-148 — handleScanLocation agora busca uma posição livre qualquer no banco (supabase.from('posicoes_estoque')...maybeSingle()), mas ainda não compara nenhum código escaneado — continua sem leitura real de código
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:226-227 — comentário 'Simulando reconhecimento de voz' e setTimeout ainda presentes

### F345. F345 — Web Vitals nunca produz dado (coleta só PROD, log só DEV)

- **Fonte:** `docs/qa/03-ACHADOS.md:3595` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Os dois guardas opostos (PROD/DEV) continuam intactos; nenhuma métrica chega a ser coletada e logada ao mesmo tempo
  - Colisão de nomes entre os dois performanceService (features/analytics/services vs utils/performance.ts) não foi resolvida
- **Evidência no HEAD:**
  - src/features/analytics/services/performanceService.ts:9-16 — init() continua condicionado a import.meta.env.PROD
  - src/features/analytics/services/performanceService.ts:19-22 — trackMetric ainda só chama logger.info, com o mesmo comentário 'In a real scenario...'
  - src/utils/logger.ts:29-34 — logger.info ainda só console.info em DEV e placeholder vazio em produção

### F346. F346 — Telas duplicadas /romaneios vs /expedicao e dois dashboards

- **Fonte:** `docs/qa/03-ACHADOS.md:3605` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma das duplicações foi resolvida; decisão do dono continua pendente
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:278,288 — rotas 'romaneios' e 'expedicao' ambas presentes
  - src/components/layout/sidebar/sidebarNavData.ts:82,112 — ambos os itens de menu ('Romaneios' e 'Expedição') ainda presentes
  - src/App.tsx:15,17 — Dashboard (pages/Dashboard) e Index (features/dashboard/pages/DashboardPage) ainda nas rotas / e /dashboard

### F347. F347 — Fronteira da feature inventory invertida (cyclic/ e inventory-page/ usados só fora)

- **Fonte:** `docs/qa/03-ACHADOS.md:3615` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - InventarioCiclico.tsx e inventory/InventoryPage.tsx não foram movidos para src/features/inventory/pages/
  - Os dois componentes InventoryStats.tsx continuam coexistindo sem renomeação
- **Evidência no HEAD:**
  - grep -rln 'features/inventory/components/cyclic/' src → só src/pages/InventarioCiclico.tsx
  - grep -rln 'features/inventory/components/inventory-page/' src → só src/pages/inventory/InventoryPage.tsx
  - src/features/inventory/pages/ continua só com EstoquePage.tsx (ls confirmado)

### F348. F348 — TriagemTimer, EstoqueToolbar órfãos e GeradorEtiquetas inacessível em EstoquePage

- **Fonte:** `docs/qa/03-ACHADOS.md:3625` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum botão foi adicionado para abrir GeradorEtiquetas
  - TriagemTimer.tsx e EstoqueToolbar.tsx continuam órfãos, não removidos nem religados
- **Evidência no HEAD:**
  - src/features/quality/components/TriagemTimer.tsx — único consumidor real é useTriagemTimer.ts (hook), FormularioTriagem.tsx importa só o hook (linha 21,53), nunca o componente TriagemTimer
  - grep -rln EstoqueToolbar src → só o próprio arquivo src/features/inventory/components/EstoqueToolbar.tsx (sem uso)
  - src/features/inventory/pages/EstoquePage.tsx:87,554 — setShowEtiquetas só aparece em onOpenChange, nunca chamado com true

### F349. F349 — Consultas sem .limit() em 9 arquivos de features (contra regra .limit(500))

- **Fonte:** `docs/qa/03-ACHADOS.md:3635` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos 9 arquivos recebeu .limit(500) ou filtro de janela de data
- **Evidência no HEAD:**
  - src/features/shipping/services/shippingService.ts:55-62 — listRomaneios ainda select('_, romaneio_itens(_)') + order, sem limit (o único .limit(1) do arquivo é em outra query, linha 287, não relacionada)
  - src/features/analytics/hooks/useCurvaABC.ts — 3 ocorrências de .select( e 0 de .limit(
  - src/features/picking/services/pickingService.ts, useKPIsOperacionais/index.ts, DemandForecastPage.tsx, NovoRecebimentoDialog.tsx, ImportarNFDialog.tsx, BoxForm.tsx, PortaPaleteForm.tsx — todos com .select( e 0 .limit( (grep -c confirmado)

### F350. F350 — 128 cores fixas fora do token semântico quebrando tema escuro

- **Fonte:** `docs/qa/03-ACHADOS.md:3645` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma substituição pelos tokens semânticos foi feita nos arquivos citados
  - Contagens exatas de ocorrências no achado original (33/22/19) não batem com a contagem atual (28/18/14) — não invalida o achado, mas a métrica numérica deveria ser ajustada
- **Evidência no HEAD:**
  - DashboardTriador.tsx: 33, ShippingPage.tsx: 22, TriagemPage.tsx: 19, InventoryStats.tsx (cyclic): 6 ocorrências de classes bg/text-<cor>-<n> contadas via grep — valores idênticos aos citados no achado
  - src/features/shipping/pages/ShippingPage.tsx:57 — Badge className='bg-blue-500', :60 'bg-orange-500' ainda presentes ao lado de 'bg-success text-success-foreground' no mesmo arquivo

### F415. F415 — Componentes de features acima do limite de 150 linhas

- **Fonte:** `docs/qa/03-ACHADOS.md:4327` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos 6 arquivos foi quebrado em subpastas; alguns até cresceram
- **Evidência no HEAD:**
  - wc -l: VolumeContagem.tsx 397 (era 406), EstoqueMapaTab.tsx 365 (era 363), ImportarNFDialog.tsx 374 (era 355), FotosLoteObrigatorias.tsx 254, DefeitoHistorico.tsx 238, novo-recebimento/FormFields.tsx 226 — todos continuam acima de 150 linhas

### F416. F416 — Camada features praticamente sem teste, nenhum teste de página

- **Fonte:** `docs/qa/03-ACHADOS.md:4337` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 0 de 15 páginas de feature com teste (igual ao achado original)
  - coverage.include não foi ampliado para pages/hooks
  - Os dois testes de alto retorno sugeridos (rota↔navigate, página em erro) não foram criados
- **Evidência no HEAD:**
  - find src/features -name '_.test.ts_' \| wc -l = 9 (era 3): pickingService.test.ts, shippingService.test.ts, + novos consertoService.test.ts, useEstoque.test.tsx, bulk-guards.test.ts, useDashboard.test.tsx, status-sistema.test.ts, useRealtimeKPIs.test.tsx, useOperationalLive.test.tsx
  - Nenhum dos 9 é teste de página (TriagemPage, RecebimentoPage, EstoquePage, PickingPage etc. de src/features/**/pages continuam sem teste)
  - vitest.config.ts:20 — coverage.include ainda é só ['src/services/**', 'src/features/**/services/**', 'src/lib/**'], igual ao citado no achado; páginas/hooks de features seguem fora do gate
