# Auditoria de mudança — commit 1412962 → HEAD 37217c6 (28/11/2026) — idx 691-703

Reverificação cética de 10 achados do relatório de QA (`rv_neg.json`) que a análise automática marcou
como tendo mudado de status ("melhorou") entre o commit `1412962` e o HEAD `37217c6`. Cada item foi
reaberto no HEAD atual e a evidência citada abaixo foi lida de verdade neste checkout (arquivo:linha,
`git log`/`git show`). Critério de "implementado" (AGENTS.md): integração ponta a ponta — sem
chamador real = `parcial`; sem `withLogging()` não rebaixa por si só, mas é listado como lacuna.

## idx 691 — `_shared/forecast.ts` (algoritmos de previsão)

**Veredito: parcial** (mudou: melhorou) — mantido

- `.github/workflows/qa.yml:110-112` — step `Testes das Edge Functions (deno)` roda
  `deno test --allow-all --node-modules-dir=none supabase/functions/_shared/` (cobre
  `forecast_test.ts`, que existe em `supabase/functions/_shared/forecast_test.ts`).
- `.github/workflows/qa.yml:201` — `[ "${{ steps.deno.outcome }}" = "success" ] || fail "deno test
  (edge functions)"` dentro do bloco `if: always()` do Quality Gate — é gate real, não decorativo
  (o `continue-on-error: true` do step não impede a falha do job porque o outcome real é checado
  depois).
