# Plano de 190 etapas (front-end e contratos) — F0 · Fundação e gates (E-001 → E-012)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 2                  | 3        | 7          | 0                |

Etapas de `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` cuja ação ou aceite **não** está implementada no HEAD.

### E-003. E-003 Instalar Deno no CI e criar o job edge-tests

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:84` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Só supabase/functions/_shared/ roda no CI; os 23 contract.test.ts e os 3 supabase/functions/tests/*_test.ts (abc-analysis, simulation, webhook-handler) continuam fora do gate
  - package.json sem script test:edge
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:105-108 denoland/setup-deno@v2 com deno-version v2.9.8
  - qa.yml:110-113 'deno test --allow-all --node-modules-dir=none supabase/functions/_shared/' (continue-on-error, mas gate em qa.yml:201 falha se steps.deno != success → barra)
  - git log -S setup-deno: ad723f5 'ci: roda os 49 testes Deno das edge functions no Quality Gate (#333)'

### E-004. E-004 deno.json + import map único para supabase/functions

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:86` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar supabase/functions/deno.json com imports (std/, zod, supabase-js), lint, fmt e test.include
  - Nenhum deno check/deno.json existente para verificar
- **Evidência no HEAD:**
  - ls supabase/functions/deno.json → não existe; find supabase -name 'deno.json*' → 0; sem import_map*

### E-005. E-005 Harness de teste de contrato HTTP sem rede

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:88` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar _shared/testing/contract.ts (handlerOf, callJson, expectValidationError, expectEnvelope, fakeSupabase), fixtures.ts e contract_test.ts do próprio harness
- **Evidência no HEAD:**
  - ls supabase/functions/_shared/testing → não existe
  - grep -rn 'handlerOf\|callJson\|expectEnvelope' supabase/functions → 0

### E-006. E-006 Padrão de arquivo de contrato e gerador

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:90` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Renomear os 23 contract.test.ts para contract_test.ts
  - Criar scripts/gen-contract-test.mjs
  - Mover os 3 testes de supabase/functions/tests/ para a pasta de cada função
- **Evidência no HEAD:**
  - find supabase/functions -name 'contract*.ts' \| grep -v contract_test.ts → 23 (aceite exige 0)
  - ls scripts/gen-contract-test.mjs → não existe
  - supabase/functions/tests/ ainda contém abc-analysis_test.ts, simulation_test.ts, webhook-handler_test.ts (não movidos)

### E-007. E-007 Regenerar types.ts a partir do projeto linkado

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:92` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - db:generate local continua divergente do workflow que usa --project-id
  - Typecheck verde após a regeneração: NÃO VERIFICADO (tsc não foi executado nesta sessão)
- **Evidência no HEAD:**
  - src/integrations/supabase/types.ts:4273 reorder_suggestions, :4758 stock_alerts, :4929 suppliers, :5532 get_multi_warehouse_dashboard
  - bd23d96 (#344): 'types.ts regenerado do banco real (129 tabelas contra 112)'; últimas alterações em 82528aa (#350) de 26/11/2026
  - .github/workflows/tipos-supabase.yml:51-54 gera via 'supabase gen types typescript --project-id' (workflow_dispatch, publica artefato)

### E-008. E-008 audit-zod medir força do schema e formato de erro

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:94` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Coluna de status de validação (422/400/outro) e uso de validationError não existe no relatório
  - Sem baseline congelado nem falha em regressão
  - Não bloqueante no CI (confirmado pela ausência no gate final)
- **Evidência no HEAD:**
  - scripts/audit-zod.mjs:41-50 separa GenericPayloadSchema da cobertura (lista genericos) e :61 reporta a contagem
  - scripts/audit-zod.mjs:8 'Exit 0 sempre (informativo)' — não há process.exit(1) em regressão
  - .github/workflows/qa.yml:82-85 step zod com continue-on-error: true e fora do gate final (qa.yml:190-203)

### E-009. E-009 Consertar o Dockerfile

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:96` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Trocar para node:22-alpine, npm ci completo no builder, versionar nginx.conf com SPA fallback e headers
  - docker build . não verificado (sem execução nesta sessão)
- **Evidência no HEAD:**
  - Dockerfile:5 e :13 'FROM node:18-alpine'
  - Dockerfile:10 'RUN npm ci --only=production' (continua sem devDeps para o build de :31)
  - Dockerfile:43 'COPY nginx.conf' — nginx.conf não existe no repo (find → 0)

### E-010. E-010 engines + .nvmrc + limpeza de scripts/deps mortos

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:98` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar engines node>=22 e .nvmrc
  - Remover axios, lodash-es, @types/lodash-es, scripts storybook/deploy:preview e devDeps @storybook/* (exige regenerar lockfile — decisão do dono sobre gerenciador, dado npm ci quebrado)
- **Evidência no HEAD:**
  - grep '"engines"' package.json → 0; .nvmrc não existe
  - package.json:121 axios e :144 lodash-es ainda declarados; grep de import em src/supabase/scripts → 0 usos
  - package.json:42 deploy:preview = 'netlify deploy'

### E-011. E-011 · E2E: baseURL derivado do webServer

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:100` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar variável própria PW_BASE_URL (default 5173) em playwright.config.ts:27 no lugar de VITE_APP_URL
  - Documentar no README.md e .env.example
  - Ajustar package.json:17 (test:e2e:build) junto
- **Evidência no HEAD:**
  - playwright.config.ts:27 — baseURL ainda é `process.env.VITE_APP_URL \|\| "http://localhost:5173"`
  - playwright.config.ts:76-77 — webServer sobe `npm run dev -- --port 5173 --strictPort` / url 5173
  - /.env.example:11 — `VITE_APP_URL="http://localhost:8080"`: com .env copiado do exemplo o baseURL aponta 8080 e o servidor sobe em 5173

### E-012. E-012 · Gate de cobertura: subir 5 pp e incluir src/hooks/**

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:102` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Incluir src/hooks/** e src/features/**/hooks/** em coverage.include
  - Medir e fixar thresholds reais + 5 pp
  - AGENTS.md diz 12/55/25/12, mas o arquivo real tem 6/8/5/6 — doc divergente (confirmado)
- **Evidência no HEAD:**
  - vitest.config.ts:20 — coverage.include continua `["src/services/**", "src/features/**/services/**", "src/lib/**"]`, sem `src/hooks/**` nem `src/features/**/hooks/**`
  - vitest.config.ts:29-34 — thresholds continuam lines 6 / branches 8 / functions 5 / statements 6 (sem +5 pp)
  - git log -- vitest.config.ts: último ajuste de thresholds é 7827efb (#135), anterior ao plano
