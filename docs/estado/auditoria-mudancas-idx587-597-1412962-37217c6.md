# Auditoria — lente cética da mudança (idx 587, 589–597)

HEAD verificado: `37217c6` (main, 28/11/2026). Baseline de comparação: commit `1412962`.
Fonte dos vereditos propostos: `rv_neg.json` (relatório automático). Cada item abaixo foi
reaberto no HEAD e, quando necessário, comparado com `git show 1412962:<arquivo>` ou `git log`.
Nenhuma migration, script ou código foi executado — toda confirmação é leitura estática do
chechout atual (arquivo:linha).

## idx 587 — Todas as tabelas públicas com RLS habilitado e ao menos uma policy

**Veredito: mantido = `parcial`** (mudou: melhorou)

- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:19,92,96-101` — `suppliers`,
  `reorder_suggestions` e `stock_alerts` nascem com `CREATE TABLE`, `ENABLE ROW LEVEL SECURITY` e
  `GRANT` (confirmado lendo o arquivo).
- `supabase/migrations/20261123080000_WMS_system_settings.sql:4,15,17-42` — `system_settings` tem
  `CREATE TABLE`, `ENABLE ROW LEVEL SECURITY`, 4 `CREATE POLICY` e `GRANT` para `authenticated`/`anon`.
- `supabase/migrations/20261130090000_FLAGS_feature_flags.sql:33,35-38` — `feature_flags` tem
  `enable row level security` (linha 33) e `revoke`/`grant` explícitos (linhas 35-38): antes só
  havia `CREATE TABLE`.
- `supabase/migrations/20261127200000_WMS_entity_versions.sql:66-69` — `entity_versions` tem
  `revoke all ... from anon/authenticated` e `grant select, insert ... to authenticated` + `grant
  all ... to service_role` (linhas 66-69).
- `locations` já tinha `CREATE TABLE` em
  `supabase/migrations/20260522135907_d6535911-4dd9-4eed-9112-efc0ed8e5940.sql:15` — migration
  anterior ao HEAD; não é uma correção nova deste período.
- `grep -rl "CREATE TABLE.*units_of_measure\|categories\b\|carriers\b|order_statuses"
  supabase/migrations/` — vazio para as 4 tabelas do `seed.sql`: continuam sem `CREATE TABLE`.
- `grep -ni grant supabase/migrations/20251230000001_create_audit_log_table.sql` — vazio:
  `audit_log` continua sem `GRANT` explícito.
- A verificação é estática (lê `.sql`, não `pg_policies`/`pg_class` em produção); `scripts/rls-audit.mjs`
  não foi executado nesta checagem.

Lacunas finais: `units_of_measure`, `categories`, `carriers`, `order_statuses` sem `CREATE TABLE`;
`audit_log` sem `GRANT` explícito; RLS real em produção é NÃO VERIFICADO (checagem estática).

## idx 589 — Verificação pós-migração: 4 RPCs retornam 401 com chave anon

**Veredito: mantido = `nao_verificavel_estaticamente`** (mudou: melhorou)

- `docs/SECURITY.md:92` — "Verificação pós-migração: as 4 RPCs acima retornam **401** via PostgREST
  com a chave anônima." Afirmação sem log/execução anexada no repo (confirmado, linha exata).
- `find . -iname grants-baseline.json` — vazio; só existe `scripts/db-audit/grants-baseline.sql`
  (não o `.json` citado como prova). Sem snapshot de grants committado.
- 3 migrations de infraestrutura fecham `EXECUTE` de `anon`/`PUBLIC` por catálogo, confirmadas no
  HEAD: `supabase/migrations/20261124120000_SEC_revoke_anon_execute.sql`,
  `20261129100000_SEC_revoke_anon_todas_funcoes.sql` e
  `20261129150000_SEC_anon_preserva_privilegio_authenticated.sql` (esta última corrige regressão da
  anterior — linhas 3, 27-39 revogam/concedem por função específica).
- `.github/workflows/db-manifesto.yml` existe, mede grants reais (`ler-banco`), mas dispara só em
  push a `supabase/migrations/**`, cron semanal e `workflow_dispatch` — `grep -n "db-manifesto"
  .github/workflows/qa.yml` vazio: não é gate obrigatório de PR.

Lacunas finais: sem `grants-baseline.json` committado; 401 real só se confirma chamando o PostgREST
em produção (db-manifesto.yml não bloqueia PR).

## idx 590 — 47 ocorrências de Math.random em src/ (possível KPI falso)

**Veredito: mantido = `implementado`** (mudou: melhorou)

- `grep -rn "Math.random(" src | wc -l` → **36** (era 47).
- `src/features/dashboard/components/SystemHealthMonitor.tsx` — `grep -n random` vazio; lê
  `supabase.from("db_health_snapshots")` (linha 17, confirmado).
- `src/components/charts/TriagemCharts.tsx`, `src/pages/Produtividade.tsx`,
  `src/features/analytics/pages/DemandForecastPage.tsx` — `grep -n random` vazio nos 3.
- `src/components/charts/ModuleCharts.tsx`, `src/hooks/useWeightScale.ts`, `src/hooks/useRFID.ts` —
  `ls` confirma: não existem mais no HEAD.
- `src/hooks/useBalanca.ts` — `grep -n random` vazio.
- `src/features/dashboard/pages/DashboardPage.tsx:63-64` — `ocupacaoBoxes` vem de
  `estatisticas.taxaOcupacaoBox` (ver idx 596), não mais de `taxaOcupacao * 0.82`.
- Spot-check dos usos restantes: `src/hooks/useProdutos.ts:35` e `src/config/analytics.ts:60` usam
  `Math.random()` só para id de canal realtime / session id — não é dado de KPI exibido.

Lacunas finais: nenhuma.

## idx 591 — Arquitetura feature-first do módulo Dashboard

**Veredito: mantido = `parcial`** (mudou: melhorou)

- `src/App.tsx:15-17` — confirmado: `Dashboard` (`./pages/Dashboard`), `DashboardOperacional`
  (`./pages/DashboardOperacional`) e `Index` (`./features/dashboard/pages/DashboardPage`) são 3
  lazy imports distintos; rotas em `/dashboard`, `/monitor` e `/` (índice) respectivamente
  (linhas 37-53).
- `src/pages/DashboardPage.tsx` — `ls` confirma: não existe mais (era a página morta paralela).
- `src/config/menu.ts` e `src/components/layout/SimpleSidebar.tsx` continuam existindo;
  `src/components/layout/index.ts:2` ainda re-exporta `SimpleSidebar`; `grep -rln
  'from ".*components/layout"'` em `src` (excluindo o próprio barrel) retorna vazio: nenhum
  arquivo importa o barrel.

Lacunas finais: dois dashboards continuam fora de um único módulo feature-first (`/dashboard` em
`src/pages/Dashboard.tsx` vs `/` em `features/dashboard`); `config/menu.ts` e `SimpleSidebar.tsx`
continuam código morto.

## idx 592 — Curva ABC

**Veredito: mantido = `parcial`** (mudou: melhorou)

- `src/pages/CurvaABC.tsx` — `ls` confirma: não existe mais.
- `src/services/abcService.ts` — só referenciado por `src/services/index.ts` (barrel).
  `src/hooks/useABCAnalysis.ts` — sem importador em `src` fora de si mesmo. Ambos mortos.
- `src/features/analytics/pages/ABCAnalysisPage.tsx:16` —
  `const { produtos, loading, recalcular, getEstatisticas } = useCurvaABC();` — `error` não é
  desestruturado nem usado.
- `src/features/analytics/hooks/useCurvaABC.ts:189-196` — comentário explícito: "A classificacao e
  calculada no navegador ... nao existe persistencia em produtos.curva_abc" — confirma que
  "Atualizar" só invalida cache, por design documentado.
- Edge `abc-analysis`: `grep -rln "abc-analysis" src supabase/functions .github` mostra
  `src/hooks/useABCAnalysis.ts` (morto) e `src/pages/admin/SimulationPage.tsx` como únicos
  chamadores em `src` — produção real só via `SimulationPage.tsx`.

Lacunas finais: estado de erro ignorado em `ABCAnalysisPage.tsx`; `abcService.ts` e
`useABCAnalysis.ts` continuam código morto; `abc-analysis` sem chamador de produção fora de
simulação/teste.

## idx 593 — Dashboard /monitor (OperationalMonitorPage)

**Veredito: mantido = `parcial`** (mudou: melhorou)

- `src/features/analytics/pages/OperationalMonitorPage.tsx:195-198` — confirmado:
  `if (error && !data) { return <ErrorState message={error.message} onRetry={() => refetch()} /> }`.
- `src/App.tsx:44-55` — a rota `monitor` está dentro do `<Route path="/" element={<AppLayout />}>`
  geral, sem `ProtectedRoute`/`allowedRoles` (diferente de `analyticsRoutes`, que usa
  `ProtectedRoute allowedRoles={[...]}`).
- `src/features/analytics/hooks/useOperationalLive.ts:237` — `refetchInterval: 30000,` confirmado.

Lacunas finais: rota `/monitor` continua sem `ProtectedRoute` por papel; funcionamento "live" em
produção continua NÃO VERIFICADO (depende de deploy/dados reais).

## idx 594 — Edge function calculate-kpis

**Veredito: mantido = `parcial`** (mudou: melhorou)

Lido `supabase/functions/calculate-kpis/index.ts` por completo:
- Linhas 10-11: `const recusaSemSessao = await exigirSessao(req); if (recusaSemSessao) return
  recusaSemSessao;` — autenticação obrigatória (antes qualquer JWT passava).
- Sem Zod (`grep -n "zod\|z\\."` vazio) e sem `withLogging` (`grep -n withLogging` vazio).
- Linhas 20-23 (`eventos_triagem`) e 25 (`posicoes_estoque`): `select("*")` sem `.limit()`.
- Linhas 40-44: `supabase.from("metricas_operacionais").insert({ tipo, valor, dados })` — a
  tabela real (`supabase/migrations/20251216161833_fa29eba2-ada4-4094-bacd-834357f7de93.sql:2-45`)
  não tem colunas `tipo`, `valor` ou `dados` (schema real: `data`, `itens_triados`,
  `tempo_total_triagem_minutos`, etc.); nenhuma das outras 4 migrations que tocam
  `metricas_operacionais` faz `ALTER TABLE` adicionando essas colunas. O `insert` não desestrutura
  `error`, logo falha silenciosamente.
- Chamadores: só `src/pages/admin/SimulationPage.tsx` e `supabase/functions/simulation-test/index.ts`
  em `src`/`supabase/functions`; `grep -rn calculate-kpis supabase/migrations
  .github/workflows` só acha a função listada em `deploy-functions.yml` (deploy, não cron) — sem
  `cron.schedule` nem `pg_net` chamando a função.

Lacunas finais: sem Zod e sem `withLogging`; `insert` grava em colunas inexistentes com erro
ignorado; `select` sem `.limit()`; sem chamador de produção/cron.

## idx 595 — Edge function dashboard-stats

**Veredito: mantido = `parcial`** (mudou: melhorou)

Lido `supabase/functions/dashboard-stats/index.ts` por completo:
- Linhas 10-12: `DashboardStatsSchema = z.object({ dias: z.coerce.number()... })` — Zod real.
- Linhas 16-17: `exigirSessao(req)` obrigatório.
- Linhas 31-33: `supabase.rpc("get_dashboard_metrics", { _dias: parsed.data.dias })`.
- Linhas 45-57: resposta com `audit`, `alertas`, `notificacoes`, `generated_at` vindos da RPC —
  não é mais stub.
- Linha 59: `erroInterno(req, error, "dashboard-stats")`; `supabase/functions/_shared/envelope.ts:111-123`
  confirma que `erroInterno` responde 500 para erro não tratado (exceto `ErroPublico`, que usa seu
  próprio status) — já não é mais 400 fixo.
- `grep -n withLogging` no arquivo: vazio.
- `grep -rn 'dashboard-stats' src` — todas as ocorrências em `useDashboard.ts` e
  `useRealtimeKPIs.ts` são `queryKey`/`invalidateQueries` do React Query (cache local);
  `grep -rn 'functions.invoke("dashboard-stats"' src` → vazio. `SimulationPage.tsx:41` chama a
  função, mas como teste de simulação, não como fluxo de produção.

Lacunas finais: sem `withLogging`; sem chamador real via `functions.invoke` em produção — só chave
de cache local.

## idx 596 — Feature page src/features/dashboard/pages/DashboardPage.tsx

**Veredito: mantido = `parcial`** (mudou: melhorou)

- `src/features/dashboard/pages/DashboardPage.tsx:62-71` — `ocupacaoBoxes` vem de
  `Math.round(estatisticas.taxaOcupacaoBox)`, e `src/features/inventory/hooks/useEstoque.ts:124-132`
  confirma `taxaPorTipo("box")` calculado por tipo real de posição, com comentário citando
  "E-153: o painel inferia 'boxes' como 82% da taxa global" — não há mais `* 0.82`.
- `SystemHealthMonitor` (usado nesta página) deixou de usar `Math.random` — ver idx 590.
- `grep -n "error|Error" src/features/dashboard/pages/DashboardPage.tsx` — vazio: a página
  continua sem tratamento de erro explícito (os hooks `useDashboard`, `useAtividadeRecente`,
  `useRecebimentos`, `useEstoque` não têm seu erro exibido na UI).

Lacunas finais: página continua sem estado de erro explícito.

## idx 597 — KPIs operacionais

**Veredito: mantido = `parcial`** (mudou: melhorou)

- `src/pages/KPIsOperacionais.tsx` — `ls` confirma: não existe mais (era o re-export morto).
- `src/routes/analyticsRoutes.tsx:8,33,38` — rota real: `const KPIsOperacionais = lazy(() =>
  import("@/features/analytics/pages/KPIsPage"))` (linha 8), `path="kpis-operacionais"` (linha 33),
  `<KPIsOperacionais />` (linha 38, com `ProtectedRoute allowedRoles={["admin","supervisor"]}`).
- `grep -rln metricas_operacionais .github/workflows` e `grep -rn "cron.schedule"
  supabase/migrations/*.sql | grep -i "metricas_operacionais\|calculate-kpis"` — ambos vazios: sem
  pipeline/cron que popule a tabela.
- `grep -n "vazio|empty|Nenhum|sem dados" src/features/analytics/pages/KPIsPage.tsx` — vazio: sem
  estado vazio explícito.
- `src/features/analytics/pages/KPIsPage.tsx:163` — `path="/kpis"` (SEO); a rota real é
  `/kpis-operacionais` (`src/routes/analyticsRoutes.tsx:33` e `src/config/menu.ts:36`, confirmado
  linha a linha).

Lacunas finais: sem pipeline/cron que popule `metricas_operacionais`; sem estado vazio em
`KPIsPage.tsx`; SEO path divergente da rota real.

---

Resumo: dos 10 itens reabertos (587, 589–597), todos os 10 vereditos propostos pelo relatório
automático se confirmam com evidência lida neste checkout — nenhum item foi promovido nem
rebaixado em relação ao `status_proposto`.