- Commit `ad723f5` (PR #333) — "ci: roda os 49 testes Deno das edge functions no Quality Gate"
  introduziu exatamente esse step; mensagem do commit confirma 49 testes antes invisíveis ao CI.
- `grep -rn "demand-forecast" src/ supabase/ .github/` só retorna o comentário interno em
  `supabase/functions/demand-forecast/index.ts:9` — nenhum chamador real.

Lacunas (persistem no HEAD): `demand-forecast`, único consumidor real de `forecast.ts`, continua
sem chamador em `src/` — código morto apesar do teste agora ser gate de CI.

## idx 692 — Previsão de demanda com 5 modelos / `demand-forecast`

**Veredito: parcial** (mudou: melhorou) — mantido

- `src/features/analytics/pages/DemandForecastPage.tsx:100` — `const giro = produto.giro_mensal ?? 30;`
  — `grep -n "Math.random" src/features/analytics/pages/DemandForecastPage.tsx` não retorna nada
  (Math.random removido).
- Commit `5ca4583` (PR #164), mensagem completa inclui "DemandForecastPage: giro sem fallback random
  e projecao 60d deterministica" — confirma a correção.
- `src/features/analytics/hooks/useDemandForecast.ts:64-68` — `aiInvoke<...>("previsao-demanda", ...)`.
  `supabase/functions/previsao-demanda/index.ts:1-6` importa `GenericPayloadSchema`/`exigirSessao`
  (não importa `_shared/forecast.ts`) — a tela usa uma função de IA diferente, não os 5 modelos de
  `demand-forecast` (que importa `autoForecast`/`runModel` de `_shared/forecast.ts`, ver
  `supabase/functions/demand-forecast/index.ts:6`).
- `grep -n "withLogging" supabase/functions/demand-forecast/index.ts` = 0 ocorrências.
- `forecast_test.ts` agora corre no CI via `qa.yml` (ver idx 691) — essa lacuna específica da
  auditoria anterior está resolvida.

Lacunas (persistem no HEAD): `demand-forecast` (5 modelos: naive/sma/ses/holt/holt-winters) continua
código morto, sem chamador — a tela usa `previsao-demanda`, uma função de IA mais simples, não os 5
modelos; falta `withLogging()` em `demand-forecast/index.ts`; deploy da função NÃO VERIFICADO
(estático).

## idx 694 — `_shared/agv.ts` (VDA 5050)

**Veredito: parcial** (mudou: melhorou) — mantido

- `.github/workflows/qa.yml:110-112,201` — mesmo step `deno test` cobre `agv_test.ts` (existe em
  `supabase/functions/_shared/agv_test.ts`), gate real (mesma evidência do idx 691). Commit `ad723f5`
  (PR #333).
- `grep -rln "agv-dispatch" src/ tests/ .github/ supabase/migrations/` não retorna nada — o único hit
  de "agv" em `src/integrations/supabase/types.ts:17,79` é sobre as tabelas `agv_devices`/
  `agv_missions` geradas pelo gerador de tipos, não é chamador da edge function.
- `grep -n "withLogging" supabase/functions/agv-dispatch/index.ts` = 0 ocorrências.

Lacunas (persistem no HEAD): `agv-dispatch` continua sem chamador em `src/`, `tests/`, `.github/` ou
migrations — código morto; continua sem `withLogging()`.

## idx 695 — `_shared/erp.ts` com circuit breaker SAP/TOTVS

**Veredito: parcial** (mudou: melhorou) — mantido

- `src/pages/admin/IntegrationsPage.tsx:27,29` (`kind: "sap"`, `fn: "integration-sap"`) e `:117`
  (`const { data, error } = await supabase.functions.invoke(def.fn, { body });`) — a rota
  `/admin/integracoes` (`src/routes/adminRoutes.tsx:11,140`) agora É o chamador real; antes código
  morto.
- `supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6` `CREATE TABLE IF NOT EXISTS
  public.integration_logs`; `:27-28` `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` +
  `CREATE POLICY "integration_logs_read_authenticated"`; `:32-33` `GRANT SELECT ... TO authenticated` /
  `GRANT ALL ... TO service_role` — tabela antes inexistente, agora existe com RLS + policy + grant
  (commit `3b8fbde`, PR #161).
- `supabase/functions/_shared/erp_test.ts` agora roda no CI via `qa.yml:110-112,201` (mesmo mecanismo
  do idx 691/694, commit `ad723f5`, PR #333).
- `supabase/functions/_shared/erp.ts:28` `const breakers = new Map<string, BreakerState>();` — breaker
  continua só em memória (confirmado, sem mudança de arquitetura).
- `supabase/functions/integration-sap/index.ts:6` e `integration-totvs/index.ts:6` ainda importam só
  `{ erpFetch, ErpCircuitOpenError }` de `_shared/erp.ts` — `sapLogin` (`erp.ts:114`), `sapHeaders`
  (`erp.ts:131`), `totvsHeaders` (`erp.ts:148`), `isSimulationMode` (`erp.ts:156`) e
  `MissingErpCredentialsError` (`erp.ts:13`) continuam exportados sem uso fora de `erp.ts`/`erp_test.ts`.

Lacunas (persistem no HEAD): breaker ainda em `Map` local — estado perdido em cold start, não
compartilhado entre instâncias; `sapLogin`/`sapHeaders`/`totvsHeaders`/`isSimulationMode`/
`MissingErpCredentialsError` continuam exportados sem uso real nas funções consumidoras.

## idx 696 — `batch-import` usa `categories`, `import_logs`, `receiving_documents`, `suppliers`,
`units_of_measure` inexistentes

**Veredito: parcial** (mudou: melhorou) — mantido

- `supabase/functions/batch-import/index.ts:115` `.from("categories")`; `:116`
  `.from("units_of_measure")`; `:207` `.from("suppliers")`; `:218` `.from("receiving_documents")` —
  referências inalteradas.
- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:19` `CREATE TABLE IF NOT EXISTS
  public.suppliers (...)`; `:92` `ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY`; `:96-97`
  `GRANT SELECT ... TO authenticated` / `GRANT ALL ... TO service_role` — `suppliers` agora EXISTE
  (commit `79577c0`, PR #138).
- `grep -rln "CREATE TABLE" supabase/migrations/*.sql` cruzado com `categories`/`units_of_measure`/
  `receiving_documents` não retorna nenhuma criação para essas três — continuam inexistentes no
  schema.
- `import_logs` já existia desde `supabase/migrations/20240119_import_logs.sql` (sem mudança nesta
  janela).
- `grep -n "withLogging" supabase/functions/batch-import/index.ts` = 0; `grep -rn "batch-import" src/`
  vazio — continua sem chamador.

Lacunas (persistem no HEAD): `categories`, `units_of_measure` e `receiving_documents` ainda sem
`CREATE TABLE` em nenhuma migration — os ramos de import de produtos e de recebimento continuam
quebrando em runtime; sem `withLogging()`; sem chamador em `src/` (código morto).

## idx 698 — `integration-amazon`/`ifood`/`mercado-livre`/`rappi`/`sap`/`totvs` usam `integration_logs`
inexistente

**Veredito: parcial** (mudou: melhorou) — mantido

- `supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6,27-28,32-33` — `integration_logs`
  agora existe com `CREATE TABLE` + RLS + `POLICY` + `GRANT` (commit `3b8fbde`, PR #161), mesma
  evidência do idx 695.
- `supabase/functions/integration-mercado-livre/index.ts:119-129` e
  `supabase/functions/integration-sap/index.ts:123-133` agora usam
  `try { await supabase.from("integration_logs").insert({...}); } catch { /* best-effort */ }` em vez
  do antigo `.insert({...}).catch(() => {})` encadeado — resolve o risco de `TypeError` não capturado
  do builder do supabase-js (confirmado via `git diff 1412962 HEAD -- supabase/functions/
  integration-sap/index.ts`, hunk nas linhas 120-133).
- `src/pages/admin/IntegrationsPage.tsx:11-83` lista as 6 integrações (`sap`, `totvs`, `amazon`,
  `mercado-livre`, `ifood`, `rappi`) e `:117` dispara `supabase.functions.invoke(def.fn, { body })` —
  rota `/admin/integracoes` (`src/routes/adminRoutes.tsx:11,140`) agora é chamador real das 6,
  deixaram de ser código morto.
- `grep -n "withLogging" supabase/functions/integration-{sap,totvs,amazon,mercado-livre,ifood,rappi}/
  index.ts` — 0 ocorrências em todas as 6.

Lacunas (persistem no HEAD): nenhuma das 6 funções tem `withLogging()`.

## idx 699 — `integration-mercado-livre` chama API real em 7 ações com validação de schema

**Veredito: parcial** (mudou: melhorou) — mantido

- `src/pages/admin/IntegrationsPage.tsx:56,58` (`kind: "mercado-livre"`, `fn:
  "integration-mercado-livre"`) e `:110-117` monta `body.credentials = { access_token: cfg.cred }` e
  dispara `supabase.functions.invoke` — função agora tem chamador real na UI (rota
  `/admin/integracoes`).
- `supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6` — `integration_logs`
  (referenciada em `integration-mercado-livre/index.ts:122`) agora existe.
- `supabase/functions/integration-mercado-livre/index.ts:34-35` — `credentials?.access_token` segue
  vindo só do `body` (campo de formulário em memória na UI, `IntegrationsPage.tsx:113`), sem storage
  seguro de credencial.
- `grep -n "withLogging" supabase/functions/integration-mercado-livre/index.ts` = 0.

Lacunas (persistem no HEAD): access token continua sem storage seguro de credencial (vem de input de
formulário na UI); sem `withLogging()`; chamadas reais à API do Mercado Livre continuam NÃO
VERIFICADAS em runtime (estático).

## idx 700 — Integração SAP (P1)

**Veredito: parcial** (mudou: melhorou) — mantido

- `src/pages/admin/IntegrationsPage.tsx:27-33` (`kind: "sap"`, `fn: "integration-sap"`) e
  `:103-104,117` (`if (def.kind === "sap") body.config = { base_url: cfg.url, session_id: cfg.cred };`
  + `supabase.functions.invoke`) — agora há chamador real na UI (rota `/admin/integracoes`).
- `supabase/migrations/20261121161500_ERP01_integration_backbone.sql` — `integration_logs`
  (`integration-sap/index.ts:125`) agora existe.
- `supabase/functions/integration-sap/index.ts:27-28` — ainda exige `config.base_url` e
  `config.session_id` manualmente no body — sem mudança.
- `supabase/functions/integration-sap/index.ts:6` — ainda importa só `{ erpFetch,
  ErpCircuitOpenError }`; `sapLogin` (`erp.ts:114`) e `isSimulationMode` (`erp.ts:156`) continuam sem
  uso.
- `supabase/functions/integration-erp/index.ts` (19 linhas) ainda é stub: só retorna `{ ok: true, fn:
  "integration-erp" }`, sem lógica de negócio.

Lacunas (persistem no HEAD): `session_id` continua manual no body, sem `sapLogin`/`isSimulationMode`
integrados; `integration-erp` continua stub; sem `withLogging()`; funcionamento contra SAP real
continua NÃO VERIFICÁVEL estaticamente.

## idx 701 — Integração TOTVS (P1)

**Veredito: parcial** (mudou: melhorou) — mantido

- `src/pages/admin/IntegrationsPage.tsx:36-42` (`kind: "totvs"`, `fn: "integration-totvs"`) e
  `:105,117` (`if (def.kind === "totvs") body.config = { base_url: cfg.url, token: cfg.cred };` +
  `supabase.functions.invoke`) — agora há chamador real na UI (rota `/admin/integracoes`).
- `supabase/migrations/20261121161500_ERP01_integration_backbone.sql` — `integration_logs` agora
  existe (mesma evidência do idx 695/698).
- `supabase/functions/integration-totvs/index.ts:6` — ainda importa só `{ erpFetch,
  ErpCircuitOpenError }`; `totvsHeaders` (`erp.ts:148`) continua sem uso.
- Credenciais reais continuam vindo de campo de input na UI (`cfg.cred`), sem storage seguro.

Lacunas (persistem no HEAD): `totvsHeaders` de `_shared/erp.ts` continua não usado; sem
`withLogging()`; credenciais reais e funcionamento contra TOTVS real continuam NÃO VERIFICÁVEIS
estaticamente.

## idx 703 — Itens P1 #7, #11, #12, #14, #15, #17 pendentes (Correios, SAP, TOTVS, AGV, App Store)

**Veredito: parcial** (mudou: melhorou) — mantido

- `src/pages/admin/IntegrationsPage.tsx:27-42` define `sap` e `totvs` com `fn:
  "integration-sap"/"integration-totvs"` e dispara `supabase.functions.invoke(def.fn, { body })` em
  `:117`.
- `src/routes/adminRoutes.tsx:11` `const IntegrationsPage = lazy(() =>
  import("@/pages/admin/IntegrationsPage"));`; `:140` `<IntegrationsPage />` — rota real carregando a
  tela.
- `git diff 1412962 HEAD -- supabase/functions/integration-sap/index.ts
  supabase/functions/integration-totvs/index.ts` mostra alteração real: adiciona
  `import { exigirSessao } from "../_shared/auth.ts"` + guarda de sessão, e troca o log encadeado
  `.insert({...}).catch(() => {})` por `try { ... } catch { ... }` (hunk em torno das linhas 4-14 e
  117-135).
- `grep -rn "integration-correios\|carrier-quote-correios" src/` — zero ocorrências — Correios
  continua sem chamador.
- `ls supabase/functions | grep -i appstore` — vazio — função de App Store continua inexistente.
- `grep -rln "agv-dispatch" src/` — zero ocorrências — AGV continua sem chamador (ver idx 694).
- `supabase/functions/integration-erp/index.ts` continua stub (só retorna `{ ok: true, fn:
  "integration-erp" }`).

Lacunas (persistem no HEAD): Correios (`integration-correios`, `carrier-quote-correios`) continua sem
chamador no front; App Store continua sem edge function/código correspondente; AGV (`agv-dispatch`)
continua sem chamador (idx 694); `integration-erp` continua stub; nenhuma das integrações
(SAP/TOTVS/Correios/AGV/App Store) tem `withLogging()` nos arquivos revisados.
