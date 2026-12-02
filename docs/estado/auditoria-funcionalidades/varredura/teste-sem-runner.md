# Testes sem runner e gates que não barram

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 10 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 10.

### V1. 5 suites unit de scripts/ci/*.unit.mjs sem runner

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** actions-kpi.unit.mjs, branch-podaveis.unit.mjs, install-postgresql-client.unit.mjs, issue-rotativa.unit.mjs e sla-code-scanning.unit.mjs não aparecem em nenhum workflow nem script do package.json. O branch-hygiene-audit.yml e o db-manifesto.yml rodam os scripts de produção correspondentes sem testá-los antes.
- **Evidência no HEAD:**
  - find scripts/ci -maxdepth 1 -name '*.unit.mjs' = actions-kpi, branch-podaveis, install-postgresql-client, issue-rotativa, sla-code-scanning.unit.mjs (5 arquivos, confirmado)
  - .github/workflows/branch-hygiene-audit.yml:75,163,180 roda só as versões de produção (actions-kpi.mjs, branch-podaveis.mjs, sla-code-scanning.mjs), nunca os .unit.mjs
  - scripts/automation.config.json:122,138,162,178,194,210 reason 'Legado... O dispatcher não executa esta operação' para cada .unit.mjs

### V2. 7 testes node:test de scripts/db-audit não rodam em nenhum workflow

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** check-catalog-fresh, check-grants-fresh, check-manifest-fresh, database-identity, diff, psql-environment e psql-safe têm .test.mjs. O db-manifesto.yml usa os scripts de produção (psql-safe.mjs, check-*-fresh.mjs), mas nunca roda os testes deles. O automation.config.json registra cada teste como 'legacy' com trigger só 'manual'.
- **Evidência no HEAD:**
  - find scripts/db-audit -name '*.test.mjs' = check-grants-fresh, check-manifest-fresh, database-identity, psql-safe, diff, check-catalog-fresh, psql-environment (7 arquivos, confirmado)
  - scripts/automation.config.json:218,234,250,266,298,306,322 reason 'Legado... O dispatcher não executa esta operação' para cada um
  - scripts/automation.config.json:5-9 testSuites só lista scripts/automation.unit.mjs, maintenance.unit.mjs, graphify-local.unit.mjs, gerar-banco.unit.mjs, coerencia.unit.mjs — nenhum dos 7

### V3. E2E completo do ci.yml nunca roda: depende do job validate, que quebra no npm ci

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **Problema:** O job e2e-tests (9 specs × 5 projetos) tem needs: validate, e o validate começa por npm ci, que está quebrado. Na prática, os specs fora do routes-smoke (a11y-smoke, auth-flow, auth-navigation, basic-flow, export-reports, global-search, stress, wms-flow) não têm execução efetiva em nenhum CI.
- **O que falta:**
  - Não executei `npm ci` (proibido pela tarefa), então a falha atual não foi reproduzida por mim nesta sessão — a evidência é documental (AGENTS.md) e estrutural (needs: validate), não uma execução observada.
- **Evidência no HEAD:**
  - .github/workflows/ci.yml:51 `needs: validate` no job e2e-tests
  - .github/workflows/ci.yml:25 e :68 `run: npm ci` (jobs validate e e2e-tests)
  - .github/workflows/ci.yml:54-55 matrix target: [build]; :74 `npm run test:e2e:build`

### V4. Testes Deno que dependem de Supabase local (localhost:54321) que ninguém sobe

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** abc-analysis_test.ts e webhook-handler_test.ts fazem fetch em http://localhost:54321/functions/v1. Nenhum workflow roda `supabase start` ou `functions serve`, então mesmo com um runner esses testes não teriam alvo.
- **O que falta:**
  - Sem runner e sem alvo local; mesmo com runner, nada no CI roda `supabase start`/`functions serve`.
