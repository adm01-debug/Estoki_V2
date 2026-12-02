# i18n, acessibilidade e SEO

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 26            | 11       | 1                 | 1                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. `eslint-plugin-i18next` bloqueando strings hardcoded

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:51` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Plugin não instalado nem configurado; regra i18next/no-literal-string ausente
  - Só há o script heurístico anti-regressão contra baseline congelado (não bloqueia string nova onde o baseline já tem folga, nem roda no editor/lint)
- **Evidência no HEAD:**
  - grep -i i18next em package.json/eslint.config.js: só package.json:133 i18next, :134 i18next-browser-languagedetector, :159 react-i18next
  - grep 'no-literal-string' em eslint.config.js/package.json: zero
  - node_modules/eslint-plugin-i18next: inexistente

### M2. 135 chaves i18n com paridade pt-BR/en/en-US/es

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:74` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - settingsFormSchemas.ts:23 e userSchema.ts:20 ainda aceitam 'en-US' como valor de idioma, que não corresponde a nenhum idioma registrado em src/i18n/index.ts:9-13 (pt-BR/en/es)
  - Baseline de hardcode cresceu de 759 para 1578 strings: cobertura real de i18n piorou em proporção, mesmo com 179 chaves por idioma
- **Evidência no HEAD:**
  - src/i18n/locales/ agora tem só pt-BR.json, en.json, es.json (en-US.json foi removido do repo); src/i18n/**tests**/i18n-lang.test.ts:23-27 testa explicitamente que en-US.json não existe e não está em supportedLngs
  - Chaves (flatten) hoje: pt-BR=179, en=179, es=179 (paridade OK), não mais 135 — número mudou desde a auditoria antiga
  - src/lib/schemas/settingsFormSchemas.ts:23 e src/lib/schemas/userSchema.ts:20 continuam com z.enum(['pt-BR','en-US','es']), ainda descasado do idioma carregado ('en')

### M3. ARIA em componentes / Item #21 axe-core no qa.yml

- **Fonte:** `.qa-report/simulacao-preventiva.md:17 \| .qa-report/simulacao-preventiva.md:31` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - axe-core ainda não está no qa.yml (gate que barra PR na main); continua rodando só fora do gate (ci.yml / local)
- **Evidência no HEAD:**
  - find src/components -name '*.tsx' \| wc -l = 487 (era 478); find ... \| xargs grep -l 'aria-\\|role=' \| wc -l = 148 (era 41/45) — cobertura subiu de ~9% para ~30%
  - grep -n "axe\|a11y" .github/workflows/qa.yml: 0 ocorrências — item #21 (axe-core no qa.yml) continua não implementado, só roda via ci.yml (que não barra PR na main) e/ou local npm run test:e2e

### M4. Expansão internacional (suporte multi-idioma)

- **Fonte:** `docs/ROADMAP.md:36` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - ai-translate continua sem chamador (código morto)
  - Schemas ainda oferecem 'en-US' como opção de idioma sem recurso i18n correspondente
  - Cobertura de i18n real (chaves vs. hardcode) segue baixa e, pelo baseline, piorou em termos absolutos
- **Evidência no HEAD:**
  - src/i18n/index.ts:5-13 continua inicializando só pt-BR/en/es; en-US.json foi removido do projeto (ver idx 344), então o órfão em si não existe mais, mas o descasamento dos schemas com 'en-US' continua (settingsFormSchemas.ts:23, userSchema.ts:20)
  - supabase/functions/ai-translate/index.ts: grep 'ai-translate' em src/, supabase/functions e migrations continua retornando só o próprio arquivo — segue código morto, sem chamador
  - src/components/common/LanguageSwitcher.tsx segue usado em Header; AppLayout carrega Header normalmente

