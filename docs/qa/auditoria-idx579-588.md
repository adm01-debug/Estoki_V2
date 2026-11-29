# Auditoria (advogado da implementação) — idx 579-588 — HEAD 37217c6

Reverificação estática no checkout `/home/user/Estoki_V2`, HEAD `37217c6` (main de 28/11/2026), dos 10
itens abaixo, julgados `parcial`/`não implementado`/`não verificável estaticamente` por análise anterior.
Tentativa deliberada de refutar cada veredito (nomes alternativos, `features/` vs `pages/`, hooks,
`_shared/`, migrations recentes, `cron.schedule`, `invoke<T>(` multi-linha) — nenhuma encontrou perna de
implementação que derrubasse o veredito proposto. Todos os 10 mantidos; dois ganharam lacuna adicional.

## idx 579 — INV#142 — migrate-helper: única pasta de função apagada no histórico; responde 404 → `nao_verificavel_estaticamente`

- `git log --diff-filter=D --name-only -- 'supabase/functions/*/index.ts'` confirma DUAS pastas
  apagadas, não uma: `supabase/functions/migrate-helper/index.ts` (commit `e8f9298`, PR #182, "remove
  edge function migrate-helper (expunha service_role)") e `supabase/functions/check-expiration/index.ts`
  (commit `1637f78`, PR #362, "remove check-expiration, fonte morta que consultava lots").
- O 404 em produção não é reverificável estaticamente (exigiria probe HTTP contra produção, vedado pela
  tarefa).

**Mantido**: `nao_verificavel_estaticamente`. A lacuna "única pasta apagada é falsa" já estava correta na
análise original.

## idx 580 — INV#143 — Duplicação reorder-check × check-reorder → `nao_implementado`

- `supabase/functions/reorder-check/index.ts:1-73` e `supabase/functions/check-reorder/index.ts:1-38`
  continuam existindo, cada um com lógica própria.
- `reorder-check` tem cron real e ativo: job `reorder-check-daily` criado/recriado em QUATRO migrations
  (`20261121110000_EST01_reorder-check-cron.sql:13-15`, `20261126120000_SEC_cron-header-x-cron-secret.sql:25-32`,
  `20261126090000_SEC_edges-cron-com-credencial.sql:27-34`), a mais recente datada de 26/11/2026.
- `check-reorder` só tem chamador em simulação: `supabase/functions/simulation-test/index.ts:31` e
  `src/pages/admin/SimulationPage.tsx:44`, nenhum cron.
- Nenhum dos dois foi removido ou unificado.

**Mantido**: `nao_implementado`.

## idx 581 — INV#144 — Duplicação alert-expiration × expiration-check × check-expiration → `parcial`

- `check-expiration` de fato não existe mais: `git log -1 -- supabase/functions/check-expiration` →
  commit `1637f78` (26/11/2026), confirmando a perna já corrigida.
- `supabase/functions/alert-expiration/index.ts:1-140` (oficial, com cron) e
  `supabase/functions/expiration-check/index.ts:1-29` (stub de eco que só reflete o payload validado,
  sem lógica de negócio) continuam ambos existindo.
- `expiration-check` tem um único chamador: `supabase/functions/cron-daily/index.ts:32`. `cron-daily`,
  por sua vez, NÃO tem `cron.schedule` em nenhuma migration (`grep -rn "functions/v1/cron-daily"
  supabase/migrations/*.sql` → zero ocorrências) — é código morto que nunca é disparado por job.

**Mantido**: `parcial`. Lacuna adicional: o chamador único de `expiration-check` (`cron-daily`) não tem
nenhum `cron.schedule` ativo nas migrations, então a duplicação remanescente é ainda mais órfã do que o
achado original registrou (não é só "stub duplicado", é stub cujo único chamador nunca dispara).

## idx 582 — INV#145 — Duplicação picking-optimize × usePickingOptimization.ts → `nao_implementado`

- `supabase/functions/picking-optimize/index.ts:1-108` e `src/hooks/usePickingOptimization.ts:1-38`
  continuam existindo com lógicas de zona/rota independentes.
- `grep -rn "usePickingOptimization" src/` fora do próprio arquivo retorna ZERO chamadores — nenhuma
  página ou componente usa o hook.

**Mantido**: `nao_implementado`. Lacuna adicional: a duplicação é mais grave do que registrado — o lado
hook (`usePickingOptimization.ts`) está completamente órfão (zero chamadores em `src/`), não apenas
"separado sem consolidação".

## idx 583 — INV#146 — Duplicação stock-movement × stockService.ts → `nao_implementado`

- `supabase/functions/stock-movement/index.ts:1-307` e `src/services/stockService.ts:1-110` continuam
  existindo; `stockService.getMovements` (linhas 19-30) lê `stock_movements` direto do client.
- `grep -rn "stockService" src/` fora do próprio arquivo e de `src/services/index.ts` (barrel) retorna
  ZERO chamadores em componentes/hooks/páginas — só aparece no teste
  (`src/services/__tests__/stockService.test.ts`).

**Mantido**: `nao_implementado`. Lacuna adicional: `stockService` é exportado em `src/services/index.ts`
mas não tem nenhum chamador real em UI — mais órfão do que "front continua acessando em paralelo" sugere.

## idx 584 — INV#147 — Duplicação dashboard-stats × useDashboard.ts → `nao_implementado`

- `supabase/functions/dashboard-stats/index.ts:1-61` e
  `src/features/dashboard/hooks/useDashboard.ts:1-287` continuam existindo, com `DashboardKPIs`
  (linhas 7-17) calculado direto do client.
- Diferente dos itens 582/583, `useDashboard` TEM chamadores reais ativos:
  `src/pages/Dashboard.tsx` e `src/features/dashboard/pages/DashboardPage.tsx` — a duplicação está viva
  dos dois lados (edge function e hook ambos em uso potencial), não apenas um lado morto.

**Mantido**: `nao_implementado`.

## idx 585 — INV#148 — Duplicação abc-analysis × useABCAnalysis.ts → `nao_implementado`

- `supabase/functions/abc-analysis/index.ts:1-127` e `src/hooks/useABCAnalysis.ts:1-66` continuam
  existindo; `queryFn` (linhas 11-65) lê `lotes`/`produtos` e calcula a curva ABC direto do client.

**Mantido**: `nao_implementado`.

## idx 586 — INV#149 — Duplicação SimulationPage.tsx × simulation-test/index.ts → `nao_implementado`

- `src/pages/admin/SimulationPage.tsx:39-61` e `supabase/functions/simulation-test/index.ts:26-37`
  continuam com arrays `scenarios` quase idênticos (mesmos 10 nomes/fns: health-check, dashboard-stats,
  calculate-kpis, abc-analysis, check-reorder, previsao-demanda, gerar-desafios-diarios, nfe-import x2,
  export-data).

**Mantido**: `nao_implementado`.

## idx 587 — INV#150 — 111 de 210 leituras select sem teto (46 com select("*")) → `nao_implementado`

- Reprodução aproximada (heurística própria, contagem bruta de `.from(` em `src/**/*.ts(x)`) encontra
  550 ocorrências de `.from(` no total — direção do achado (maioria sem `.limit()`/`.range()`) se
  confirma qualitativamente, mas não é uma reprodução fiel da metodologia original (que isolava leituras
  puras excluindo insert/update/upsert).

**Mantido**: `nao_implementado`. Lacuna já registrada na análise original (metodologia não reproduzida
com exatidão) permanece válida.

## idx 588 — INV#151 — 14 locais de N+1 (chamada Supabase dentro de laço for) → `nao_implementado`

- Heurística própria (janela de 15 linhas após `for (`) encontra 16 ocorrências de `for (` seguido de
  `.from(`/`.rpc(`/`supabase.` em `src/` — confirma que o padrão de N+1 continua presente no código,
  ainda que a contagem exata não seja reproduzida ponto a ponto.

**Mantido**: `nao_implementado`. Lacuna já registrada na análise original (varredura parcial, não o laço
completo) permanece válida.
