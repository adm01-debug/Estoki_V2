# Páginas órfãs (nenhuma rota carrega)

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 33 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 7.

### V1. Pasta src/components/ia: PrevisaoDemandaIA duplicada e morta

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** ENCERRADO em 07/12: `src/components/ia/PrevisaoDemandaIA.tsx` removido (zero importadores, confirmado por grep). A previsao por IA continua viva na rota: `DemandForecastPage.tsx:76` usa `useDemandForecast()`, que chama a edge `previsao-demanda` com os dados de entrada — o componente morto era subconjunto dela.
- **Revisao de 08/12 (byte a byte):** conferido o conteudo do arquivo apagado contra a tela viva. Os campos `demanda_prevista`, `tendencia`, `confianca` e `recomendacao` ja eram renderizados na tabela da `DemandForecastPage`; so o `resumo` narrativo da IA e o `periodo` analisado se perderam. Restaurados: `useDemandForecast` passou a expor `resumoIA`/`periodoIA` e a tela mostra o bloco "Resumo da Analise" acima da tabela.
- **Problema:** src/components/ia/PrevisaoDemandaIA.tsx (203 l) chama aiInvoke('previsao-demanda'), mas a rota /previsao-demanda carrega src/features/analytics/pages/DemandForecastPage.tsx (cuja função também se chama PrevisaoDemandaIA). O componente da pasta ia não é importado.
- **O que falta:**
  - components/ia/PrevisaoDemandaIA.tsx continua sem nenhum importador
- **Evidência no HEAD:**
  - src/components/ia/PrevisaoDemandaIA.tsx continua existindo, sem importador externo (grep vazio)
  - src/routes/featureRoutes.tsx:40,297,302 confirma que a rota /previsao-demanda carrega @/features/analytics/pages/DemandForecastPage
  - src/features/analytics/pages/DemandForecastPage.tsx:72 'export default function PrevisaoDemandaIA()' — a função roteada tem o mesmo nome, mas é outro arquivo

### V2. Pasta src/components/movimentacao não usada pela tela /movimentacao

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** PRESERVADO. `src/pages/Movimentacao.tsx` (roteada) cobre o fluxo inteiro inline; os 4 componentes sao implementacao alternativa sem consumidor. Nao foram ligados porque isso exigiria reescrever a pagina (churn alto, risco de regressao) e nao foram apagados porque sao trabalho de outro agente sem equivalente byte a byte.
- **Problema:** MovimentacaoDetalhesForm, MovimentacaoHistorico, MovimentacaoTipoSelector e movimentacaoHelpers não são importados; src/pages/Movimentacao.tsx (241 l) implementa tudo inline e não importa nenhum deles.
- **O que falta:**
  - Os 4 arquivos de components/movimentacao continuam sem nenhum importador
- **Evidência no HEAD:**
  - src/components/movimentacao/ ainda tem MovimentacaoDetalhesForm.tsx, MovimentacaoHistorico.tsx, MovimentacaoTipoSelector.tsx, movimentacaoHelpers.ts
  - src/pages/Movimentacao.tsx:1-16 (imports completos) não referencia nenhum arquivo de components/movimentacao
  - grep -rln 'components/movimentacao' src (fora da própria pasta) → vazio

### V3. Pasta src/components/onboarding: tour duplicado e morto

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** PRESERVADO. `components/common/OnboardingTour` executa o tour via AppLayout; `components/onboarding/OnboardingTour.tsx` e a variante com Provider/contexto (`useOnboardingTour`), sem consumidor. Mantida.
- **Problema:** src/components/onboarding/OnboardingTour.tsx (201 l, OnboardingTourProvider/useOnboardingTour) não é importado; o AppLayout carrega src/components/common/OnboardingTour.
- **O que falta:**
  - components/onboarding/OnboardingTour.tsx (OnboardingTourProvider/useOnboardingTour) continua sem importador
- **Evidência no HEAD:**
  - src/components/onboarding/OnboardingTour.tsx continua existindo, sem importador externo (grep vazio fora da própria pasta)
  - src/components/layout/AppLayout.tsx:7-8 'import("@/components/common/OnboardingTour")' + uso em :76/181 — AppLayout carrega a versão de components/common, não a de components/onboarding

### V4. Pasta src/components/wms (18 componentes WMS) não usada por nenhuma página roteada

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** PRESERVADO - biblioteca de apresentacao (componentes por props). Ligar os 18 exigiria criar telas novas (escopo de feature, nao de correcao) e apaga-los perderia trabalho de outro agente.
- **Problema:** BarcodeDisplay, BatchInfo, BinGrid, CarrierLogo, CycleCountCard, ExpirationWarning, InventoryCard, LocationPicker, PackingSlip, PickList, ProductCard, PutawayList, QualityStatus, ReorderAlert, SerialNumber, ShipmentTracker, StockLevelIndicator, WarehouseMap — 0 de 18 alcançados a partir de main.tsx. São componentes de apresentação por props (ex.: WarehouseMapProps), sem acesso a dados.
- **O que falta:**
  - 0 de 18 componentes de components/wms alcançados a partir de qualquer rota