### M5. Job i18n-check no qa.yml

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:50` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - O step i18n-check.mjs (parity) continua com continue-on-error:true e fora do gate final; quem passou a barrar foi o step irmão i18n-hardcoded-check.mjs (id i18n_hard, linha 200), não este
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:87-90 step 'i18n parity' (id: i18n) roda node scripts/i18n-check.mjs com continue-on-error: true, dentro do job único 'qa' — não é job próprio
  - qa.yml:189-204 bloco final 'Falhar se qualquer verificação crítica quebrou' checa agents_md, lint, typecheck, test, build, rls, i18n_hard (id do step 'i18n hardcoded', não do step 'i18n parity'), deno, deps, e2e — o id 'i18n' (parity) não aparece nesse bloco

### M6. SEO na página `OperationalMonitorPage`

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:31` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - path do SEO continua "/operacional" mas a rota real é "/monitor" (src/App.tsx:49; src/features/analytics/pages/OperationalMonitorPage.tsx:370) — canonical e og:url apontam para URL inexistente; bug pré-existente ao commit 1412962, não corrigido no período avaliado
  - VITE_PUBLIC_SITE_URL não encontrado em .env*/CI neste checkout — fallback https://estoki.app é o que está em produção (NÃO VERIFICADO em runtime)
- **Evidência no HEAD:**
  - src/features/analytics/pages/OperationalMonitorPage.tsx:2 importa SEO
  - src/features/analytics/pages/OperationalMonitorPage.tsx:368-371 <SEO title="Dashboard Operacional" path="/operacional" ...>
  - src/pages/DashboardOperacional.tsx:1-2 reexporta OperationalMonitorPage
- **Contestação adversarial mudou o status:** Confirmado: SEO.tsx (src/components/common/SEO.tsx:12-14) teve o BASE_URL corrigido de um domínio lovable hardcoded para VITE_PUBLIC_SITE_URL com fallback https://estoki.app (git diff 1412962→HEAD em src/components/common/SEO.tsx). Isso é melhoria real e compartilhada por todas as páginas que usam <SEO>. Mas o bug específico desta página não mudou: src/features/analytics/pages/OperationalMonitorPa

