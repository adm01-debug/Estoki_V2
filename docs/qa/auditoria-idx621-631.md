# Auditoria (advogado da implementação) — idx 621-631 — HEAD 37217c6

Reverificação estática no checkout atual (`/home/user/Estoki_V2`, HEAD `37217c6`, 2026-11-28) dos 10 itens
abaixo, julgados `parcial`/`não implementado` por análise anterior. Tentativa deliberada de refutar cada
veredito (nomes alternativos, `features/` vs `pages/`, hooks, `_shared/`, migrations recentes,
`cron.schedule`, `invoke<T>(` multi-linha) — nenhum achou perna de implementação que derrubasse o
veredito proposto. Todos os 10 mantidos. Nenhum dos arquivos citados mudou entre `37217c6` e `origin/main`
(`git diff --name-only 37217c6 origin/main -- <arquivos>` vazio), então a evidência vale também na ponta
atual de `main`.

## idx 621 — F232 — Botões de impressão/exportação com toast fake → `parcial`

- `src/pages/Posicoes.tsx:192` — `onClick={() => toast.info(\`Imprimindo ${selectedIds.length}
  etiquetas...\`)}`, sem navegação para `/etiquetas` nem geração de PDF.
- `src/pages/Relatorios.tsx:253-322` — `handleExportPDF` (jsPDF/autoTable) e `handleExportExcel`
  (`exportToExcel`) são reais e usados em `onExportPDF`/`onExportExcel` na tabela principal
  (`src/pages/Relatorios.tsx:576-577`).
- `src/pages/Relatorios.tsx:630-631` — botão "Exportar CSV" da seção "Top SKUs (Movimentação)" continua
  sem `onClick`; `src/pages/Relatorios.tsx:638-640` passam `onExportPDF={() => {}}` /
  `onExportExcel={() => {}}` para o segundo `<RelatorioTable>`.

**Mantido**: `parcial`.

## idx 623 — F234 — Listas/KPIs sobre fatia parcial, sem paginação → `nao_implementado`

- `src/pages/Movimentacao.tsx:89` — `.limit(200)`; `:106-130` filtros Hoje/Semana/Mês ainda
  `list.filter(...)` client-side sobre os 200; `:137-146` `stats` (entradas/saídas/remanejamentos) ainda
  `movimentacoes.filter(...)`.
- `src/pages/inventory/StockMovementsPage.tsx:31,34` — `useMovimentacoes()` sem argumentos e
  `filteredMovements = movimentacoes.filter(...)` client-side; nenhum controle de paginação na página.
- `src/hooks/useAdjustments.ts:34-54` — query a `ajustes_estoque` sem `.limit()`.
- `src/pages/Ondas.tsx:57-63` — `fetchOndas()` sem `.limit()`.

**Mantido**: `nao_implementado`.

## idx 624 — F235 — Páginas com dados fixos no lugar de indicador real → `nao_implementado`

- `src/pages/Hub.tsx:24-29` — `setTimeout` simulando loading; `:31-81` array `projects` fictício (ex.
  "Unidade Belo Horizonte - Filial 04", `lastSync: "10 min atrás"`); `:83-88` `handleSync` com
  `setTimeout` e toast de sucesso sem chamada real.
- `src/pages/Rastreabilidade.tsx:125-130` — timeline com `date: "10:00"/"11:30"/"14:00"` fixos; `:166`
  `<Progress value={75} />`; `:182-185` "12" / "Peças Retidas" fixos.
- `src/pages/Romaneios.tsx:321` — `trend: "+12%"`; `:332-333` "Ocupação Frota" / `value: "88%"`.
- `src/pages/Relatorios.tsx:620` — card "Giro de Estoque" com `<div className="text-2xl font-bold">
  4.2x</div>` fixo.
- `src/pages/profile/ProfilePage.tsx:337,343,349` — "12" Triagens Hoje / "98.5%" Acuracidade Média /
  "2h 45m" Tempo de Sessão fixos.
- `src/pages/putaway/PutawayPage.tsx:229` — `Criada {new Date().toLocaleDateString()}` (data da
  renderização, não da tarefa).

**Mantido**: `nao_implementado`.

## idx 625 — F236 — OcupacaoVisual full scan a cada 30s, sem índice compatível → `nao_implementado`

- `src/pages/OcupacaoVisual.tsx:35-48` — query sem `.limit()`/`.range()`, com
  `.order("porta_palete").order("secao").order("nivel")` e `refetchInterval: 30000`.
- `src/pages/OcupacaoVisual.tsx:55-69` — `posicoesFiltradas` filtra zona/status/busca com `Array.filter`
  no cliente.
- `grep -rln "porta_palete" supabase/migrations` → só 2 arquivos, ambos com `porta_palete` como coluna de
  `CREATE TABLE`/seed (`supabase/migrations/20251216155903_52c599ec-...sql:23,42` e
  `supabase/migrations/20260512191304_f45b7ac0-...sql`); nenhum `CREATE INDEX` com essas 3 colunas.

**Mantido**: `nao_implementado`.

## idx 626 — F237 — Monitor operacional: full scan corrigido, mas polling duplicado continua → `parcial`

- `src/features/analytics/hooks/useOperationalLive.ts:49-50` — comentário "Tudo abaixo conta no servidor
  (head + count)"; `:59-144` as 3 queries antes full-scan (lotes/tarefas/posicoes_estoque) agora são
  `.select("id", { count: "exact", head: true })` por status, sem baixar linhas — correção real.