- **Evidência no HEAD:**
  - src/components/wms/ ainda tem os 18 arquivos (BarcodeDisplay ... WarehouseMap)
  - Checado um a um: grep -rl 'components/wms/<Nome>' src (fora da própria pasta) → 0 ocorrências para todos os 18 componentes

### V5. /admin/api sem item de menu

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Desfecho:** ENCERRADO (ja estava na main antes desta rodada): `src/components/layout/sidebar/sidebarNavData.ts:308` tem `{ path: "/admin/api", icon: Code2, label: "Portal de APIs" }`. O documento estava desatualizado.
- **Problema:** A rota existe (admin only), mas nenhum menu ou link do app aponta para /admin/api.
- **O que falta:**
  - Nenhuma entrada de menu/link leva a /admin/api
- **Evidência no HEAD:**
  - src/routes/adminRoutes.tsx:49-58 — rota 'admin/api' existe, restrita a allowedRoles=['admin']
  - grep 'admin/api' em src/ inteiro: só o próprio arquivo de rota, nenhum menu/componente aponta para a página

### V6. Pastas de UI genérica inteiras sem uso: display, feedback, navigation, a11y; data 19/20 e forms 45/46 mortos

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Desfecho:** PRESERVADO - biblioteca de UI. `a11y/SkipLinks` ja esta ligado em `AppLayout`; `display`, `feedback` e `navigation` seguem sem consumidor por falta de tela, nao por defeito.
- **Problema:** display (14: StatCard, Timeline, QRCode...), feedback (11: Alert, Banner, Confetti, EmptyState, ErrorState...), navigation (6: Wizard, Stepper, Spotlight, Navbar...), a11y (6: SkipLinks, FocusTrap, LiveRegion...) com 0 alcançáveis. Em data só VirtualizedTable é usado (DataGrid, PivotTable, TreeTable, EditableTable, DataImporter, BulkActionsBar... mortos); em forms só OTPInput (CPFInput, CNPJInput, CEPInput, CurrencyInput, SignaturePad, RichTextEditor... mortos). Em ui, 46 de 83 arquivos não são
- **O que falta:**
  - display, feedback, navigation seguem sem consumidor realmente alcançável a partir de rota; só a11y (via SkipLinks/AppLayout) corrigiu um dos quatro
- **Evidência no HEAD:**
  - a11y/SkipLinks.tsx agora é importado e usado por src/components/layout/AppLayout.tsx:7,76 (todas as páginas passam por AppLayout) — adicionado no commit be8351c (#237, 'skip link vira o primeiro foco'), ausente em 1412962
  - navigation (6 arq.: Wizard, Stepper, Spotlight, Navbar...) continua com 0 arquivos alcançáveis
  - display/OptimizedImage.tsx só é importado por src/components/wms/ProductCard.tsx, que por sua vez (idx186) não tem nenhum importador — cadeia morta, display continua efetivamente 0 alcançável na prática

### V7. Pastas de componentes inteiras sem página roteada: maps, print, dnd, versioning, filters, export, search, camera, kpi, user

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Desfecho:** PRESERVADO - biblioteca. `dnd/Sortable` (Relatorios), `versioning/VersionHistory` (ProdutoDetailDialog) e `filters/SavedFiltersDropdown` (6 paginas) ja estao ligados a rotas; `maps`, `print`, `export`, `search`, `camera`, `kpi`, `user` seguem sem tela que os use.
- **Problema:** 0 arquivos alcançados em: maps (MapCluster/Container/Marker/Popup/Route), print (PrintButton/Footer/Header/Layout/Preview), dnd (Draggable/Droppable/KanbanBoard/Sortable/DragHandle — /kanban usa outro), versioning (VersionHistory), filters (FilterBar, SavedFiltersDropdown), export (ExportButton), search (AdvancedSearch), camera (PhotoCapture), kpi (KPICard/KPIGrid), user (UserMenu).
- **O que falta:**
  - maps, print, export, search, camera, kpi, user continuam 100% mortos
  - Em dnd só Sortable vive; em filters só SavedFiltersDropdown vive (FilterBar morto)
- **Evidência no HEAD:**
  - dnd/Sortable.tsx agora é importado por src/pages/Relatorios.tsx:58 (dentro do builder drag-and-drop, linhas 412-581), rota ativa via src/routes/analyticsRoutes.tsx:7 — adicionado no commit c3a6f5b (#158), que não existia em 1412962
  - versioning/VersionHistory.tsx agora é importado por src/components/produtos/ProdutoDetailDialog.tsx:31,188, que é usado por src/pages/Produtos.tsx (roteada via src/routes/wmsRoutes.tsx:20) — adicionado no commit b907903 (#330)
  - filters/SavedFiltersDropdown.tsx agora é importado por 6 páginas roteadas: src/pages/Movimentacao.tsx:3, Lotes.tsx:1, AlertasInteligentes.tsx:22, GestaoTarefas.tsx:40, Romaneios.tsx:1, Produtos.tsx:16 — adicionado no commit f1e385b (#359, 'filtros salvos ganham tela'); confirmado ausente em 1412962 (git show 1412962:src/pages/Movimentacao.tsx sem a linha)