### M7. Teste E2E `tests/e2e/a11y-smoke.spec.ts` com `@axe-core/playwright`

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:32` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - a11y-smoke/private não estão no qa.yml (gate oficial), só no ci.yml cujo npm ci está quebrado segundo AGENTS.md — execução real no CI não verificável
  - /auth/forgot-password fora do smoke público
  - Rotas privadas auditadas só com dado mock vazio, não dado real
  - Sem branch protection, job vermelho não impede merge
- **Evidência no HEAD:**
  - tests/e2e/a11y-smoke.spec.ts:3 importa AxeBuilder; :21 PUBLIC_ROUTES agora inclui '/auth/login' (contraste corrigido em b2df526, #238); :35-45 falha em critical/serious
  - tests/e2e/a11y-private.spec.ts:43-60 novo sweep axe em 16 rotas autenticadas (a16a1e2 #274, 53f429a #276)
  - tests/e2e/fixtures/auth.ts:26-35 sessão mock e PostgREST respondendo [] — rotas privadas auditadas só no estado vazio

### M8. Testes A11y (Announce, FocusScope, FocusTrap, LiveRegion, SkipLinks, VisuallyHidden)

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:67-72` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Announce.tsx, FocusScope.tsx, FocusTrap.tsx, LiveRegion.tsx e VisuallyHidden.tsx continuam sem teste e sem importador real — só 1 de 6 componentes (SkipLinks) foi resolvido
- **Evidência no HEAD:**
  - src/components/a11y/**tests**/SkipLinks.test.tsx (3 testes: alvos #main-content/#main-nav, landmark, links customizados)
  - src/components/layout/AppLayout.tsx:7 import { SkipLinks } from "@/components/a11y/SkipLinks"; :76 <SkipLinks /> — deixou de ser órfão
  - grep -rn 'Announce\|FocusScope\|FocusTrap\|LiveRegion\|VisuallyHidden' src/ --include=_.tsx --include=_.ts (fora da própria pasta a11y/**tests**) não retorna importador nem teste para os outros 5 componentes

### M9. Testes de acessibilidade com axe-core

- **Fonte:** `README.md:34 \| README_PT.md:34` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - a11y-smoke continua rodando só em ci.yml (test:e2e:build sem filtro), não no gate real da PR (qa.yml)
  - Cobertura ainda limitada a 3 rotas públicas; rotas autenticadas não são auditadas por este spec
- **Evidência no HEAD:**
  - tests/e2e/a11y-smoke.spec.ts:20 PUBLIC_ROUTES = ["/", "/auth", "/auth/login"] — /auth/login voltou (comentário :9-14 cita ajuste de contraste E-170, token primary-bright)
  - package.json:17 "test:e2e:build": "PW_TARGET=build ... playwright test" (sem filtro) executado só em .github/workflows/ci.yml:74
  - supabase/functions não afeta aqui; .github/workflows/qa.yml:119 roda só tests/e2e/routes-smoke.spec.ts — a11y-smoke.spec.ts não entra nesse gate

### M10. a11y-smoke com 1 skip

- **Fonte:** `docs/estado/EVIDENCIAS.md:330` · **Declarado:** dado como parcial · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - /auth/forgot-password ainda não está no array PUBLIC_ROUTES do a11y-smoke
  - a11y-smoke continua fora do gate real da PR (qa.yml só roda routes-smoke.spec.ts)
- **Evidência no HEAD:**
  - tests/e2e/a11y-smoke.spec.ts:21 PUBLIC_ROUTES agora é ["/", "/auth", "/auth/login"] — /auth/login voltou à lista (antes era ["/", "/auth"])
  - tests/e2e/a11y-smoke.spec.ts:7-13 comentário explica que o contraste de /auth/login foi corrigido (tokens text-sidebar-foreground e primary-bright) e a rota foi re-incluída
  - tests/e2e/routes-smoke.spec.ts:16 ainda lista /auth/forgot-password separadamente — essa rota não foi incluída no a11y-smoke

### M11. i18n 100% (título do item 16)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:27` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Meta de 'i18n 100%' falsa: 1578 strings hardcoded hoje vs. 739 citados no plano
  - Paridade de chaves entre locales (step 'i18n parity') continua sem barrar a PR
- **Evidência no HEAD:**
  - docs/PLANO_MELHORIAS_2026.md:27 ainda marca '[x] 16. i18n 100%' citando baseline de 739, desatualizado
  - .i18n-hardcoded-baseline.json:2-3 — total atual é 1578 (gerado em 2026-11-26), mais que o DOBRO dos 739 citados no plano e também maior que os 759 da auditoria anterior (2026-11-19)
  - git log mostra sucessivos 'chore: atualiza/congela baseline i18n' absorvendo regressão (ex.: 4562dbc baseline 1236, 186c995 baseline 1312, e segue subindo até 1578 hoje) — a meta '100%' nunca foi atingida, e o número de strings fora de t() continua crescendo

### M12. i18n pt-BR/en/es (en-US.json não importado)

- **Fonte:** `README.md:27 \| README_PT.md:27 \| docs/agentes/mapa-repo.md:32` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Apenas 3 arquivos usam t() (incluindo o próprio LanguageSwitcher); o restante da UI continua hardcoded
  - Baseline de hardcoded é 1578, divergindo do valor de 739 citado no AGENTS.md
- **Evidência no HEAD:**
  - ls src/i18n/locales/: só en.json, es.json, pt-BR.json — en-US.json (duplicata morta) foi removido do repositório
  - src/i18n/index.ts:5-7,19-22 continua importando só pt-BR/en/es, agora sem a duplicata órfã
  - grep -rl "useTranslation" src --include=*.tsx: agora 3 arquivos (LanguageSwitcher.tsx + src/components/ui/kanban/KanbanBoard.tsx + src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx) — antes só o LanguageSwitcher usava t()

### M13. Baseline 32/516 componentes com ARIA

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:70` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Métrica de ARIA é só presença de string, não mede acessibilidade real
  - Resultado real dos specs de a11y em CI remoto (job e2e-tests de ci.yml) não verificado nesta auditoria
- **Evidência no HEAD:**
  - grep -rl 'aria-' src/components (hoje): 141 de 487 arquivos .tsx (~29%), bem mais que os 41/478 (~8,6%) medidos na auditoria de 20/11 — métrica evoluiu, mas grep de 'aria-' continua não medindo a11y real, só presença da string
  - tests/e2e/a11y-smoke.spec.ts:21 PUBLIC_ROUTES agora inclui '/','/auth' e '/auth/login' — a rota /auth/login voltou ao smoke depois do ajuste de contraste citado no comentário do arquivo (linhas 9-15), resolvendo a lacuna antiga de rota removida por violação real
  - Existe agora também tests/e2e/a11y-private.spec.ts (novo arquivo, não existia na auditoria antiga), ampliando a cobertura de rotas autenticadas