- **Evidência no HEAD:**
  - supabase/functions/tests/abc-analysis_test.ts:3 const BASE_URL = "http://localhost:54321/functions/v1" (idêntico ao achado original)
  - supabase/functions/tests/abc-analysis_test.ts:6,17 fetch(`${BASE_URL}/abc-analysis`
  - supabase/functions/tests/webhook-handler_test.ts:3,6,15 mesma BASE_URL e fetch em webhook-handler

### V5. scripts/supabase_snapshot/test_snapshot.py nunca é executado

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O job 'banco' do contexto.yml instala as dependências e roda o snapshot, mas não executa test_snapshot.py, diferente do job 'regras', que roda test_generate.py. Nenhum script do package.json chama esse teste.
- **Evidência no HEAD:**
  - find scripts/supabase_snapshot -maxdepth 1 -name 'test_*.py' = test_snapshot.py (único)
  - .github/workflows/contexto.yml:160,181 job de snapshot só faz pip install e roda snapshot.py, sem passo de teste
  - .github/workflows/contexto.yml:128 job 'regras' roda python3 scripts/regras_negocio/test_generate.py (continua sendo o único .py testado)

### V6. simulation_test.ts é teste de estresse contra SUPABASE_URL real, sem guarda de ambiente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** simulation_test.ts cria um client com SUPABASE_URL/SUPABASE_ANON_KEY tirados do ambiente e chama o webhook-handler remoto. O próprio arquivo diz que é um 'script de simulação e teste de estresse'. Não há runner e nada impede que ele seja apontado para produção.
- **O que falta:**
  - Continua sem Deno.test; é um handler HTTP, não teste. Nada impede apontar para produção.
- **Evidência no HEAD:**
  - supabase/functions/tests/simulation_test.ts:4 'Script de simulação e teste de estresse para Edge Functions e Webhooks'
  - supabase/functions/tests/simulation_test.ts:8-9 SUPABASE_URL/SUPABASE_ANON_KEY = Deno.env.get(...)!
  - supabase/functions/tests/simulation_test.ts:29 fetch(`${SUPABASE_URL}/functions/v1/webhook-handler`

### V7. 44 testes Deno das edge functions não têm runner nenhum

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Os 44 arquivos de teste em supabase/functions (7 em _shared/_\_test.ts, 3 em tests/__test.ts e 34 _.test.ts/contract__test.ts em 26 funções) não são executados por nenhum workflow, script do package.json ou configuração Deno. O Vitest os exclui de propósito, nenhum .github/workflows/*.yml chama `deno test` e não existe deno.json em supabase/ nem em supabase/functions/.
- **O que falta:**
  - Os 25 contract.test.ts/contract_test.ts por função (não 35, conforme contagem real neste checkout) e os 3 em supabase/functions/tests/ continuam sem nenhum runner/gate — a lacuna central do item se sustenta, mas o número '35' citado nas evidências está incorreto (real: 25)
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:106-112 'Instalar Deno' (denoland/setup-deno@v2) + 'Testes das Edge Functions (deno)' id: deno, run: deno test --allow-all --node-modules-dir=none supabase/functions/_shared/ — CORRIGIDO: agora há runner para os testes de _shared/
  - .github/workflows/qa.yml:201 [ "${{ steps.deno.outcome }}" = "success" ] \|\| fail "deno test (edge functions)" — e barra o gate 'Falhar se qualquer verificação crítica quebrou' (steps.deno tem continue-on-error:true na linha 112, mas outcome reflete o resultado real do teste, não mascarado por isso; só conclusion seria mascarada)
  - find supabase/functions/_shared -name '*_test.ts': 11 arquivos agora cobertos (forecast_test.ts, webauthn_test.ts, shared_test.ts, inventory_test.ts, alertas_test.ts, agv_test.ts, erp_test.ts, auth_test.ts, tsp_test.ts, cors_test.ts, prometheus_test.ts)

### V8. Testes E2E navegam para /wms/inventory, /settings e /admin — rotas que não existem

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** auth-navigation e auth-flow usam /wms/inventory como 'rota protegida'; o app não tem prefixo /wms nem /settings, e /admin sem sub-rota cai no 404. O teste 'Navigation persistence' só passa porque a regex /.*inventory/ casa com a URL do 404. Os E2E não exercitam rotas reais e não barram a PR (AGENTS.md).
- **O que falta:**
  - Specs continuam usando caminhos que caem no catch-all '*' (404) e não são exercitados pelo CI
- **Evidência no HEAD:**
  - tests/e2e/auth-navigation.spec.ts:48 — ainda `const protectedRoutes = ["/admin", "/settings", "/wms/inventory"]`
  - tests/e2e/auth-navigation.spec.ts:60-67 e tests/e2e/auth-flow.spec.ts:12-13 — ainda `page.goto("/wms/inventory")`
  - src/routes/wmsRoutes.tsx:350 — rota real é `path="inventory"` sem prefixo /wms; src/App.tsx:59 monta wmsRoutes direto, sem wrapper /wms

### V9. Testes de gerar.unit.mjs, seguranca-processo e test_generate.py só rodam depois do merge na main

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Os únicos chamadores dessas suites estão no contexto.yml, que dispara em push para main, cron e dispatch, com gate `if: github.ref == 'refs/heads/main'`. Uma PR que quebre esses geradores passa sem ser testada.
- **O que falta:**
  - automation-local.yml roda em PR mas não cobre essas 3 suites — refutação original ainda confirmada.
- **Evidência no HEAD:**
  - .github/workflows/contexto.yml:11-13 on: push: branches: [main] (sem pull_request)
  - .github/workflows/contexto.yml:49 if: github.ref == 'refs/heads/main'
  - .github/workflows/automation-local.yml:8-10 on: pull_request: branches: [main] — mas roda só 'node scripts/automation.mjs doctor --static' (linha 37) e 'node scripts/automation.mjs test' (linha 39)

### V10. automation-local.yml roda só 3 das suites node:test do repo

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O `automation.mjs test` executa só os testSuites do config (automation.unit.mjs, maintenance.unit.mjs, graphify-local.unit.mjs). As outras 14 suites .unit.mjs/.test.mjs de scripts/ estão registradas como 'legacy' com trigger manual, e o próprio config declara que o dispatcher não as executa.
- **O que falta:**
  - O título precisa de atualização numérica: não são mais '3' suites no dispatcher, são 5 (as 2 novas de inventario/ já nasceram com runner). O defeito em si (12 suites .unit.mjs/.test.mjs sem nenhum gate de CI) continua idêntico em quantidade e identidade dos arquivos.
- **Evidência no HEAD:**
  - scripts/automation.config.json testSuites agora tem 5 entradas (não 3): automation.unit.mjs, maintenance/maintenance.unit.mjs, graphify-local.unit.mjs, inventario/gerar-banco.unit.mjs, inventario/coerencia.unit.mjs
  - .github/workflows/contexto.yml:102 continua rodando scripts/ai-context/gerar.unit.mjs e scripts/lib/seguranca-processo.test.mjs
  - find scripts -name '_.unit.mjs' -o -name '_.test.mjs' = 19 arquivos no HEAD atual; os 12 que sobram sem runner em CI continuam os mesmos: 7 em scripts/db-audit (check-catalog-fresh, check-grants-fresh, check-manifest-fresh, database-identity, diff, psql-environment, psql-safe) e 5 em scripts/ci (actions-kpi, branch-podaveis, install-postgresql-client, issue-rotativa, sla-code-scanning)