- `src/features/analytics/hooks/useOperationalLive.ts:52` — ainda chama `useRealtimeKPIs({ showToasts:
  false })`; `:237` — `refetchInterval: 30000, // Backup polling every 30s` convive com as invalidações
  por realtime do mesmo hook — duplicidade do achado não removida.

**Mantido**: `parcial` (full-scan corrigido; polling redundante com realtime não removido).

## idx 627 — F238 — N+1 em produtividade: 3 queries por operador → `nao_implementado`

- `src/hooks/useProdutividade.ts:92-114` — `for (const op of ops) { ... }` com `select` em
  `eventos_triagem` (`:94-99`), `select` em `tarefas` (`:102-107`) e `select().single()` em
  `gamificacao_usuarios` (`:110-114`), uma vez por operador, em série. Nenhum `.in("operador_id", ids)`.

**Mantido**: `nao_implementado`.

## idx 628 — F239 — N+1 de escrita em importação/automações → `nao_implementado`

- `src/components/ImportExport/ImportSection.tsx:47-100` — `for (let i = 0; i < results.data.length;
  i++)` com `.maybeSingle()` (`:69`) e `insert` (`:98`) por linha.
- `src/pages/Automacoes.tsx:105,146` — dois laços `for` com `update`/`insert` por lote e por produto.
- `src/features/receiving/components/ImportarNFDialog.tsx:102-129` — `for (const produto of
  nfeData.produtos)` com `select` (`:103-107`), `insert` (`:109-118`) e `mutateAsync` (`:121-129`) por
  item.
- `src/services/fornecedorScoreService.ts:183-204` — `for (const metrica of metricas) { ...
  supabase.from("fornecedor_scores").upsert({...}) }`, um upsert por fornecedor, não em lote (a chamada
  atual vem de `src/pages/FornecedoresAvancado.tsx` via `recalcularFornecedorScores()`, mas o padrão N+1
  persiste dentro do service).
- `src/hooks/usePermissions.ts:155-170` — `for (const update of permissionUpdates)` com `update`/`insert`
  por permissão.
- `src/hooks/useOfflineCache.ts:62-74` e `src/services/gamificacaoService.ts:69-81` — `for` por
  operação/definição, sem `.in()`/`insert(array)`.

**Mantido**: `nao_implementado`.

## idx 629 — F240 — Dashboards com 6-9 COUNT exact por refresh, invalidação global → `nao_implementado`

- `src/features/analytics/pages/RealtimeDashboardPage.tsx:41-69` — 8 queries com `count: "exact"` sobre
  produtos/posicoes_estoque/lotes/eventos_triagem/eventos_picking/alertas_historico/tarefas.
- `src/features/analytics/pages/RealtimeDashboardPage.tsx:156-186` — 6 canais realtime invalidando
  `["realtime-kpis"]` **e** `setInterval(..., 30000)` (`:183-186`) invalidando a mesma chave —
  duplicidade mantida.
- `src/features/dashboard/hooks/useDashboard.ts:106-139` — 6 `count: "exact"` e
  `.select("porta_palete, status").limit(2000)` na linha 139.
- `src/components/dashboard/SystemHealthHUD.tsx:16-19,33` —
  `.select("count", { count: "exact", head: true }).limit(1)` a cada 30s para medir latência; o
  `.limit(1)` não reduz o `COUNT`.

**Mantido**: `nao_implementado`.

## idx 630 — F241 — Realtime assina tabela inteira sem `filter` em 33/36 subscrições → `nao_implementado`

- `src/features/analytics/hooks/useRealtimeKPIs.ts:68-146` — canal `kpi-realtime-updates-...` com 9
  `.on("postgres_changes", { event: "*", schema: "public", table: ... })` (metricas_operacionais,
  posicoes_estoque, estoque_posicao, eventos_triagem, eventos_picking, tarefas, lotes,
  alertas_historico, rastreamento_historico), nenhum com `filter`.
- `grep -rn "postgres_changes" src/` → 36 ocorrências; `grep -rn "filter:" src/` → só 3 com filtro real:
  `src/features/picking/hooks/usePicking.ts:27` (`tipo=eq.separacao`),
  `src/hooks/useSubscription.ts:26` (genérico), `src/features/quality/pages/DashboardTriador.tsx:128`
  (`operador_id=eq.`).

**Mantido**: `nao_implementado`.

## idx 631 — F242 — Filtros quentes sem índice declarado → `nao_implementado`

- `grep -rniE "index[^;]*\(data_inicio" supabase/migrations` → nenhum resultado.
- `grep -rniE "index[^;]*on\s+(public\.)?lotes[^;]*status" supabase/migrations` → nenhum resultado.
- `grep -n metricas_operacionais supabase/migrations/*.sql | grep -i index` → nenhum resultado (tabela
  sem índice algum).
- `supabase/migrations/20260712221844_1c79c221-...sql:15-18` — `eventos_picking` só tem índices de FK
  (`operador_id`, `posicao_id`, `produto_id`, `tarefa_id`); nada em `created_at`/`data_inicio`.
- As 3 migrations novas entre `37217c6` e `origin/main`
  (`20261128230000_WMS_move_stock_chave_upsert.sql`, `20261129000000_WMS_move_stock_cast_enum.sql`,
  `20261130140000_UI_pagamentos_registro.sql`) não criam índice nenhum nessas colunas.

**Mantido**: `nao_implementado`.

---

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_014nTibV9CSKZddCUv2wsoXf
