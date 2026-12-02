# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — paginas-ui

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 6                  | 6        | 7          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F229. F229 — Armazenamento com dados falsos "real-time" e fila simulada

- **Fonte:** `docs/qa/03-ACHADOS.md:2391` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Cronômetro 'Tempo Decorrido' hardcoded em 00:04:12 em vez de calcular a partir de startTime
  - Card 'Auditoria de Capacidade (Real-time)' com valores de volume/piso/compatibilidade fixos
  - Botão de check-in ainda é setTimeout simulado, não integra scanner real
- **Evidência no HEAD:**
  - CORRIGIDO: fila deixou de ser simulada — src/pages/Armazenamento.tsx:161-183 agora busca `supabase.from("tarefas").select(...).eq("tipo","armazenagem").in("status",["pendente","atribuida"])` e popula com `mapearTarefasArmazenagem(data)` (commit beb469c, E-161, #235)
  - AINDA FALSO: src/pages/Armazenamento.tsx:337 `<p className="font-mono text-lg font-bold">00:04:12</p>` continua hardcoded sob 'Tempo Decorrido', apesar de `startTime` (linha 147) existir e já ser usado para calcular `timeInSeconds` em outro ponto (linha 267)
  - AINDA FALSO: src/pages/Armazenamento.tsx:391-420 card 'Auditoria de Capacidade (Real-time)' com `Disponível: 1.45m³` fixo, `<Progress value={15}/>`, `<Progress value={21}/>` e 'Compatibilidade 100%' hardcoded

### F230. F230 — Botões navegam para rotas inexistentes (404)

- **Fonte:** `docs/qa/03-ACHADOS.md:2401` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - EstoquePage.tsx ainda ignora o query param ?posicao= vindo do Scanner
- **Evidência no HEAD:**
  - CORRIGIDO: rota `inventario/:id` existe em src/routes/wmsRoutes.tsx:187-194 carregando `InventarioCicloDetalhe` (InventarioCiclico.tsx:185-186 navega para ela)
  - CORRIGIDO: rota `recebimento/:id` existe em src/routes/wmsRoutes.tsx:111-118 carregando `ConferenciaRecebimento` (Scanner.tsx:85 navega para ela)
  - CORRIGIDO: rota `triagem/:id` existe em src/routes/wmsRoutes.tsx:71-78 carregando `FormularioTriagem` (Scanner.tsx:89 navega para ela)

### F231. F231 — 24 botões sem handler: ações principais de Qualidade, Pedidos e Inventário não têm como ser executadas

- **Fonte:** `docs/qa/03-ACHADOS.md:2411` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - QualityPage.tsx: 'Nova Inspeção' continua sem handler/dialog
  - InventoryPage.tsx: 'Exportar' e 'Nova Contagem' continuam sem handler
  - StockMovementsPage.tsx: 5 botões (Filtrar, Exportar, toggle lista/grade, Ver detalhes) continuam sem handler
  - ProfilePage.tsx: botões de segurança 'Alterar' senha e 'Encerrar outras sessões' continuam sem handler
- **Evidência no HEAD:**
  - src/pages/orders/OrdersPage.tsx:210-211 'Novo Pedido' agora tem onClick={() => setDialogAberto(true)} — corrigido
  - src/pages/orders/OrdersPage.tsx:293-304 'Gerenciar' agora é <Button asChild><Link to={`/pedidos/${pedido.id}`}> — corrigido
  - src/pages/quality/QualityPage.tsx:68-70 '<Button className="gap-2"><Plus/> Nova Inspeção</Button>' ainda sem onClick

### F232. F232 — Botões de impressão e exportação exibem toast de sucesso sem executar a ação

- **Fonte:** `docs/qa/03-ACHADOS.md:2421` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Posicoes.tsx: impressão de etiquetas selecionadas continua fake (toast sem ação real)
  - Relatorios.tsx: a tabela 'Top SKUs (Movimentação)' continua com export vazio e botão CSV sem handler
- **Evidência no HEAD:**
  - src/pages/Posicoes.tsx:192 ainda `onClick={() => toast.info('Imprimindo ${selectedIds.length} etiquetas...')}` — não navega para /etiquetas nem gera PDF
  - src/pages/Relatorios.tsx:253-291 handleExportPDF (jsPDF/autoTable) e :302-320 handleExportExcel (exportToExcel) agora reais, usados em onExportPDF/onExportExcel na linha 576-577
  - src/pages/Relatorios.tsx:631 botão 'Exportar CSV' da seção 'Top SKUs' continua sem onClick, e :639-640 ainda passam onExportPDF={() => {}} / onExportExcel={() => {}} para o segundo <RelatorioTable>

### F234. F234 — Listas e KPIs operacionais calculados sobre fatia parcial dos dados, sem paginação

- **Fonte:** `docs/qa/03-ACHADOS.md:2441` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos 6 locais do achado foi alterado: agregações continuam no cliente sobre fatia fixa, sem paginação real nem agregação por período no banco
- **Evidência no HEAD:**
  - src/pages/Movimentacao.tsx:89 ainda `.limit(200)`; :137-143 Entradas/Saídas/Remanejamentos ainda `movimentacoes.filter(...)` sobre os 200; :106-130 filtros Hoje/Semana/Mês ainda client-side dentro dos 200
  - src/pages/inventory/StockMovementsPage.tsx:31 ainda `useMovimentacoes()` sem argumentos (pageSize default 50) e sem nenhum controle de paginação na página (grep por Pagination/setPage/fetchMovimentacoes retornou vazio)
  - src/hooks/useAdjustments.ts:34-45 query a 'ajustes_estoque' ainda sem .limit()

### F235. F235 — Páginas com dados fixos no lugar de indicador real

- **Fonte:** `docs/qa/03-ACHADOS.md:2451` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos indicadores citados foi ligado a dado real ou removido
- **Evidência no HEAD:**
  - src/pages/Hub.tsx:31-78 array 'projects' com unidades fictícias (ex. 'Unidade Belo Horizonte - Filial 04', lastSync:'10 min atrás') e :25 setTimeout/:83-85 handleSync simulado continuam intactos
  - src/pages/Rastreabilidade.tsx:125-127 timeline com date:'10:00'/'11:30'/'14:00' fixos, :166 <Progress value={75}/> e :184 'Peças Retidas' continuam
  - src/pages/Romaneios.tsx:321 trend:'+12%' e :332-333 'Ocupação Frota'/value:'88%' continuam

### F372. F372 — Falha ao carregar dados mostrada como lista vazia em vez de erro

- **Fonte:** `docs/qa/03-ACHADOS.md:3888` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - src/pages/inventory/StockMovementsPage.tsx ainda não consome o error do hook
  - src/pages/InventarioCiclico.tsx ainda não trata estado de erro (só loading)
- **Evidência no HEAD:**
  - src/pages/orders/OrdersPage.tsx:216-220: `pedidosQuery.isLoading ? <PageLoader/> : pedidosQuery.isError ? <ErrorState message={mensagemDeErro(pedidosQuery.error)} onRetry={...}/> : ...` — já trata os 3 estados
  - src/pages/quality/QualityPage.tsx:16,124-129: `const {inspections, isLoading, isError, refetch} = useQualityControl();` e `{isError ? <ErrorState .../> : isLoading ? <Skeleton/> : ...}` — já trata erro
  - src/pages/Posicoes.tsx:59-60,113-121: desestrutura `error` do `useEstoque()` e renderiza `<ErrorState message="Não foi possível carregar as posições." onRetry={() => refetch()}/>` quando `error` existe

### F373. F373 — Toast de erro disparado no corpo de render em Ondas

- **Fonte:** `docs/qa/03-ACHADOS.md:3898` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - não foi movido para useEffect(() => { if (error) toast.error(...) }, [error]) como no exemplo citado
- **Evidência no HEAD:**
  - src/pages/Ondas.tsx:71-81: `const {data: ondas=[], isLoading: loading, error} = useQuery({...}); if (error) toast.error("Erro ao carregar ondas de separação");` — a linha do toast continua solta no corpo do componente, fora de `useEffect`, só deslocou de :79 para :81

### F374. F374 — Páginas sem i18n: texto fixo em português

- **Fonte:** `docs/qa/03-ACHADOS.md:3908` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma das 77 páginas usa useTranslation/t()
- **Evidência no HEAD:**
  - `grep -rl "useTranslation" src/pages --include="*.tsx"` (excluindo **tests**) retorna 0 arquivos
  - `find src/pages -name "*.tsx" -not -path "*__tests__*" \| wc -l` = 77 (cresceu de 72 no achado original, mas nenhuma usa i18n)

### F375. F375 — Configurações salvam só em localStorage com atraso artificial

- **Fonte:** `docs/qa/03-ACHADOS.md:3918` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Persistência 100% local via localStorage, sem tabela; atraso artificial de 500ms via setTimeout permanece
- **Evidência no HEAD:**
  - src/pages/Configuracoes.tsx:54-66: lê de `localStorage.getItem("app-configuracoes")`
  - src/pages/Configuracoes.tsx:68-80: `handleSalvar` grava em `localStorage.setItem("app-configuracoes", ...)` e usa `setTimeout(() => {...; toast({title:"Configurações salvas!", ...})}, 500)` — nenhuma chamada Supabase no arquivo

### F376. F376 — Telas concorrentes para o mesmo dado (movimentação/inventário/qualidade)

- **Fonte:** `docs/qa/03-ACHADOS.md:3928` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma rota antiga foi removida/redirecionada; duas gerações de tela coexistem roteadas com limites diferentes
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:92 (`movimentacao`), :360 (`inventory/movements`), :176/:188 (`inventario`), :350 (`inventory`), :340 (`qualidade`), :62/:72 (`triagem`) — todas as rotas duplicadas continuam declaradas
  - src/pages/Movimentacao.tsx:83-89: consulta `rastreamento_historico` com `.limit(200)`
  - src/pages/inventory/StockMovementsPage.tsx:31 usa `useMovimentacoes` (pageSize 50 em src/services/movimentacaoService.ts) — limites ainda diferentes entre as duas telas

### F421. F421 — Páginas acima do limite de 150 linhas com regra de negócio embutida

- **Fonte:** `docs/qa/03-ACHADOS.md:4401` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - extrair parsePosicaoCodigo/calcularSugestoes de Armazenamento.tsx para src/features/inventory com teste unitário — não feito
- **Evidência no HEAD:**
  - wc -l src/pages/_.tsx src/pages/_/*.tsx \| awk '$1>150' = 59 arquivos acima de 150 linhas (de 92 páginas .tsx no HEAD); Romaneios.tsx 668, Relatorios.tsx 649, Armazenamento.tsx 559, Etiquetas.tsx 531
  - src/pages/Armazenamento.tsx:58-67 `parsePosicaoCodigo` e `calcularSugestoes` ainda implementam todo o escore de endereçamento (peso/nível, rotatividade, zona ergonômica) dentro do arquivo da página, sem extração para src/features ou src/lib

### F422. F422 — Uso de `any` nas páginas desliga a checagem de tipos nos pontos de gravação

- **Fonte:** `docs/qa/03-ACHADOS.md:4411` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - ainda há `as any` em múltiplos caminhos de escrita (upsert/update) em outras páginas além das duas corrigidas
  - Posicoes.tsx:85,103,342 continua com `(p: any)` em leitura/exibição
- **Evidência no HEAD:**
  - src/pages/AjustesEstoque.tsx: não há mais `as any` perto da gravação; `newAdj` agora é tipado explicitamente (linhas 69-77) e `mutateAsync` não usa `as any`
  - src/pages/orders/OrdersPage.tsx: `grep -n "any" src/pages/orders/OrdersPage.tsx` não retorna nenhuma ocorrência — o `useState<any[]>([])` citado foi removido
  - mas `grep -rn ": any\\|<any>\\|as any" src/pages/*.tsx src/pages/*/*.tsx` ainda retorna 35 ocorrências, incluindo caminhos de escrita: src/pages/RelatoriosAgendados.tsx:89,106,134 (`} as any)`), src/pages/admin/SettingsPage.tsx:70-71 (`.upsert({...} as any)`), src/pages/EndereçamentoAutomatico.tsx:194 (`.update({status:...} as any)`), src/pages/AprovacaoMovimentacoes.tsx:65, src/pages/Armazenament
