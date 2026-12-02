# Testes, CI/CD e qualidade

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 123           | 102      | 33                | 21               |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. 12 PRs abertas (10 dependabot #50-#59 + #60, #61), 0 issues

- **Fonte:** `docs/agentes/github-ci.md:32-33` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - docs/agentes/github-ci.md:32-33 nunca foi atualizado e a divergência cresceu (36 PRs/3 issues reais hoje vs. '12 PRs/0 issues' no doc)
  - Nenhum mecanismo regenera esse trecho quando o estado do GitHub muda
  - O número exato de PRs/issues é um alvo móvel (novas PRs de auditoria são abertas continuamente) — a contagem citada aqui vale só para o momento desta consulta
- **Evidência no HEAD:**
  - github_list_pull_requests (adm01-debug/Estoki_V2, state=open) retornou 11 PRs abertas agora, NENHUMA do dependabot: #412 a #422, todas autoria 'adm01-debug', todas docs(qa)/docs(auditoria)/docs(pendencias) de auditorias estáticas (ex.: #422 'docs(qa): audita INV#063 a INV#072', #412 'feat(f0): fundacao do plano 190')
  - github_list_issues (state=open) retornou 13 itens no total, dos quais 2 NÃO são PRs: issue #86 '[branch-hygiene] Higiene de branches — relatorio semanal' e #69 '[kpi-actions] Semana de 2026-11-23'
  - docs/agentes/github-ci.md:32-33 ainda afirma '12: 10 dependabot (#50-#59) + #60,#61' e 'Issues abertas: 0' — texto idêntico ao da auditoria antiga, não atualizado

### M2. 4 environments sem protection rule

- **Fonte:** `docs/agentes/github-ci.md:31` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - docs/agentes/github-ci.md:31 não reflete os 2 environments novos criados em 2026-11-13/14 (Preview – estoki-v2, Production – estoki-v2)
  - nenhum dos 6 environments tem protection rule, revisor obrigatório ou política de branch — ainda não implementado
- **Evidência no HEAD:**
  - docs/agentes/github-ci.md:31 ainda lista '4: copilot · Preview · Production · staging' com 'nenhum tem protection rule'
  - mcp__GITHUB_-_MCP_-_FOREVER__github_list_environments (API real, consultada agora): 6 environments hoje — copilot, Preview, Preview – estoki-v2, Production, Production – estoki-v2, staging — todos com protection_rules:[] e deployment_branch_policy:null
  - doc está defasado em contagem (diz 4, são 6) mas a lacuna central (sem protection rule) persiste e agora foi confirmada direto na API, não só por doc

### M3. 8 secrets de Actions no repo

- **Fonte:** `docs/agentes/deploy.md:67-69` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - docs/agentes/deploy.md:70-72 não lista os 4 secrets reais adicionais (E2E_USER_ANON_KEY, SRC_SERVICE_KEY, SRC_SUPABASE_URL, SUPABASE_MANAGEMENT_TOKEN) nem documenta que VERCEL_TOKEN/SUPABASE_DB_URL/DESTINO_URL são referenciados por workflow mas não existem como secret
- **Evidência no HEAD:**
  - docs/agentes/deploy.md:70-72 ainda declara '8, nomes verificados': SUPABASE_URL, SUPABASE_ANON_KEY, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_SUPABASE_PROJECT_ID, E2E_USER_EMAIL, E2E_USER_PASSWORD
  - mcp__GITHUB_-_MCP_-_FOREVER__github_list_actions_secrets (API real, consultada agora): são 12 secrets hoje, não 8 — soma os 8 do doc + E2E_USER_ANON_KEY, SRC_SERVICE_KEY, SRC_SUPABASE_URL, SUPABASE_MANAGEMENT_TOKEN
  - confirmado via API: VERCEL_TOKEN, SUPABASE_DB_URL e DESTINO_URL (usados em cd.yml:56/95, contexto.yml:171, db-manifesto.yml:53) NÃO estão na lista de secrets cadastrados — esses steps leem secret inexistente (valor vazio)

### M4. Allowlist brace-expansion high GHSA-mh99-v99m-4gvg

- **Fonte:** `.qa-report/dep-audit.md:10` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - .qa-report/dep-audit.md continua desatualizado (gerado antes da correção); se for consultado sem rodar o script de novo, induz a crer que o advisory ainda está só 'aceito' e não corrigido
- **Evidência no HEAD:**
  - .dep-audit-allowlist.json:1-16 (lido na íntegra): não tem chave 'brace-expansion' nem o GHSA-mh99 — só vite/esbuild/zod/basic-ftp/extract-zip
  - .qa-report/dep-audit.md:6,10 (datado de 2026-11-20, não regenerado) ainda diz 'aceitos em allowlist: 8' e lista brace-expansion 1.1.16/2.1.2 como 'aceito' — relatório obsoleto, continua sem corresponder à allowlist real
  - package.json:224-226 tem overrides brace-expansion@1 ^1.1.22, @2 ^2.1.8, @5 ^5.0.13 (resolvido por override, não por allowlist)

### M5. Allowlist react-router / react-router-dom (GHSA-337j-9hxr-rhxg, GHSA-wrjc-x8rr-h8h6, GHSA-jjmj-jmhj-qwj2)

- **Fonte:** `.qa-report/dep-audit.md:13-15` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - .qa-report/dep-audit.md continua obsoleto, mesma observação do idx 894
- **Evidência no HEAD:**
  - .dep-audit-allowlist.json:1-16: não tem chave react-router nem react-router-dom nem esses 3 GHSA
  - .qa-report/dep-audit.md:13-15 (relatório de 2026-11-20, não regenerado) ainda lista react-router 6.30.4 como 'aceito' nos 3 advisories
  - package-lock.json:16732-16734 e :16754-16757: node_modules/react-router e node_modules/react-router-dom ambos em version 7.18.6 — fora das 3 faixas vulneráveis (>=6.0.0 <7.18.0; >=6.4.0 <7.18.0; >=6.30.2 <=6.30.4)

### M6. CI declara hospedagem Lovable

- **Fonte:** `docs/agentes/deploy.md:9` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Qual é a produção viva continua NÃO VERIFICADO (Vercel vs. Lovable vs. homepage do GitHub)
  - docs/agentes/deploy.md, docs/agentes/github-ci.md e o próprio AGENTS.md continuam citando Lovable e linhas de cd.yml que não existem mais
- **Evidência no HEAD:**
  - grep -rn 'Lovable\|lovable' .github/workflows/*.yml → nenhum resultado, igual ao achado antigo
  - cd.yml:1 é 'CD - Deploy Vercel'; usa 'npx vercel deploy' (cd.yml ~60 e ~99); smoke em https://estoki-v2.vercel.app (cd.yml:74-79 e :113-115)
  - docs/agentes/deploy.md:9-11 e docs/agentes/github-ci.md:44 continuam afirmando que a publicação é pela 'hospedagem Lovable', citando URLs estoki.lovable.app/staging.estoki.lovable.app e linhas de cd.yml que já não existem no arquivo atual

### M7. Métricas: cobertura Guards/HOCs/Workers 100%

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:167-169` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum teste de verdade exercita Guards ou HOCs (o único arquivo que cita 'guard' só lê o arquivo como string); src/workers continua inexistente; coverage.include continua sem essas pastas
- **Evidência no HEAD:**
  - vitest.config.ts:19 coverage.include = ['src/services/**','src/features/**/services/**','src/lib/**'] — ainda não inclui src/guards nem src/hoc
  - src/guards (AuthGuard.tsx, PermissionGuard.tsx, RoleGuard.tsx, index.ts) e src/hoc (withAnalytics.tsx, withAuth.tsx, withErrorHandler.tsx, withLoading.tsx, index.ts) existem, sem teste próprio
  - src/features/dashboard/**tests**/status-sistema.test.ts:23-24 apenas lê src/guards/PermissionGuard.tsx como texto (read(...)), não é teste de comportamento do guard

### M8. Nenhum hook versionado

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:133-137` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Mesma ausência: nenhum hook git versionado no repositório
- **Evidência no HEAD:**
  - ls .husky .githooks hooks .git-hooks → todos inexistentes
  - git config core.hooksPath → vazio (default)
  - package.json:21 "prepare": "echo 'skip husky'"

### M9. PR #10 mergeado: github/codeql-action v3 -> v4

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:33` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum workflow CodeQL existe no HEAD; o PR referenciado nem é deste repositório
- **Evidência no HEAD:**
  - .github/workflows/ (ls completo): automation-local, branch-hygiene-audit, cd, ci, contexto, db-manifesto, dependency-review, deploy-functions, diag-producao, e2e-real, edges-env, edges-guarda-cron, edges-obsoletas, edges-produtos-sync, inventario-estado, migrations-producao, notifica-falha-main, qa, tipos-supabase — nenhum chamado 'codeql'
  - grep -rli codeql .github/ sem resultado (exit 1)
  - docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:5 e :33: o PR citado é do repositório https://github.com/adm01-debug/estoki, não deste (Estoki_V2)

### M10. PR #7 mergeado: codecov/codecov-action v4 -> v5

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:30` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma action/upload para Codecov em qualquer workflow do HEAD
- **Evidência no HEAD:**
  - grep -rli codecov .github/ package.json sem resultado (exit 1)
  - docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:5: PR do repo adm01-debug/estoki, não Estoki_V2

### M11. PR #8 mergeado: actions/labeler v5 -> v6

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:31` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum workflow actions/labeler nem .github/labeler.yml no HEAD
- **Evidência no HEAD:**
  - grep -rli labeler .github/ sem resultado; .github/labeler.yml não existe (ls: No such file or directory)

### M12. PR #9 mergeado: treosh/lighthouse-ci-action v11 -> v12

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:32` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum workflow/configuração de Lighthouse CI no HEAD
- **Evidência no HEAD:**
  - grep -rli lighthouse .github/ sem resultado; nenhum lighthouserc* na raiz (ls: No such file or directory)

### M13. PR + review obrigatórios

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:38,82` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem branch protection/ruleset no GitHub exigindo PR+review (fonte: AGENTS.md, não API)
  - Sem CODEOWNERS em nenhum local padrão
  - Environments sem revisor configurado, então o 'gate manual' documentado não existe de fato
- **Evidência no HEAD:**
  - AGENTS.md:60 (texto idêntico ao citado na auditoria antiga): 'main sem branch protection e sem ruleset, 4 environments sem revisor'
  - find . -iname "CODEOWNERS*" não-node_modules: sem resultado
  - docs/SOC2_GAP_ANALYSIS.md:38 e :82 (mesmas linhas da auditoria antiga) continuam afirmando 'PR + review' / 'CD gate manual em prod' como ✅, sem evidência de enforcement no GitHub

### M14. Rampa de cobertura até 70/60/60/70

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:9` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum mecanismo de rampa automática (script, CI step ou check) existe — só o comentário no config
- **Evidência no HEAD:**
  - vitest.config.ts:28 — ainda só comentário 'sobe 5pp por rodada até 70/60/60/70', sem mecanismo de automação
  - vitest.config.ts:29-34 — thresholds atuais 6/8/5/6, ainda muito abaixo de 70/60/60/70 e também abaixo dos 12/55/25 de partida citados em AGENTS.md
  - grep -rn 'ramp\|rampa' scripts/*.mjs vitest.config.ts — nenhum script ou lógica de incremento automático encontrado

### M15. Rollback documentado como comentário no fim do cd.yml

- **Fonte:** `docs/agentes/deploy.md:42-43` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Não há procedimento de rollback no cd.yml nem comentário sobre isso; divergência entre doc e código persiste
- **Evidência no HEAD:**
  - .github/workflows/cd.yml tem 123 linhas (cresceu de 108, mas sem rollback); termina no passo 'Tag release' (gh release create ... \|\| true) — sem comentário de rollback
  - grep -i rollback .github/workflows/cd.yml não retorna nada
  - docs/agentes/deploy.md:44 ainda afirma 'Rollback está documentado como comentário no fim do cd.yml' — diverge do código

### M16. Rollback documentado em cd.yml

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:75` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Quando o smoke test falha, o job só falha; nada reverte o deploy automaticamente
- **Evidência no HEAD:**
  - grep -i rollback .github/workflows/cd.yml não retorna nada; arquivo tem 123 linhas
  - docs/SOC2_GAP_ANALYSIS.md:75 ainda afirma 'Rollback documentado em cd.yml'
  - Produção só faz vercel deploy --prod, smoke test (exit 1 se não 200) e tag de release — sem step de reversão

### M17. Scores v3 10/10 (Segurança, Performance, TypeScript, React, RLS, Testes)

- **Fonte:** `.qa-report/execucao-final-v3.md:33-43` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma métrica real sustenta 10/10 em Testes ou React; os scores continuam sem fonte reproduzível
- **Evidência no HEAD:**
  - .qa-report/execucao-final-v3.md:33-43 continua declarando 10/10 em todas as dimensões, como texto autodeclarado
  - vitest.config.ts:29-33 thresholds de cobertura agora lines 6 / branches 8 / functions 5 / statements 6 (mudou ligeiramente de 6/7/5/5, mas ainda muito abaixo de qualquer medição que sustente 'Testes 10/10')
  - vitest.config.ts:20 cobertura continua restrita a src/services/**, src/features/**/services/** e src/lib/**, excluindo components/pages/hooks (React)

### M18. Sem hook de git: prepare no-op, .lintstagedrc mortos

- **Fonte:** `docs/agentes/github-ci.md:84-87` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum hook de commit ativo; arquivos de lint-staged continuam órfãos
- **Evidência no HEAD:**
  - package.json:21 — "prepare": "echo 'skip husky'"
  - ls .husky → No such file or directory
  - package.json sem dependência husky/lint-staged (grep sem ocorrência)

### M19. Sem nightly.file nem callback shell no repo

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:31` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Confirma-se a ausência declarada (item já era 'ausente' por design, sem file/callback no repo); timer systemd fica fora do repo, não verificável
- **Evidência no HEAD:**
  - scripts/automation.config.json: bloco 'nightly' aparece só em automation:nightly alias e em 'triggers': [...,"nightly"] no registration 'core'; não há bloco nightly com chave 'file'
  - scripts/automation.mjs:268 onlyKeys(c.nightly, ["command","file"], ...); :270-273 valida command obrigatório, file opcional; :555-558 só verifica encadeamento se c.nightly.file existir
  - grep 'nightly' no repo: só scripts/automation.config.json, automation.mjs, automation.unit.mjs, ai-context/gerar.unit.mjs, inventario/ia/*.json, package.json, docs/AUTOMACAO_LOCAL.md — nenhum script shell de callback

### M20. Simulação de carga 300 rps p95<1.1s

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:99` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum teste de carga real versionado; simulador é sequencial e não chega a 300 rps; doc SOC2 continua afirmando concluído sem base
- **Evidência no HEAD:**
  - tests/load não existe (ls: No such file or directory)
  - grep por k6\|autocannon\|artillery\|loadtest\|rps em tests/, scripts/, .github/, package.json: sem resultado
  - supabase/functions/simulation-test/index.ts:99 — setTimeout(90+random(60)) por cenário, execução sequencial (loop em :89-98), ~7 req/s, não 300 rps

### M21. Teste Print index

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:100` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum teste do barrel nem de PrintFooter/PrintHeader/PrintLayout/PrintPreview
- **Evidência no HEAD:**
  - src/components/print contém index.ts, PrintButton.tsx, PrintFooter.tsx, PrintHeader.tsx, PrintLayout.tsx, PrintPreview.tsx — sem nenhum arquivo de teste (find sem **tests** nem _.test._)

### M22. Teste src/config/index.test.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:37` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum teste do barrel src/config/index.ts
- **Evidência no HEAD:**
  - src/config/**tests** contém apenas supabaseEnvAlias.test.ts
  - find em src/config: sem index.test.ts

### M23. Teste src/config/menu.test.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:38` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum teste cobre src/config/menu.ts
- **Evidência no HEAD:**
  - src/config/menu.ts existe, mas find em src/config não mostra menu.test.ts nem em **tests** (só supabaseEnvAlias.test.ts)
  - grep por 'config/menu' em arquivos _.test._ de src: sem resultado

### M24. Teste src/config/routes.test.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:39` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Não existe src/config/routes.ts nem src/config/routes.test.ts; a configuração de rotas continua em src/routes/*.tsx, sem teste próprio
- **Evidência no HEAD:**
  - ls src/config/ (HEAD 37217c6): sem routes.ts, sem **tests**/routes.test.ts — só analytics.ts, api-client.ts, bitrix24-client.ts, environment.ts, error-handler.ts, feature-flags.tsx, index.ts, menu.ts, supabaseEnvAlias.ts
  - find src/config -iname '_route_' e find src/routes -iname '_test_': nenhum resultado — src/routes/{adminRoutes,analyticsRoutes,featureRoutes,publicRoutes,wmsRoutes}.tsx continuam sem teste de rotas

### M25. Teste src/guards/index.test.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:34,48` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum teste do barrel nem dos guards individuais
- **Evidência no HEAD:**
  - src/guards contém só AuthGuard.tsx, RoleGuard.tsx, PermissionGuard.tsx, index.ts — sem pasta **tests** nem index.test.ts
  - grep por "@/guards'" em arquivos _.test._ de src: sem resultado

### M26. Teste src/hoc/index.test.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:35,56` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum teste do barrel nem dos HOCs individuais
- **Evidência no HEAD:**
  - src/hoc contém withAnalytics.tsx, withAuth.tsx, withErrorHandler.tsx, withLoading.tsx, index.ts — sem **tests** nem index.test.ts
  - grep por "@/hoc'" em arquivos _.test._ de src: sem resultado

### M27. Teste src/workers/index.test.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:36,63` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - O diretório src/workers continua inexistente; não há barrel nem teste
- **Evidência no HEAD:**
  - ls src/workers → 'No such file or directory' no HEAD 37217c6
  - find src -iname workers -maxdepth 2: nenhum resultado

### M28. Testes reais das integrações ERP (SAP/TOTVS)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:22` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum teste contra endpoint SAP/TOTVS real (sandbox) existe — busquei em supabase/functions/integration-sap/, integration-totvs/ e não encontrei arquivo de teste
- **Evidência no HEAD:**
  - supabase/functions/integration-sap/ e integration-totvs/ continuam só com index.ts, sem arquivo de teste
  - supabase/functions/_shared/erp_test.ts:7-15 ainda usa mockFetchSequence substituindo globalThis.fetch — teste de contrato com mock, não endpoint real
  - qa.yml:105-112 agora roda deno test sobre supabase/functions/_shared/ (onde erp_test.ts vive) e qa.yml:201 barra a PR — resolve a lacuna de 'nenhum runner Deno no CI' especificamente para esse arquivo (ad723f5, PR #333); check 'Quality Gate' do sha 08bfbb4 (origem do HEAD) = success

### M29. Typecheck com tsgo verde após lote SEO

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:31` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - tsgo nunca foi adotado; o typecheck continua rodando em tsc clássico
- **Evidência no HEAD:**
  - package.json:24 continua "typecheck": "tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json" (TypeScript clássico via tsc, não tsgo)
  - grep por 'tsgo' e '@typescript/native-preview' em package.json, .github/workflows/_.yml e tsconfig_.json: sem nenhum resultado

### M30. cd.yml publica em estoki.lovable.app / staging.estoki.lovable.app

- **Fonte:** `docs/agentes/deploy.md:10-11 \| docs/estado/EVIDENCIAS.md:353` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - docs/agentes/deploy.md, AGENTS.md e docs/estado/EVIDENCIAS.md continuam descrevendo Lovable como destino do CD, sem correção, mesma divergência documental da auditoria antiga
- **Evidência no HEAD:**
  - .github/workflows/cd.yml (123 linhas, lido integralmente): zero ocorrências de 'lovable'; os jobs deploy_staging e deploy_production (linhas ~41-90) publicam em `https://estoki-v2.vercel.app` via `npx vercel deploy --scope juca1` — igual ao que a auditoria antiga já constatava sobre o cd.yml real
  - docs/agentes/deploy.md:9-11 e AGENTS.md:105-106 continuam afirmando 'O CI aponta para Lovable (estoki.lovable.app)' / URLs staging.estoki.lovable.app — texto inalterado e ainda divergente do cd.yml real
  - docs/estado/EVIDENCIAS.md:355 continua citando 'staging.estoki.lovable.app' como saída do cd.yml

### M31. github/workflows/ci.yml morto (fora de .github)

- **Fonte:** `docs/estado/EVIDENCIAS.md:355` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança media
- **O que falta:**
  - Doc continua desatualizado sobre um arquivo que não existe no HEAD
  - Não foi possível rastrear no histórico local consultado quando/se o arquivo chegou a existir
- **Evidência no HEAD:**
  - `ls github/workflows` no HEAD 37217c6 → 'No such file or directory' (arquivo não existe)
  - docs/estado/EVIDENCIAS.md:355 (tabela §5.3) ainda lista `github/workflows/ci.yml` como arquivo fantasma de 42 linhas que 'nunca executa' — texto não atualizado

### M32. happy-dom atualizado (vulnerabilidade)

- **Fonte:** `.lovable/analysis_report.md:19` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Afirmação do relatório Lovable continua sem correspondência no package.json/histórico
- **Evidência no HEAD:**
  - `grep -n "happy-dom" package.json` → vazio (não é dependência direta)
  - package-lock.json:19751/19783 `happy-dom` só como peer opcional do vitest
  - `git log --oneline -S'"happy-dom"' -- package.json` → sem resultados (nunca foi dependência direta na história do arquivo)

### M33. supabase--linter

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:44,72` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum workflow ou script do repo roda o linter do Supabase; controles SOC2 continuam apoiados em ferramenta externa não verificável
- **Evidência no HEAD:**
  - grep por 'supabase--linter', 'supabase db lint', 'db lint', 'db-lint' em .github/workflows/_.yml, package.json, scripts/_.{mjs,ts,cjs}: sem resultado
  - docs/SOC2_GAP_ANALYSIS.md:44 e :72 continuam citando 'supabase--linter' como evidência dos controles CC4.1/CC7.1

### M34. .qa-report/summary.md com 6/7 gates verdes

- **Fonte:** `CHANGELOG.md:15` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Arquivo .qa-report/summary.md continua sendo snapshot versionado, não prova o estado atual dos gates neste HEAD
  - dep-audit (gate que efetivamente barra, qa.yml:202) continua fora do summary.md; npm audit continua 'skipped'
  - Divergência com docs/AUTOMACAO_LOCAL.md:43 (36 erros TS, build/vitest quebrados na instalação local) persiste; estado atual real não verificável sem node_modules/CI
- **Evidência no HEAD:**
  - .qa-report/summary.md ainda mostra Lint/Type-check/Vitest/Build/size-limit/Auditoria RLS = success e 'Segurança (npm audit) = skipped' — mesmo snapshot estático
  - CHANGELOG.md:15 ainda afirma '.qa-report/summary.md regenerado — 6/7 gates verdes'
  - .github/workflows/qa.yml:144 gera o relatório via qa-report.mjs e :168 lê summary.md para comentar na PR, mas o arquivo versionado não é regerado automaticamente a cada push para refletir estado atual do repo neste checkout

### M35. 12 testes Deno de edge functions

- **Fonte:** `docs/agentes/mapa-repo.md:56; docs/estado/EVIDENCIAS.md:319-323` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Correção: a contagem real em _shared/ é 11 arquivos *_test.ts, não 12 (a evidência do item incluiu 'envelope', que não existe nesse diretório)
  - Só os testes de supabase/functions/_shared/ (11 de 49 arquivos _\_test.ts/_.test.ts no total) ganharam runner/gate; os outros 38 continuam sem nenhum
  - docs/agentes/mapa-repo.md:56 não foi atualizado para citar o gate novo em qa.yml
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:101-103 (comentário) + :106-112: novo step 'Testes das Edge Functions (deno)' instala Deno v2.9.8 e roda 'deno test --allow-all --node-modules-dir=none supabase/functions/_shared/' — exatamente os 12 arquivos _test.ts de _shared/ (agv, alertas, auth, cors, envelope, erp, forecast, inventory, prometheus, shared, tsp, webauthn)
  - qa.yml:201 torna isso um gate que barra o job: '[ "${{ steps.deno.outcome }}" = "success" ] \|\| fail "deno test (edge functions)"'
  - Contagem confirmada: find supabase/functions -name '_\_test.ts' -o -name '_.test.ts' = 49 arquivos no total; apenas os 12 de _shared/ entram no deno test da CI

### M36. 17 testes verdes em src/services (stock, picking, receiving, quality, movimentacao)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:9` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Picking continua fora de src/services (está em src/features/picking/services/pickingService.test.ts)
  - O total real (9 arquivos / ~52 it()) não bate com o '17' do título do item, que não foi atualizado
- **Evidência no HEAD:**
  - src/services/**tests**/ hoje tem 9 arquivos (authService.test.ts:3, barcodeService.test.ts:4, fornecedorScoreService.test.ts:12, movimentacaoService.test.ts:8, orderService.test.ts:4, productService.test.ts:5, qualityService.test.ts:4, receivingService.test.ts:4, stockService.test.ts:4) somando 48 it() de serviço + authService
  - src/features/picking/services/pickingService.test.ts ainda tem o teste de picking (6 it(), antes 3) e continua fora de src/services
  - GitHub (gh api .../pulls/368 + .../commits/08bfbb4.../check-runs): check 'Quality Gate' = success para o commit que deu origem ao HEAD 37217c6, incluindo o step 'Unit tests' (qa.yml:50) — resolve o 'verde NÃO VERIFICADO' da auditoria anterior (não havia node_modules)

### M37. 4 testes verdes em src/plugins/**tests**/registry.test.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:28` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - 'Verde' continua NÃO VERIFICADO (sem node_modules instalado para rodar vitest)
  - Registry continua sem nenhum consumidor fora dos próprios testes — parece código não usado pelo app em produção
- **Evidência no HEAD:**
  - src/plugins/**tests**/registry.test.ts:22,29,44,56 — 4 casos it() continuam presentes (semver, registra/ativa/desativa, host desatualizado, dispatch com isolamento)
  - grep -rln 'plugins/registry' em src/ fora de **tests** — vazio: nenhum arquivo do app importa o registry testado

### M38. 5 testes Deno de observabilidade (logger/prometheus/metrics)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:40` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - supabase/functions/metrics/ continua só com index.ts, sem teste próprio
  - withLogging() de _shared/logger.ts continua sem nenhum teste
- **Evidência no HEAD:**
  - supabase/functions/_shared/prometheus_test.ts continua com 5 Deno.test (linhas 5, 10, 14, 24, 30)
  - .github/workflows/qa.yml:105-112 agora instala Deno e roda 'deno test ... supabase/functions/_shared/'; qa.yml:201 barra a PR se o step 'deno' falhar — resolve a lacuna antiga de nenhum workflow rodar deno test. Ligado em ad723f5 (PR #333) 'ci: roda os 49 testes Deno das edge functions no Quality Gate'. Confirmado com gh api: check 'Quality Gate' do sha 08bfbb4 (PR #368, origem do HEAD) = success
  - grep -rl 'withLogging' supabase/functions/_shared/_\_test.ts e supabase/functions/metrics/_: nenhum resultado em arquivo de teste

### M39. 8 testes Deno do forecast (HW bate Naïve; autoForecast MAPE < 25%)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:23` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Os testes seguem usando dados sintéticos (syntheticSeries); MAPE<25% não comprova acurácia com rastreamento_historico real — não li o arquivo de teste linha a linha para confirmar o nome exato, mas a lacuna apontada (dado sintético) é consistente com o propósito do arquivo
- **Evidência no HEAD:**
  - supabase/functions/_shared/forecast_test.ts continua com 8 Deno.test
  - qa.yml:105-112 roda deno test sobre supabase/functions/_shared/ e qa.yml:201 barra no step 'deno'; check 'Quality Gate' do sha 08bfbb4 (origem do HEAD) = success — resolve a lacuna de runner

### M40. Advisories aceitos de extract-zip 2.0.1

- **Fonte:** `docs/SECURITY.md:163-164; .dep-audit-allowlist.json:12-15` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - entrada da allowlist continua obsoleta e precisa ser removida
  - docs/SECURITY.md:163-165 ainda descreve extract-zip 2.0.1 e diz 'a caminho: cypress 14 usa outro resolvedor' — texto desatualizado (cypress já está em 16.3.0, já migrado)
- **Evidência no HEAD:**
  - .dep-audit-allowlist.json:12-15 ainda tem a entrada extract-zip com os 2 GHSA
  - grep 'extract-zip' em package-lock.json: nenhuma ocorrência — pacote não está mais no lockfile
  - bun.lock:1453 confirma cypress@16.3.0 com dependência yauzl ^3.3.1 (não extract-zip)

### M41. Advisories aceitos de vite 5.4.21

- **Fonte:** `docs/SECURITY.md:156-158; .dep-audit-allowlist.json:3-8` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - entrada obsoleta na allowlist; docs/SECURITY.md:156-158 não reescrito
- **Evidência no HEAD:**
  - .dep-audit-allowlist.json:3-8 ainda lista os 4 GHSA de vite
  - package.json:220 "vite": "^6.4.6"
  - package-lock.json:19594-19596 node_modules/vite version 6.4.6 (única cópia de vite no lock)

### M42. Advisory aceito de basic-ftp 5.3.1

- **Fonte:** `docs/SECURITY.md:161-162; .dep-audit-allowlist.json:11` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - entrada obsoleta na allowlist; doc não reescrito
  - se @capacitor/cli (package.json:180, ^8.6.0) ainda funciona com get-uri nesse override continua NÃO VERIFICADO (exige rodar o build/FTP de fato)
- **Evidência no HEAD:**
  - .dep-audit-allowlist.json:11 ainda tem basic-ftp GHSA-c475-qrg2-pj4r
  - package.json:247 override basic-ftp ^6.2.4; package-lock.json:8953-8955 node_modules/basic-ftp version 6.2.6
  - package-lock.json:15306 get-uri declara "basic-ftp": "^5.0.2" como dependência mas o override força 6.2.6 — major cruzado, como antes

### M43. Advisory aceito de esbuild 0.18/0.21

- **Fonte:** `docs/SECURITY.md:156-157; .dep-audit-allowlist.json:9` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - entrada obsoleta na allowlist; doc não reescrito
- **Evidência no HEAD:**
  - .dep-audit-allowlist.json:9 ainda tem esbuild GHSA-67mh-4wv8-2f99
  - package-lock.json:10936-10938 node_modules/esbuild version 0.25.12 (única cópia não-@esbuild/*)
  - docs/SECURITY.md:156 ainda cita 'esbuild 0.18/0.21'

### M44. Advisory aceito de zod 3.25.76

- **Fonte:** `docs/SECURITY.md:159-160; .dep-audit-allowlist.json:10` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - entrada obsoleta na allowlist; doc não reescrito
  - afirmação de que o código não valida coleções sobredimensionadas continua NÃO VERIFICADO (não é estaticamente checável sem auditoria de código dedicada)
- **Evidência no HEAD:**
  - .dep-audit-allowlist.json:10 ainda tem zod GHSA-mrhx-c7xc-m3w5
  - package.json:175 "zod": "^4.6.6"; package-lock.json:20540-20542 node_modules/zod version 4.6.7
  - docs/SECURITY.md:159-160 ainda cita 'zod 3.25.76' e 'a correção exige Zod 4.6.6+' como pendência

### M45. Alias npm automation:nightly

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:13,31` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - nenhum workflow versionado dispara automation:nightly; continua dependendo de um timer systemd local não versionado, cuja ativação real não é verificável estaticamente
- **Evidência no HEAD:**
  - package.json:64 "automation:nightly": "node scripts/automation.mjs nightly --ref origin/main" (idêntico)
  - scripts/automation.mjs:955-965: opts.action === 'nightly' roda graph ensure + motor heal, cada um em try/catch, reporta resultados separados (idêntico)
  - scripts/automation.config.json:772 ainda tem bloco 'nightly'

### M46. Allowlist .dep-audit-allowlist.json

- **Fonte:** `docs/SECURITY.md:154; .dep-audit-allowlist.json:1-17` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - todas as 9 entradas são obsoletas; allowlist precisa ser esvaziada/revisada
  - docs/SECURITY.md:154-167 ainda descreve o estado anterior aos bumps e não foi reescrito
- **Evidência no HEAD:**
  - .dep-audit-allowlist.json:1-16 (lido na íntegra agora): ainda tem as mesmas 9 entradas (4 vite + 1 esbuild + 1 zod + 1 basic-ftp + 2 extract-zip), idênticas ao achado antigo
  - scripts/dep-audit.mjs:39 lê package-lock.json; .github/workflows/qa.yml:122 (`node scripts/dep-audit.mjs --level=high`) e qa.yml:202 (`steps.deps.outcome`) continuam no gate
  - nenhuma das 9 entradas corresponde a versão hoje instalada (vite 6.4.6, esbuild 0.25.12, zod 4.6.7, basic-ftp 6.2.6, extract-zip ausente) — confirmado nas linhas citadas em 887/889/890/891/892

### M47. Build falha (Tailwind 4 com plugin legado PostCSS)

- **Fonte:** `README.md:123 \| README_PT.md:123 \| docs/AUTOMACAO_LOCAL.md:43` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança media
- **O que falta:**
  - Build não foi executado nesta tarefa (proibido rodar npm install/build) — passar ou falhar continua NÃO VERIFICADO diretamente
  - A causa declarada nos docs (plugin legado) não corresponde à config real (@tailwindcss/postcss é o plugin atual, não legado); o descompasso doc-vs-código muda de natureza mas persiste
- **Evidência no HEAD:**
  - package.json:188 "@tailwindcss/postcss": "^4.3.5"; package.json:217 "tailwindcss": "^4.3.5" (antes era v3.4.17)
  - package-lock.json:18571-18573 node_modules/tailwindcss version 4.3.5 (Tailwind 4 real, confirmado no lock)
  - postcss.config.js: plugins: { "@tailwindcss/postcss": {} } — é o plugin OFICIAL do Tailwind 4 (não o 'legado' tailwindcss-direto); sem autoprefixer separado (correto p/ v4)

### M48. CD gate manual em produção

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:82` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem revisor obrigatório no environment production (confirmado agora via API, não só por inferência)
  - docs/SOC2_GAP_ANALYSIS.md:82 continua com ✅ apesar de main não ter branch protection nem ruleset
- **Evidência no HEAD:**
  - .github/workflows/cd.yml:81-84 deploy_production: needs: build (83), if: github.event.inputs.environment == 'production' (84) — mesma trava manual
  - cd.yml:32 '- run: npm ci' continua sendo o primeiro passo do job build (83 depende de build)
  - github_get_repo (API, verificado nesta sessão) confirma: sem branch protection, allow_merge_commit=true, allow_rebase_merge=true

### M49. CI ci.yml

- **Fonte:** `README.md:36 \| README_PT.md:36` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Passagem real do 'npm ci' no Actions continua NÃO VERIFICADO (nenhum run do GitHub Actions foi lido nesta tarefa, e a execução local foi proibida)
- **Evidência no HEAD:**
  - .github/workflows/ci.yml:3-7 continua disparando em push/PR para main/master/develop
  - ci.yml tem 'Install dependencies: npm ci' tanto no job validate quanto no job e2e-tests
  - ACHADO NOVO relevante: package-lock.json agora resolve vitest 5.1.1 com peerDependencies.vite = '^6.4.0 \|\| ^7.0.0 \|\| ^8.0.0', e o vite real instalado é 6.4.6 (dentro da faixa) — isso contradiz a causa específica que o AGENTS.md atual cita ('peer do vitest@5.0.3'); a versão e a causa citadas no AGENTS.md parecem desatualizadas frente ao lock real

### M50. Checklist: dependências atualizadas

- **Fonte:** `docs/SECURITY.md:60` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Checklist continua genérico, sem dono, sem marcação
  - Efetividade real do Dependabot (PRs de fato mergeadas) continua NÃO VERIFICADO (depende da API do GitHub)
- **Evidência no HEAD:**
  - docs/SECURITY.md:60 '- [ ] Dependências atualizadas' continua desmarcado
  - .github/dependabot.yml:1-23 continua ativo (npm semanal + github-actions semanal, groups radix-ui/testing/types)
  - qa.yml:131 'node scripts/dep-audit.mjs --level=high'; o gate real agora está em qa.yml:202 ('[ steps.deps.outcome = success ] \|\| fail dep-audit'), não mais em :188 como cita o AGENTS.md atual (referência de linha ficou desatualizada)

### M51. Cobertura de testes baixa: 8 arquivos com describe() em 1222 src

- **Fonte:** `.qa-report/simulacao-preventiva.md:13` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Cobertura medida segue muito abaixo da meta de 60% citada em .qa-report/simulacao-preventiva.md, mesmo com 85 arquivos de teste (o gate exige só 5-8%)
  - components/, pages/ e hooks/ continuam fora do escopo medido pela cobertura (vitest.config.ts:20)
- **Evidência no HEAD:**
  - find src -name '_.ts' -o -name '_.tsx' \| wc -l = 1275 arquivos (era 1222)
  - grep -rl 'describe(' src --include='_.ts' --include='_.tsx' \| wc -l = 85 arquivos (era 8) — aumento de ~10x
  - vitest.config.ts:29-33 thresholds atuais: lines 6, branches 8, functions 5, statements 6 — ainda muito abaixo da meta ≥60% citada em .qa-report/simulacao-preventiva.md:13

### M52. Cobertura v8 com include restrito e thresholds

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:44,116 \| docs/agentes/mapa-repo.md:58-59` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Threshold real (6/8/5/6) continua muito abaixo do citado nos docs (12/55/25/12) e da meta 70/60/60/70 citada no comentário da própria linha 28 do arquivo
- **Evidência no HEAD:**
  - vitest.config.ts:17 provider: 'v8'; :19 reportsDirectory '.qa-report/coverage'; :20 include restrito a services/features-services/lib; :29-33 thresholds { lines: 6, branches: 8, functions: 5, statements: 6 } (era 6/7/5/5 — mudança marginal em branches)
  - AGENTS.md (versão vigente neste HEAD) continua citando 'thresholds 12/55/25/12', valor que não bate com o real (6/8/5/6) — mesmo descompasso do achado antigo
  - qa.yml agora também barra em mais steps (deno, e2e, i18n_hard — linhas 200-201, 203), além de dep-audit (202), mas isso não altera o threshold de cobertura em si

### M53. Contract test carrier-track/contract_test.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem runner em CI/package.json para este arquivo específico
  - Assert trivial (mod !== undefined) continua sem valor
  - Promessa do cabeçalho (validar modo simulated) continua não cumprida
  - Duplicação com contract.test.ts persiste
- **Evidência no HEAD:**
  - supabase/functions/carrier-track/contract_test.ts (10 linhas de Deno.test) e contract.test.ts continuam coexistindo no mesmo diretório
  - contract_test.ts:16: 'const mod = await import("./index.ts").catch(() => null);' ainda tolera falha e o assert (linha 21) ainda é 'assert(mod !== undefined)', sempre verdadeiro
  - O novo step Deno do CI (.github/workflows/qa.yml:110-113) roda só 'supabase/functions/_shared/', não alcança supabase/functions/carrier-track/contract_test.ts

### M54. Contract test de db-alert-monitor (cenários 401/403)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:41` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continuam ausentes cenários reais de 401/403 (autenticação/autorização)
  - Sem runner em CI para este arquivo
  - Deduplicação de alerta no banco permanece NÃO VERIFICADO (depende de produção)
- **Evidência no HEAD:**
  - supabase/functions/db-alert-monitor/contract_test.ts:11-26: o 'fuzz de 400 cenários' continua testando só o schema Zod (DbAlertMonitorSchema), não HTTP 401/403
  - supabase/functions/db-alert-monitor/contract_test.ts:28-32: só tipos hostis no schema, nenhum teste de autenticação/autorização HTTP
  - O novo step Deno do CI (.github/workflows/qa.yml:110-113) roda apenas supabase/functions/_shared/, não db-alert-monitor/

### M55. Contract tests Deno das 8 edge functions críticas (auth-2fa-verify, auth-refresh-token, carrier-book, carrier-track, create-sales-order, create-shipment, inventory-transfer, pix-generate)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:30` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - O novo step Deno do CI (qa.yml:110-113) só cobre supabase/functions/_shared/*_test.ts, não os contract.test.ts das 8 functions citadas no plano
  - Ainda não há runner ligado especificamente a esses 8 arquivos
- **Evidência no HEAD:**
  - Os 8 arquivos contract.test.ts continuam existindo nos diretórios das respectivas functions (ex.: supabase/functions/auth-2fa-verify/contract.test.ts, supabase/functions/pix-generate/contract.test.ts)
  - .github/workflows/qa.yml:110-113 (commit ad723f5, #333) adicionou um step Deno no Quality Gate, mas o comando é 'deno test --allow-all --node-modules-dir=none supabase/functions/_shared/' — restrito ao diretório _shared/, que só contém *_test.ts (auth_test.ts, erp_test.ts, forecast_test.ts, etc., 11 arquivos), não os contract.test.ts das 8 functions críticas
  - package.json: nenhum script 'deno test' ou equivalente que rode os contract.test.ts dessas 8 pastas (grep só mostra scripts vitest/playwright)

### M56. Contract tests Deno das edge functions

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:116 \| README.md:34 \| README_PT.md:34` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Os 25 arquivos *contract*test* fora de _shared/ continuam sem nenhum runner no CI
  - O step novo valida só _shared/ (schema Zod), não o contrato HTTP completo das funções individuais
- **Evidência no HEAD:**
  - find supabase/functions -iname '*contract*test*' \| wc -l = 25 (mesmos arquivos de antes, ex.: supabase/functions/bulk-delete/contract.test.ts, supabase/functions/db-alert-monitor/contract_test.ts)
  - Nenhum deno.json na raiz ou em supabase/functions (find vazio)
  - NOVO: .github/workflows/qa.yml:106-112 agora instala Deno (denoland/setup-deno@v2) e roda 'deno test --allow-all --node-modules-dir=none supabase/functions/_shared/' (id: deno), barrando o gate em qa.yml:201 se falhar — commit ad723f5 'ci: roda os 49 testes Deno das edge functions no Quality Gate (#333)'

### M57. Contract tests de Edge Functions: 20/20 críticas, 34 casos contra os schemas de _shared/schemas.ts, baseline de 14 funções com teste

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:30, :68` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - O novo step de deno test do Quality Gate (qa.yml:110-112) não cobre os contract.test.ts das funções; os 89 casos continuam sem nenhum runner/gate, 'verde' continua NÃO VERIFICADO
  - A lista das '20 críticas' e '34 casos' do doc continua não identificável no código
- **Evidência no HEAD:**
  - find supabase/functions -iname '*contract*test*': 25 arquivos hoje (89 Deno.test no total), 23 importam _shared/schemas.ts; supabase/functions/_shared/schemas.ts existe
  - 27 pastas de função têm algum _test_.ts hoje (baseline histórico era 14)
  - .github/workflows/qa.yml:105-112 (job 'Quality Gate') instala Deno e roda 'deno test --allow-all --node-modules-dir=none supabase/functions/_shared/' — o path passado é só _shared/, então não alcança os contract.test.ts (ficam em supabase/functions/<nome>/contract.test.ts, fora de _shared/)

### M58. Cypress como dependência dev

- **Fonte:** `docs/SECURITY.md:164` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - cypress e @percy/cypress continuam como dependência morta, sem config nem specs
  - extract-zip continua na allowlist de supply chain por causa do cypress não removido
- **Evidência no HEAD:**
  - package.json:182 '@percy/cypress': '^3.1.9'; package.json:203 'cypress': '^16.3.0' — mesmas linhas e versões do achado antigo
  - find . -maxdepth 1/2 -iname 'cypress*' sem resultado (sem config.*, sem specs)
  - playwright.config.ts continua sendo o E2E real do projeto (tests/e2e/)

### M59. Dependências: 0 vulnerabilidades high/critical (execucao-final)

- **Fonte:** `.qa-report/execucao-final.md:10; .qa-report/execucao-final-v2.md:12` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum dos dois arquivos foi atualizado ou corrigido desde o commit da auditoria anterior; a contradição '0 high/critical' vs 'high=2 aceitos' permanece
- **Evidência no HEAD:**
  - .qa-report/execucao-final.md:3,10 e .qa-report/execucao-final-v2.md:3,12 — mesmo texto, data 2026-07-15, commit 52b02f6 (`git log -1`)
  - .qa-report/dep-audit.md:5 'high=2' (aceitos em allowlist, não zero) no mesmo HEAD
  - docs/SECURITY.md:120 ainda registra que 'npm audit' retorna 404 no mirror

### M60. Dockerfile quebrado (COPY nginx.conf inexistente, Node 18)

- **Fonte:** `docs/agentes/deploy.md:93-96` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - build da imagem ainda falharia no stage production por falta de nginx.conf
  - stage builder ainda não tem devDependencies para rodar `npm run build`
  - Node 18 ainda contraria o Node 20+ exigido pelo projeto
- **Evidência no HEAD:**
  - Dockerfile:5,13 'FROM node:18-alpine' (deps/builder); Dockerfile:34 'FROM nginx:1.25-alpine' — arquivo no commit 52b02f6 (2026-11-12), sem mudança desde então (`git log -1 -- Dockerfile`)
  - Dockerfile:43 'COPY nginx.conf /etc/nginx/nginx.conf' — `ls nginx.conf` confirma 'No such file or directory' no HEAD atual
  - Dockerfile:10 'npm ci --only=production' seguido de Dockerfile:31 'npm run build' (sem devDependencies, inclusive vite)

### M61. E2E de fluxos críticos

- **Fonte:** `docs/ARCHITECTURE.md:247` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum submit real de receber/separar/expedir com persistência testado em CI
  - wms-flow.spec.ts/basic-flow.spec.ts seguem fora do gate que bloqueia a PR
- **Evidência no HEAD:**
  - tests/e2e/wms-flow.spec.ts:86,140 e basic-flow.spec.ts continuam só testando renderização/navegação ('renderiza sem crash', 'navegação sequencial'), sem submit de operação de negócio
  - qa.yml:115-123 'E2E smoke (Playwright)' perdeu o `continue-on-error: true` que tinha antes e agora está na lista de checks obrigatórios ('[ "${{ steps.e2e.outcome }}" = "success" ] \|\| fail "e2e smoke"') — mas esse step só roda `routes-smoke.spec.ts`, não wms-flow/basic-flow
  - ci.yml:45-72 job `e2e-tests` (que rodaria a suíte completa via `npm run test:e2e:build`) continua com `needs: validate` e seu próprio `npm ci` (linha 65), dependência que AGENTS.md declara quebrada

### M62. E2E de login/logout

- **Fonte:** `docs/ARCHITECTURE.md:245-247` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Logout real (invalidação de sessão no backend) não é exercitado em nenhum teste
  - auth-real.spec.ts roda só semanalmente/manual, não a cada PR
- **Evidência no HEAD:**
  - tests/e2e/auth-real.spec.ts (novo, introduzido em 5c5dd4b '#281'; reforçado em 8874e2a '#296' e 78fff6f '#299'): faz login de verdade via formulário (linhas 22-24: fill + submit real, sem injectSession) contra o Supabase do ambiente e confere RPCs/edge functions autorizadas
  - .github/workflows/e2e-real.yml (novo): `workflow_dispatch` + `schedule: cron: '0 9 * * 1'` roda `playwright test tests/e2e/auth-real.spec.ts` com secrets `E2E_USER_EMAIL`/`E2E_USER_PASSWORD`
  - tests/e2e/fixtures/auth.ts:106-108 ainda intercepta `**/auth/v1/logout` com mock — auth-navigation.spec.ts:39-43 (logout via UI) continua testando contra esse mock, sem teste de logout real

### M63. E2E de persistência de sessão

- **Fonte:** `docs/ARCHITECTURE.md:247` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - nenhum teste novo (incluindo o novo auth-real.spec.ts) cobre reload de página com sessão real persistida
  - gate da PR continua sem rodar este specs
- **Evidência no HEAD:**
  - tests/e2e/auth-flow.spec.ts:10-16 ainda injeta sessão via `injectSession`/localStorage e recarrega a página, sem login real
  - tests/e2e/fixtures/auth.ts:6-11 e :149-175 ('injectSession') inalterados nesse ponto — sessão continua sendo mock, não a prova de persistência de um login real
  - qa.yml roda só `routes-smoke.spec.ts` no gate (linha 119); `auth-flow.spec.ts`/`auth-navigation.spec.ts` continuam fora do bloqueio da PR, só no job `e2e-tests` do ci.yml, que depende de `npm ci` (quebrado por AGENTS.md)

### M64. Edge Functions com Zod 0/245

- **Fonte:** `.qa-report/simulacao-preventiva.md:14` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Contagem exata é 33/247 sem validação detectável (não 32); 'scanner-ocr' faltou na lista original
  - Não confirmado caso a caso se as ~33 funções restantes realmente recebem input de usuário que precisaria de Zod
- **Evidência no HEAD:**
  - supabase/functions: 247 pastas de função (excluindo _shared e tests) no HEAD atual
  - 215/247 index.ts têm evidência de validação (`_shared/schemas` import, `validateInput`/`safeParse`/`.parse(` ou import direto de zod), contagem feita por grep nesta sessão
  - 32 funções sem nenhuma evidência de Zod: alerta-divergencia-fornecedor, auth-logout, backend-health, backup-database, calculate-kpis, check-reorder, cron-daily, cron-weekly, gerar-desafios-diarios, get-permissions, health, health-check, integration-accounting/ecommerce/erp/marketplace, merge-pdfs, metrics, notification-push/sms/whatsapp, parse-excel, parse-pdf, produtos-sync, reorder-check, reorde

### M65. Evidência SOC 2: Zod 212/212 Edge Functions

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:29` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Doc SOC2 continua com número desatualizado/inflado (212/212)
  - Métrica real (103/182 com Zod efetivo) é bem inferior ao afirmado
  - Regressão de cobertura Zod ainda não barra o CI
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:51 e :114 continuam afirmando 'Zod 212/212 Edge Functions' (texto inalterado)
  - scripts/audit-zod.mjs foi reescrito (comentário E-008, linha ~39-45) para distinguir GenericPayloadSchema (contrato vazio) de Zod real; rodei o script agora (estático, só leitura): 247 functions, 182 com body, 103 com Zod real, 78 com GenericPayloadSchema (não valida campo), 1 sem Zod
  - Isso mostra que a cobertura real é bem menor que 212/212 e menor até que os 209/209 relatados antes — o script ficou mais preciso e revelou mais lacunas, não menos

### M66. Gate Type-check (tsc) verde

- **Fonte:** `.qa-report/summary.md:6` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Execução real do gate verde em CI não comprovada (node_modules ausente; npm ci dado como quebrado)
  - docs/AUTOMACAO_LOCAL.md:43 não foi atualizada após o fix
- **Evidência no HEAD:**
  - package.json:24 agora `"typecheck": "tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json"` (antes era `tsc --noEmit` sem projeto, um no-op)
  - commit ffabe15b78f01ee3a788608e51db3849faf75ce0 (22/11/2026, PR #183) 'fix(ci): typecheck compila de verdade e corrige 21 erros herdados' — mensagem do commit confirma: o script antigo nunca compilava nada (gate passava sempre) e corrige 21 erros reais em 11 arquivos de src/
  - tsconfig.json:14-22 `files: []` + `references` — continua sendo no-op SEM `-p`, mas o script já passa `-p` explicitamente

### M67. Gate de cobertura Vitest restrito a services/lib (12/55/25/12)

- **Fonte:** `docs/estado/EVIDENCIAS.md:337-346` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - divergência entre doc e código persiste; valores reais continuam muito abaixo do documentado
  - src/components, src/pages e src/hooks continuam fora do include de cobertura
- **Evidência no HEAD:**
  - vitest.config.ts:19 'include: ["src/services/**", "src/features/**/services/**", "src/lib/**"]' — restrição confirmada
  - vitest.config.ts:27-32 'thresholds: { lines: 6, branches: 8, functions: 5, statements: 6 }' — não são 12/55/25/12 (nem os 6/7/5/5 de uma leitura ainda mais antiga; branches e statements subiram 1pp cada)
  - docs/estado/EVIDENCIAS.md:341 ainda afirma 'thresholds — lines 12, branches 55, functions 25, statements 12', mesmo após o arquivo ter sido editado em 4f1a984 (2026-11-21, posterior à auditoria de 20/11) sem corrigir este trecho

### M68. Gate de cobertura v8 em vitest.config.ts (lines 12 / branches 55 / functions 25)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:9` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Thresholds reais (6/8/5/6) continuam muito abaixo dos 12/55/25/12 declarados em AGENTS.md
  - components/, pages/ e hooks/ continuam fora da medição de cobertura
- **Evidência no HEAD:**
  - vitest.config.ts:29-34 — thresholds atuais lines:6, branches:8, functions:5, statements:6 (antes 6/7/5/5); ainda muito abaixo de 12/55/25
  - vitest.config.ts:28 — comentário 'valores reais medidos (12/2026); sobe 5pp por rodada até 70/60/60/70' permanece só comentário
  - AGENTS.md (seção Qualidade e guardas, cabeçalho deste chat) ainda cita 'thresholds 12/55/25/12', divergente do código

### M69. Gate de supply-chain bloqueia advisories high+

- **Fonte:** `README.md:75 \| README_PT.md:75` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - sem rede, o script continua saindo 0 (verde) sem auditar nada — mesmo comportamento de antes
  - allowlist continua silenciando os mesmos 9 advisories sem revisão
- **Evidência no HEAD:**
  - scripts/dep-audit.mjs:62-64 ainda tem 'process.exit(0); // sem rede: não bloqueia o build' em caso de falha na consulta ao registro — script e allowlist não mudaram desde 52b02f6 (2026-11-12, `git log -1`)
  - .dep-audit-allowlist.json (mesmo commit) continua com 9 URLs de advisory aceitas (vite x4, esbuild, zod, basic-ftp, extract-zip x2)
  - README.md:75 'Supply-chain gate blocks `high`+ advisories' — mesma frase, mesmo commit, sem nuance sobre o fail-open

### M70. Gate manual de produção no CD

- **Fonte:** `README.md:36 \| README_PT.md:36` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Gate continua sendo só disparo manual; required reviewers no environment production não verificados via API nesta checagem
  - Divergência Lovable (docs) vs Vercel (cd.yml) persiste — produção viva continua NÃO VERIFICADA
- **Evidência no HEAD:**
  - .github/workflows/cd.yml:6-12 `workflow_dispatch` com input `environment` [staging, production]
  - .github/workflows/cd.yml:84 `deploy_production` só roda `if: github.event.inputs.environment == 'production'`
  - .github/workflows/cd.yml:88-90 `environment: name: production, url: https://estoki-v2.vercel.app`

### M71. Gate manual de produção via workflow_dispatch

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:12` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - O dispatch manual não controla a produção de fato: a integração Git nativa da Vercel já publica production em todo push em main (docs/agentes/deploy.md), fora do alcance do gate workflow_dispatch
  - deploy_production pode terminar verde sem deploy real quando VERCEL_TOKEN está ausente/inválido (cd.yml, step de deploy com ::warning::/exit 0) — regressão frente ao comportamento em 1412962, que falhava nesse caso
  - Qual hospedagem é a produção viva (Vercel vs Lovable) continua NÃO VERIFICADO nesta sessão (sem acesso de rede para testar as URLs)
- **Evidência no HEAD:**
  - .github/workflows/cd.yml:3-13 push em main + workflow_dispatch com input environment [staging, production]
  - .github/workflows/cd.yml:81-90 job deploy_production só com inputs.environment=='production', environment: production
  - .github/workflows/cd.yml:99-111 sai 0 com ::warning:: se VERCEL_TOKEN ausente ou inválido — o job fica verde sem publicar

### M72. Gatilho pre-commit via ponte privada

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:26` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua exigindo ativação manual (`npm run automation:install-hooks`); neste checkout não está instalado
  - install-hooks (automation.mjs:975-977) continua exigindo doctor ok antes de instalar
- **Evidência no HEAD:**
  - `ls -la .git/hooks/` no HEAD atual → só arquivos `*.sample`, nenhum hook real instalado neste clone
  - scripts/automation.mjs:33 `pre-commit` segue listado no array EVENTS
  - scripts/automation.mjs:913-932 lógica de pre-commit (roda testes se tocar tooling, marca grafo se tocar src/**) — igual à auditoria anterior

### M73. Gatilho pre-push

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:27` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Depende de automation:install-hooks manual; não instalado neste clone
- **Evidência no HEAD:**
  - scripts/automation.mjs:905-911 `pre-push`: `doctor(ctx)` → se falhar retorna `doctor_failed`, senão `runTests(ctx)` — inalterado
  - scripts/automation.mjs:585 continua emitindo "hooks não instalados; use install-hooks após validar o snapshot"
  - `.git/hooks/` sem hook real instalado neste clone (mesma verificação do idx 927)

### M74. Gatilhos post-commit/post-merge/post-checkout marcam grafo sujo

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:28` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Depende de install-hooks manual; não instalado neste clone
- **Evidência no HEAD:**
  - scripts/automation.mjs:934 `["post-commit", "post-merge", "post-checkout"].includes(event)) return graph(ctx, ["mark"])` — mesma linha da auditoria anterior
  - scripts/graphify-local.mjs:848 `atomic(.../dirty.json, { markedAt: new Date().toISOString() })` — só marca, não reconstrói, igual antes
  - `.git/hooks/` sem instalação real neste clone

### M75. Graphify em .tools/graphify/.venv

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:45` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ambiente .tools/ continua não existindo no checkout; criação e funcionamento sob demanda não verificados por execução
- **Evidência no HEAD:**
  - `.tools` inexistente no checkout atual (mesma situação)
  - graphify.local.json:4-9 `environment: .tools/graphify/.venv`, `pin: 0.9.97`, `pythonVersion: 3.11`, `adapter: generic`
  - scripts/graphify-local.mjs:303 valida `adapter === 'generic' && scope.length !== 1`; linha 864 só compara venv quando `config.adapter === 'champions'` — perfil atual (generic) não cai nessa checagem, confirmando a correção de lacuna já feita na rodada anterior

### M76. Guard scripts/migrations-todo-check.mjs + job no qa.yml

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:38` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Não bloqueia PR (continue-on-error + ausente do gate final)
  - Sem script npm dedicado em package.json
  - Continua step do job qa, não job dedicado
- **Evidência no HEAD:**
  - scripts/migrations-todo-check.mjs:17 — PATTERN /\b(TODO\|FIXME\|XXX\|HACK\|PENDING)\b/ inalterado; :44 process.exit(1) inalterado
  - .github/workflows/qa.yml:97-100 — step 'Migrations TODO guard' id migrations_todo, continue-on-error: true, ainda dentro do job qa
  - .github/workflows/qa.yml:189-204 — gate final não checa steps.migrations_todo em nenhuma linha

### M77. Item #1: subir cobertura em services/ e hooks críticos

- **Fonte:** `.qa-report/simulacao-preventiva.md:32; .qa-report/simulacao-preventiva.md:13` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - src/hooks/** continua fora do coverage.include (não medido)
  - Thresholds reais (6/8/5/6) seguem muito distantes da meta declarada >=60%
- **Evidência no HEAD:**
  - vitest.config.ts:19 `coverage.include` continua só `src/services/**, src/features/**/services/**, src/lib/**` — `src/hooks/**` continua fora da medição
  - vitest.config.ts:27-32 thresholds atuais `lines 6, branches 8, functions 5, statements 6` — ainda muito abaixo da meta >=60% e divergentes do '12/55/25/12' citado no AGENTS.md vigente
  - Testes de hooks subiram de 1 para 7 arquivos: src/hooks/**tests**/{useApplyDefaultSavedFilter,useDocumentTitle,useKeyboardShortcuts}.test.tsx + src/features/{inventory,dashboard}/hooks/**tests** + src/features/analytics/hooks/**tests**/{useRealtimeKPIs,useOperationalLive}.test.tsx

### M78. Item #2: Zod nas 20 Edge Functions críticas, depois expandir (habilita #19)

- **Fonte:** `.qa-report/simulacao-preventiva.md:28` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - 78 funções usam GenericPayloadSchema, que aceita qualquer objeto e não valida nenhum campo — não é cobertura real, é um stub que ecoa validação
  - 1 função continua sem Zod algum
  - audit-zod.mjs continua informativo (continue-on-error no step id: zod) e fora do bloco final de gate — regressão de cobertura real não barra a PR
- **Evidência no HEAD:**
  - scripts/audit-zod.mjs agora separa 'GenericPayloadSchema' (contrato vazio, z.record(z.unknown())) de Zod real: linha ~40 'usaGenerico' e condição '(!usaGenerico \|\| /.safeParse(/.test(src))'
  - Rodando node scripts/audit-zod.mjs no HEAD: .qa-report/zod-coverage.md → 'Total de functions: 247', 'Com body: 182', 'Com Zod: 103', 'Schema genérico (GenericPayloadSchema — não valida campo): 78', 'Faltando Zod: 1'
  - supabase/functions/_shared/schemas.ts:4 ainda em zod@v3.22.4 (deno.land), front em zod ^4.6.6 (package.json:175) — divergência de versão mantida

### M79. Job E2E de acessibilidade no qa.yml

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:32` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda não há job/step dedicado de a11y no qa.yml — o a11y-smoke não está no gate de PR
  - Escopo de rotas públicas cobertas pelo a11y-smoke ainda é pequeno (3 rotas)
- **Evidência no HEAD:**
  - grep -rn 'a11y' .github/workflows/*.yml — nenhum resultado: ainda não existe job/step de a11y no qa.yml
  - .github/workflows/qa.yml:115-122 — step 'E2E smoke' roda só tests/e2e/routes-smoke.spec.ts, e agora está no gate final (qa.yml:203, antes continue-on-error isolado sem checagem)
  - tests/e2e/a11y-smoke.spec.ts:21 — PUBLIC_ROUTES agora inclui '/', '/auth' E '/auth/login' (antes só 2 rotas; /auth/login tinha violação de contraste real)

### M80. Marcadores TODO/mock/placeholder em src/ e métrica '0 TODOs no código'

- **Fonte:** `docs/estado/EVIDENCIAS.md:443-447 \| docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:172` · **Declarado:** dado como parcial · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela de EVIDENCIAS.md continua desatualizada e as novas ocorrências de mock/placeholder em src/ (489/267) continuam sem classificação entre dado de teste e simulação em produção
- **Evidência no HEAD:**
  - grep -rn TODO src \| wc -l = 0 — confirma a métrica '0 TODOs' de docs/estado/EVIDENCIAS.md:444, igual ao HEAD antigo
  - docs/estado/EVIDENCIAS.md:443-447 ainda traz a tabela antiga sem atualização (TODO 219, mock 221, placeholder 265)
  - grep -rni mock src = 489 (case-sensitive 421) — subiu de 226/200 (HEAD antigo) para 489/421 agora

### M81. Métrica: testes unitários 963 -> 1.080+

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:166` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança media
- **O que falta:**
  - Contagem estática de casos (~330) ainda muito abaixo dos '1.080+' afirmados no histórico
  - Execução real da suíte não verificável sem node_modules/instalação (vedada pela tarefa)
- **Evidência no HEAD:**
  - find src ( -name '_.test._' -o -name '_.spec._' ) \| wc -l = 84 arquivos (antes 20)
  - grep -ohE '(it\|test)\(' nesses arquivos \| wc -l = 329 casos estáticos (antes ~64), ainda abaixo dos 1.080+ afirmados em docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:166
  - node_modules ausente nesta sessão e npm install não autorizado — não foi possível reexecutar vitest run para confirmar se a suíte efetivamente coleta e passa

### M82. Nenhum workflow aplica DDL nem faz deploy de edge function

- **Fonte:** `docs/agentes/github-ci.md:88-90 \| docs/agentes/banco.md:62-65` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - 4 workflows são manuais (workflow_dispatch + confirmação IMPLANTAR), não automáticos — a doc erra em dizer 'nenhum workflow', mas o deploy/DDL contínuo automático continua inexistente
  - docs/agentes/github-ci.md e docs/agentes/banco.md não foram atualizados para citar os 4 workflows
- **Evidência no HEAD:**
  - .github/workflows/deploy-functions.yml:120, edges-obsoletas.yml:166, edges-guarda-cron.yml:137, edges-produtos-sync.yml:158 fazem 'npx supabase@3.1.0 functions deploy ... --project-ref ookjbflsnoefnsixrspc --use-api --yes' — agora existem workflows que deployam edge function em produção
  - edges-guarda-cron.yml:152-158 ('Aplicar a migration dos crons') faz POST do conteúdo de supabase/migrations/20261126120000_SEC_cron-header-x-cron-secret.sql via API de management do Supabase (database/query) — aplica DDL em produção
  - edges-produtos-sync.yml:159 ('Aplicar a migration do cursor e do cron') aplica supabase/migrations/20261126130000_CAT_produtos-sync.sql pelo mesmo mecanismo

### M83. Orçamentos de bundle size-limit

- **Fonte:** `README.md:35 \| README_PT.md:35` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Mesma lacuna: em qa.yml (gate de PR) size-limit não barra; em cd.yml seria bloqueante na teoria, mas isso só se confirma rodando o workflow de deploy, não feito nesta sessão
- **Evidência no HEAD:**
  - .size-limit.json:1-20 ainda tem os budgets (main entry 240 KB, vendor-recharts 170 KB, vendor-motion 50 KB, lazy exceljs 270 KB...)
  - .github/workflows/qa.yml:72-75 'Bundle budget (size-limit)' roda 'npx size-limit' com continue-on-error: true e segue fora do gate final (qa.yml:189-203 só verifica agents_md/lint/typecheck/test/build/rls/i18n_hard/deno/deps/e2e, sem 'size')
  - .github/workflows/cd.yml:37 'run: npx size-limit' sem continue-on-error próximo — nesse workflow seria bloqueante na teoria, eficácia real NÃO VERIFICADA sem consultar runs

### M84. Plano de subir cobertura 5pp por rodada até 70/60/60/70

- **Fonte:** `docs/estado/EVIDENCIAS.md:344-345` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum mecanismo automático de incremento; subida manual e muito menor que 5pp/rodada
  - AGENTS.md:144 e o corpo de EVIDENCIAS.md:340-350 continuam com números errados mesmo havendo banner novo correto
- **Evidência no HEAD:**
  - vitest.config.ts:28 comentário 'Coverage gate — valores reais medidos (12/2026); sobe 5pp por rodada até 70/60/60/70' — ainda só comentário, sem mecanismo de incremento automático
  - vitest.config.ts:30-33 thresholds atuais: lines 6, branches 8, functions 5, statements 6 (antes: 6/7/5/5) — subiu só 1pp em branches e statements, não 5pp
  - docs/estado/EVIDENCIAS.md:6 (banner 21/11/2026) já cita 'cobertura 6/8/5/6', batendo com o threshold atual, mas o corpo do arquivo em EVIDENCIAS.md:345-347 continua com o texto antigo ('patamar atual é 12%', thresholds citados como 12/55/25/12)

### M85. Playwright (E2E) bloqueando merges no CI

- **Fonte:** `docs/ARCHITECTURE.md:239` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ausência de required_status_checks na branch protection (idx 936) significa que o E2E bloqueante dentro do workflow não impede de fato o merge no GitHub
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:115-123 'E2E smoke (Playwright)' (id: e2e) não tem mais continue-on-error (antes tinha) e agora entra no gate final: qa.yml:203 '[ "${{ steps.e2e.outcome }}" = "success" ] \|\| fail "e2e smoke"'
  - .github/workflows/ci.yml:46-74 job 'Playwright E2E' roda 'npm run test:e2e:build' sem continue-on-error, dependendo de 'npm ci' (ci.yml:68)
  - github_get_branch_protection(main) verificada nesta sessão não tem required_status_checks — nenhum check é obrigatório para o merge, então mesmo com qa.yml/ci.yml falhando o botão de merge do GitHub não é bloqueado de fato

### M86. Ponte privada .tools/repo-automation/

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:31` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ponte continua só existindo após rodar 'npm run automation:install-hooks' localmente; não executável/verificável nesta sessão (não autorizado)
  - Preservação de stdin/erros dos hooks Husky continua NÃO VERIFICADO
- **Evidência no HEAD:**
  - ls .tools → 'No such file or directory', ainda não instalado neste clone
  - .gitignore:81 '/.tools/repo-automation/' continua ignorado (é local por design)
  - package.json:67-68 'automation:install-hooks'/'automation:uninstall-hooks' -> scripts/automation.mjs, ainda presentes

### M87. Prettier 3.8.3 como devDependency direta

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:43` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Doc continua citando 3.8.3; a versão real instalada é 3.9.10 (package.json) / 3.10.1 (lockfile) — divergência preexistente, não corrigida
- **Evidência no HEAD:**
  - package.json:212 "prettier": "^3.9.10" (não 3.8.3)
  - package-lock.json:15855-15857 node_modules/prettier version 3.10.1
  - docs/AUTOMACAO_LOCAL.md:43 ainda afirma 'Prettier 3.8.3 já existia no lock como peer e agora é dependência direta' — texto da doc não mudou e continua divergindo da versão real

### M88. Protocolo de validação: tsgo, vitest run, supabase--linter

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:80` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - tsgo/@typescript/native-preview continua ausente do repo
  - supabase--linter continua sem runner/CI no repo
  - Protocolo continua só texto em docs/PLANO_MELHORIAS_2026.md:80
- **Evidência no HEAD:**
  - package.json:24 — "typecheck": "tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json" — ainda tsc, não tsgo
  - grep -rn 'tsgo\|native-preview' package.json .github/ scripts/ — nenhum resultado fora de docs/PLANO_MELHORIAS_2026.md:31,80
  - grep -rn 'supabase--linter' package.json .github/ scripts/ — nenhum resultado: ferramenta externa do Lovable, sem runner no repo

### M89. Próximo passo: deploy em staging (npm run deploy:preview)

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:200-204` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - deploy:preview (netlify) continua órfão
  - deploy.md:9-11 continua desatualizado citando Lovable, igual já estava na auditoria de 1412962 — não é uma regressão nova nem uma correção nova
  - confirmação de deploy de staging bem-sucedido depende de execução real do CI/Vercel, não verificável estaticamente
- **Evidência no HEAD:**
  - package.json:42 "deploy:preview": "netlify deploy" — ainda existe, sem netlify.toml, sem pasta .netlify, sem netlify-cli em package.json/package-lock.json (grep sem resultado) — comando continua desconectado
  - .github/workflows/cd.yml (HEAD, lido na íntegra): zero menções a 'lovable' (grep -i lovable sem match); staging e produção usam só https://estoki-v2.vercel.app (linhas 51,77,90,115)
  - git log --follow .github/workflows/cd.yml: commit 8635a41 'infra(cd): migra CD de Lovable para Vercel (deploy via token + smoke do dominio real)' — migração ocorreu entre o commit da auditoria (1412962) e o HEAD atual

### M90. Próximo passo: executar testes e cobertura localmente

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:180-186` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Execução local de testes/cobertura continua bloqueada por npm ci quebrado (confirmado pelo próprio AGENTS.md atual, não executei para não violar a regra de não rodar npm install)
  - Script 'test' continua em modo watch, não finito
- **Evidência no HEAD:**
  - package.json:12 "test": "vitest" (modo watch, não finito) e :14 "test:coverage": "vitest run --coverage" — mesma estrutura da auditoria antiga
  - AGENTS.md (seção 'Qualidade e guardas', HEAD atual): 'npm ci está quebrado: as execuções recentes do ci.yml falham no step Install dependencies e npm ci --dry-run aborta localmente em #loadPeerSet (peer do vitest@5.0.3...)' — bloqueio de execução local confirmado como ainda vigente pela própria regra do repo
  - package.json:220-221: vite ^6.4.6, vitest ^5.1.0 (versões mudaram desde o texto antigo de docs/AUTOMACAO_LOCAL.md:43, que cita 'Vite 5 e Vitest 5' — doc não foi atualizada para refletir o bump de Vite para a major 6)

### M91. QA step npm audit --omit=dev --audit-level=high

- **Fonte:** `docs/OBSERVABILITY.md:40` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - O step continua sem poder falhar o job (\|\| true + continue-on-error) e fora do gate final — não barra PR, igual à auditoria antiga
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:124-127 (lido no HEAD): step 'Security (npm audit)' roda 'npm audit --omit=dev --audit-level=high \| tee .qa-report/security.md \|\| true' com 'continue-on-error: true' — texto idêntico ao citado na auditoria antiga
  - qa.yml:189-199 'Falhar se qualquer verificação crítica quebrou': checa agents_md, lint, typecheck, test, build, rls — 'security'/npm audit não está na lista, confirmando que não barra o gate

### M92. Redução do bundle size inicial

- **Fonte:** `docs/adr/0001-architecture-overview.md:21` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - ADR (docs/adr/0001-architecture-overview.md:21) continua sem métrica antes/depois no repo
  - size-limit continua com continue-on-error e fora do gate que barra PR
  - Tamanho real do bundle não medido nesta sessão (build não executado)
- **Evidência no HEAD:**
  - qa.yml:72-75 (HEAD): step 'Bundle budget (size-limit)' roda 'npx size-limit' com 'continue-on-error: true'; não aparece no gate final (qa.yml:189-199)
  - vite.config.ts:173 chunkSizeWarningLimit: 600; manualChunks ainda presente (linhas 176+) com o mesmo comentário sobre o crash de produção 'forwardRef'
  - .size-limit.json (raiz, lido no HEAD): mesmo budget 'main entry (index)' 240 KB gzip e demais entradas (vendor-recharts, vendor-motion, exceljs, jspdf, html2canvas, CSS)

### M93. Registro: scripts/ci/actions-kpi.mjs (+ unit)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:61-62` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - scripts/ci/actions-kpi.unit.mjs continua sem runner automático (nenhum workflow nem testSuites do automation.config.json o executa) — só invocação manual
- **Evidência no HEAD:**
  - .github/workflows/branch-hygiene-audit.yml:75 chama 'node scripts/ci/actions-kpi.mjs' — chamador do script principal confirmado
  - scripts/automation.config.json:119-122 e :127-128 (HEAD): entrada para actions-kpi.unit.mjs tem 'reason': 'Legado mantido no fluxo existente... O dispatcher não executa esta operação'
  - docs/AUTOMACAO_LOCAL.md:61-62 (HEAD, texto igual ao citado): actions-kpi.unit.mjs listado com chamador 'Sem chamador literal; manter manual e revisar parâmetros/ambiente antes de executar'

### M94. Registro: scripts/ci/branch-podaveis.mjs (+ unit)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:63-64` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - scripts/ci/branch-podaveis.unit.mjs continua sem runner (nenhum workflow nem testSuites do automation.config.json o executa) — teste órfão, como o próprio doc já declarava
- **Evidência no HEAD:**
  - .github/workflows/branch-hygiene-audit.yml:163 chama 'node scripts/ci/branch-podaveis.mjs' — chamador do script principal confirmado
  - scripts/automation.config.json:135-138 e :143-144 (HEAD): entrada do unit com 'reason' citando 'O dispatcher não executa esta operação'
  - docs/AUTOMACAO_LOCAL.md:63-64 (HEAD, texto igual): branch-podaveis.unit.mjs listado como 'Sem chamador literal; manter manual e revisar parâmetros/ambiente antes de executar'

### M95. Registro: scripts/ci/install-postgresql-client.sh (+ unit)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:66-67` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - install-postgresql-client.unit.mjs continua sem runner automático (órfão)
  - Doc (docs/AUTOMACAO_LOCAL.md:66) e automation.config.json:160 ainda registram invocação 'sh', enquanto o workflow usa 'bash' (db-manifesto.yml:48) e o unit (:23, confirmado) exige bash — divergência persiste
- **Evidência no HEAD:**
  - scripts/ci/install-postgresql-client.sh existe; .github/workflows/db-manifesto.yml:48 'run: bash scripts/ci/install-postgresql-client.sh'
  - scripts/ci/install-postgresql-client.unit.mjs:6-26 lê o .sh e confere o passo do workflow (db-manifesto.yml)
  - Nenhum workflow roda o unit: grep em .github/workflows/ por 'install-postgresql-client.unit' não retorna nada

### M96. Registro: scripts/ci/issue-rotativa.mjs (+ unit)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:68-69` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Módulo continua sem chamador de produção (nenhum workflow importa); código morto
  - issue-rotativa.unit.mjs continua sem runner automático
- **Evidência no HEAD:**
  - scripts/ci/issue-rotativa.mjs existe; docs/AUTOMACAO_LOCAL.md:68 documenta uso
  - Único importador no repo continua sendo scripts/ci/issue-rotativa.unit.mjs (grep -rln 'issue-rotativa\|abrirOuRotacionar' só retorna os dois próprios arquivos)
  - Nenhum workflow em .github/workflows/ cita issue-rotativa.unit

### M97. Registro: scripts/ci/sla-code-scanning.mjs (+ unit)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:70-71` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - sla-code-scanning.unit.mjs continua sem runner automático; só existe execução manual
- **Evidência no HEAD:**
  - scripts/ci/sla-code-scanning.mjs existe; .github/workflows/branch-hygiene-audit.yml:180 'node scripts/ci/sla-code-scanning.mjs < "$ARQUIVO"'
  - Nenhum workflow roda scripts/ci/sla-code-scanning.unit.mjs (grep em .github/workflows vazio)
  - scripts/automation.config.json:191-200 marca ambos como legado manual ('O dispatcher não executa esta operação'); ausentes de testSuites (:5-9)

### M98. Registro: scripts/ci/workflow-test-support.mjs

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:72` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - O helper continua atendendo só testes que nunca rodam automaticamente — na prática inerte
- **Evidência no HEAD:**
  - scripts/ci/workflow-test-support.mjs existe; importado por scripts/ci/actions-kpi.unit.mjs, scripts/ci/sla-code-scanning.unit.mjs e scripts/ci/branch-podaveis.unit.mjs (grep confirma)
  - Nenhum desses três importadores roda em workflow: grep em .github/workflows/ por 'actions-kpi.unit\|sla-code-scanning.unit\|branch-podaveis.unit' vazio
  - Ausentes de testSuites em scripts/automation.config.json:5-9

### M99. Relatório HTML + traces Playwright como artifacts no GitHub Actions

- **Fonte:** `docs/ARCHITECTURE.md:247` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua NÃO VERIFICADO se o artifact é gerado em run real, pois o job depende de npm ci, que o próprio AGENTS.md do repo declara quebrado
- **Evidência no HEAD:**
  - playwright.config.ts:23 reporter [['html'],['list']]; :30 trace: 'retain-on-failure'
  - .github/workflows/ci.yml:82-86 upload-artifact 'playwright-report-${{ matrix.target }}' path playwright-report/ if: always()
  - .github/workflows/ci.yml:90-95 upload-artifact de test-results/ (traces) if: failure()

### M100. Relatório dep-audit: 1459 pacotes, prod+dev, high; moderate=6 high=2 critical=0; 0 bloqueantes; 8 na allowlist

- **Fonte:** `.qa-report/dep-audit.md:3-6` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Relatório .qa-report/dep-audit.md não foi regenerado após o bump de lockfile de 25/11; números continuam de 12/11
  - brace-expansion 1.1.22/2.1.8 (prod) continuam sem entrada na allowlist; não foi possível rodar scripts/dep-audit.mjs (sem rede, e a tarefa veda rodar scripts que gravem no repo) para confirmar se viraria bloqueante hoje
- **Evidência no HEAD:**
  - .qa-report/dep-audit.md:1-6 ainda do commit 52b02f6 (2026-11-12 17:03:49, `git log -1 -- .qa-report/dep-audit.md`), números 1459/high=2/8 aceitos intactos
  - package-lock.json alterado depois disso em 16c31ba (2026-11-25 09:39:11, `git log -1 -- package-lock.json`) sem regenerar o relatório
  - package.json:220 'vite': '^6.4.6' e package-lock.json:103 'react-router-dom': '^7.18.5' — ambos fora das faixas vulneráveis '<=6.4.2' e '>=6.30.2 <=6.30.4' citadas no relatório velho, confirmando que essas linhas sumiriam numa execução nova

### M101. Scans de segurança automáticos no CI

- **Fonte:** `docs/SECURITY.md:52` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem SAST (CodeQL/semgrep) nem secret scanning (gitleaks) em workflow
  - rls-audit continua estático (lê só migrations); npm audit continua não-bloqueante
- **Evidência no HEAD:**
  - qa.yml:79 'node scripts/rls-audit.mjs' e qa.yml:131 'node scripts/dep-audit.mjs --level=high', ambos barram (qa.yml:199,202)
  - qa.yml:124-126 'npm audit --omit=dev --audit-level=high \| tee .qa-report/security.md \|\| true' — não barra
  - Nenhum workflow cita codeql ou gitleaks (grep -lri 'codeql\|gitleaks' .github/workflows/*.yml vazio); não existe security.yml

### M102. Script npm audit:zod + job audit-zod no qa.yml

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:36,50` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua step informativo dentro do job qa, não job audit-zod dedicado
  - Não bloqueia PR (exit 0 sempre + ausente do gate final)
  - Não está incluído em qa:all (package.json:33)
- **Evidência no HEAD:**
  - package.json:36 — "audit:zod": "node scripts/audit-zod.mjs" (inalterado)
  - scripts/audit-zod.mjs:7 — comentário 'Exit 0 sempre (informativo — não bloqueia CI até P0 #2 concluir)', idêntico ao estado antigo
  - .github/workflows/qa.yml:82-85 — step 'Zod coverage (Edge Functions)' id zod, continue-on-error: true, ainda step do job qa (não job dedicado)

### M103. Script npm coverage:check

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:36` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua alias duplicado de test:coverage, sem lógica própria
  - Não chamado por nenhum workflow nem por qa:all
- **Evidência no HEAD:**
  - package.json:34 — "coverage:check": "vitest run --coverage" idêntico a test:coverage (package.json:14)
  - ls scripts/ \| grep coverage — nenhum script dedicado em scripts/
  - grep -rln 'coverage:check' .github/ scripts/ — nenhum resultado: não usado por workflow

### M104. Script npm qa:all

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:36` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda faltam i18n:check, i18n:hardcoded, audit:zod, migrations-todo-check e check-agents-integrity na cadeia qa:all
  - Continua sem uso em nenhum workflow — só utilitário local
- **Evidência no HEAD:**
  - package.json:33 — qa:all = lint && typecheck && test:coverage && build && size && qa:rls && audit:deps (inalterado)
  - package.json:35,36,44 — i18n:check, audit:zod, i18n:hardcoded existem como scripts próprios mas não entram em qa:all
  - grep -rln 'qa:all' .github/ — nenhum resultado: nenhum workflow usa qa:all

### M105. Script qa:all

- **Fonte:** `README.md:67 \| README_PT.md:67` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - qa:all continua sem audit:zod, i18n:check e i18n:hardcoded em relação ao qa.yml real
- **Evidência no HEAD:**
  - package.json:33 'qa:all': lint && typecheck && test:coverage && build && size && qa:rls && audit:deps
  - qa.yml roda também 'node scripts/audit-zod.mjs' (:84), 'node scripts/i18n-check.mjs' (:89) e 'node scripts/i18n-hardcoded-check.mjs' (:94) — nenhum desses está em qa:all
  - README.md:67 e README_PT.md:67 continuam descrevendo qa:all como o gate local completo

### M106. Script scripts/dep-audit.mjs + job deps bloqueante no qa.yml

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:43` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua step do job qa, não um job 'deps' dedicado (questão nominal, já que o gate bloqueia por ele)
  - Falso-verde sem rede ou sem package-lock.json continua idêntico
  - semver continua só transitivo, não dependência direta declarada
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:129-132 — step 'Auditoria de dependências' id deps continua dentro do job qa (não job dedicado), MAS agora checado no gate final em qa.yml:202 ([ steps.deps.outcome = success ] \|\| fail "dep-audit")
  - scripts/dep-audit.mjs:62-65 — sem rede ainda sai process.exit(0) ('sem rede: não bloqueia o build'), falso-verde inalterado
  - scripts/dep-audit.mjs:29-31 — sem package-lock.json ainda sai 0, inalterado

### M107. Segurança (npm audit) pulada

- **Fonte:** `.qa-report/summary.md:11` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - npm audit continua fora do gate; só dep-audit.mjs barra
- **Evidência no HEAD:**
  - qa.yml:125-127 — step id `security` roda `npm audit --omit=dev --audit-level=high \| tee .qa-report/security.md \|\| true` com `continue-on-error: true`, nunca falha
  - qa.yml:195-203 — bloco `Falhar se qualquer verificação crítica quebrou` não cita `steps.security.outcome`; só `steps.deps.outcome` (dep-audit, id `deps` em qa.yml:130-131) está no gate (linha 202)
  - .qa-report/summary.md:11 continua mostrando o status cosmético (não lido de novo neste turno, mas o step que o gera é o mesmo)

### M108. Sem vercel.json/netlify.toml; deploy:preview netlify residual

- **Fonte:** `docs/agentes/deploy.md:24-25` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Doc deploy.md:24 continua divergindo da realidade (vercel.json existe desde f06b8d0); deploy:preview netlify ainda não removido
- **Evidência no HEAD:**
  - vercel.json existe na raiz (framework vite, buildCommand npm run build, installCommand npm ci, rewrites SPA) — mesmo conteúdo do commit f06b8d0
  - netlify.toml continua ausente (ls: No such file or directory)
  - package.json:42 — "deploy:preview": "netlify deploy" (resíduo intacto)

### M109. Separação de privilégio nos jobs

- **Fonte:** `docs/estado/scripts-autonomos.md:64-66` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - inventario-estado.yml e cd.yml continuam violando a separação (job que escreve também vê credencial); só db-manifesto.yml e contexto.yml seguem o padrão correto
- **Evidência no HEAD:**
  - inventario-estado.yml:27-30 job com contents:write, pull-requests:write, actions:write e linha 45 lê secrets.SUPABASE_ACCESS_TOKEN/SUPABASE_MANAGEMENT_TOKEN no mesmo job
  - cd.yml:86-95 job deploy_production tem permissions contents:write (linha 87) e lê secrets.VERCEL_TOKEN (linha 95)
  - db-manifesto.yml: job com contents:read (35-36) lê secrets.DESTINO_URL (53) e usa upload-artifact (133); job separado (146-148) tem contents:write/pull-requests:write e só faz download-artifact (154) — padrão correto aqui

### M110. Simulação massiva via simulation-test (100/200/300 chamadas)

- **Fonte:** `.qa-report/execucao-final.md:16-20; execucao-final-v2.md:16-18; execucao-final-v3.md:8; execucao-final-v4.md:8` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem validação de entrada, sem controle de papel/Authorization, sem chamador real no repo — código morto exposto
- **Evidência no HEAD:**
  - supabase/functions/simulation-test/index.ts: 188 linhas, idêntico ao auditado — linha 10/12 usa SERVICE_ROLE_KEY, linha 99 setTimeout jitter 90+random(60)ms sequencial, linha 156-158 parseInt(count) sem validar NaN/negativo (teto 2000 na linha 157-159), linha 164 insert em alertas_historico com service_role
  - Sem Zod nem withLogging (grep sem ocorrência); try/catch presente (linhas 57,78,154,182); CORS presente (linhas 3-6)
  - grep 'simulation-test' em src/,.github/,scripts/,supabase/migrations/: só comentário em scripts/edge/provar-cors.sh:6, sem chamador real

### M111. Size-limit com 7/7 budgets abaixo do limite

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:13` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Se os 7 budgets estão de fato abaixo do limite hoje continua NÃO VERIFICADO (sem node_modules/dist local para rodar)
  - No qa.yml o size-limit continua não bloqueante (continue-on-error: true, fora do gate)
- **Evidência no HEAD:**
  - .size-limit.json — 7 budgets confirmados: index 240KB, vendor-recharts 170KB, vendor-motion 50KB, lazy exceljs 270KB, lazy jspdf 140KB, lazy html2canvas 55KB, CSS total 80KB
  - package.json script "size": "size-limit"
  - .github/workflows/qa.yml:72-75 — roda npx size-limit com continue-on-error: true (fora do gate que barra)

### M112. Smoke tests no pipeline de CD

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:12` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Smoke continua sendo curl simples, não Playwright/e2e real
  - Staging continua com continue-on-error: true (cd.yml:75), não bloqueia deploy
  - Produção real (Vercel BLOCKED/live:false) continua NÃO VERIFICADO; não confirmei execução real do smoke de produção nesta sessão
- **Evidência no HEAD:**
  - .github/workflows/cd.yml:74-79 'Smoke test staging' continua só um curl HTTP e continua com continue-on-error: true (linha 75)
  - .github/workflows/cd.yml:113-117 'Smoke test production' continua sendo o único smoke que bloqueia (falha se != 200), ainda sem usar tests/e2e (Playwright)
  - gh api .../actions/workflows/cd.yml/runs: os 5 runs mais recentes (push em main, até 2026-11-29T05:13:59Z, sha 063b2344) = success, e o check 'Quality Gate' do sha 08bfbb4 (origem do HEAD) = success — o job build com 'npm ci' (cd.yml:32) está rodando e passando na prática, ao contrário do temor de que 'o smoke pode nunca chegar a rodar'

### M113. Suíte Vitest 45/45 verdes

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:43` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - O número '45' do doc antigo não reconcilia com os 84 arquivos de teste atuais; contagem de casos individuais não foi feita
  - A versão 'Vitest 3' citada em algum doc diverge do package.json real (^5.1.0)
- **Evidência no HEAD:**
  - find src -name '_.test.ts' -o -name '_.test.tsx': 84 arquivos hoje (eram 20 na auditoria anterior); '45' não reconcilia com nenhum dos dois momentos
  - package.json:221 continua "vitest": "^5.1.0" (não 'Vitest 3' como o doc declara)
  - gh api: check 'Quality Gate' do sha 08bfbb4 (PR #368, origem do HEAD 37217c6) = success, incluindo o step 'Unit tests' (qa.yml:50-54, cobrado em qa.yml:197) — dá evidência real de execução verde, já que este ambiente de auditoria não tem node_modules para rodar localmente

### M114. Teste Forms index

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:105` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Falta teste do barrel src/components/forms/index.ts
  - Faltam testes dedicados de WeekPicker e YearPicker
- **Evidência no HEAD:**
  - src/components/forms/**tests**/ agora tem RichTextEditor.test.tsx E field-labels.dom.test.tsx (novo, commit be7378b #246)
  - field-labels.dom.test.tsx importa TextareaCounter (../TextareaCounter) e testa rótulo acessível/ids únicos — cobre parte do comportamento de TextareaCounter, mas não é teste do barrel index.ts nem cobre WeekPicker/YearPicker
  - find por *index*test* em src/components/forms: nada; nenhum teste importa 'components/forms' (o barrel)

### M115. Testes Deno sem runner (sem deno test em workflow nem package.json)

- **Fonte:** `docs/estado/EVIDENCIAS.md:325-327` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Contract tests por função (25 encontrados) continuam sem runner no CI
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:104-113 agora tem `uses: denoland/setup-deno@v2` + `run: deno test --allow-all --node-modules-dir=none supabase/functions/_shared/`, id: deno, barrado no gate final (qa.yml:201)
  - git log -S setup-deno .github/workflows/qa.yml → ad723f5 (#333), dentro da janela 1412962..HEAD (confirmado: git log 1412962..HEAD inclui ad723f5)
  - O comando continua restrito a supabase/functions/_shared/ — testes fora dali (contract.test.ts/contract_test.ts de cada função, idx 990/991) continuam sem runner

### M116. Testes de contrato db-alert-monitor/contract_test.ts (3 suítes, 403 cenários)

- **Fonte:** `docs/OBSERVABILIDADE.md:187-188` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - O teste existe mas nenhum workflow o executa (o novo job deno test criado em #333 cobre apenas supabase/functions/_shared/, não db-alert-monitor/)
  - Validação ponta-a-ponta no banco citada em OBSERVABILIDADE.md:188 continua NÃO VERIFICADA
- **Evidência no HEAD:**
  - supabase/functions/db-alert-monitor/contract_test.ts:5,11,28 — os 3 Deno.test continuam lá, idênticos ao achado antigo (fuzz de 400 cenários em :11-25, tipos hostis em :28)
  - .github/workflows/qa.yml:112 agora roda `deno test --allow-all --node-modules-dir=none supabase/functions/_shared/` — mas o alvo é só o diretório _shared/; db-alert-monitor/ não está nele, então este contract_test.ts continua fora do gate
  - grep -n 'deno test' .github/workflows/*.yml confirma que o único comando aponta para supabase/functions/_shared/, não para supabase/functions/**

### M117. Testes de contrato para todas as 100+ Edge Functions

- **Fonte:** `.lovable/analysis_report.md:44` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - ~225 de 249 funções ainda sem teste de contrato (proporção igual à auditoria antiga, 24/248→24/249)
  - Os testes existentes continuam sem rodar no CI: o runner Deno criado (#333) tem escopo só em _shared/
- **Evidência no HEAD:**
  - find supabase/functions -iname '*contract*test*' → 24 arquivos (carrier-track tem 2: contract.test.ts e contract_test.ts) contra 249 diretórios de função hoje (ls supabase/functions \| grep -v _shared \| wc -l = 249)
  - .github/workflows/qa.yml:112 o novo passo deno test só roda supabase/functions/_shared/ — nenhum dos 24 contract test fica dentro de _shared/, então continuam fora do CI

### M118. Testes dos geradores sem banco/rede

- **Fonte:** `docs/estado/scripts-autonomos.md:90-94` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - test_snapshot.py continua sem nenhum workflow que o execute (só execução manual)
  - Os jobs de contexto.yml continuam fora da lista de checks que barram a PR em qa.yml
- **Evidência no HEAD:**
  - scripts/supabase_snapshot/{snapshot.py,test_snapshot.py,requirements.txt,README.md}, scripts/lib/seguranca-processo.test.mjs e scripts/regras_negocio/test_generate.py continuam todos presentes
  - .github/workflows/contexto.yml:102 `node --test scripts/ai-context/gerar.unit.mjs scripts/lib/seguranca-processo.test.mjs` e :128 `python3 scripts/regras_negocio/test_generate.py` continuam lá, mas :87-88/:114-115/:143-144 mostram que esses jobs dependem de `needs.gate` (só correm quando os paths/eixos mudam) e nenhum deles aparece no qa.yml (o gate que bloqueia PR)
  - contexto.yml:181 roda scripts/supabase_snapshot/snapshot.py (não o test_snapshot.py) dentro do job 'banco'

### M119. Testes unitários (PI1.2) / 21/21 passando em 8 arquivos

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:115; .qa-report/execucao-final-v2.md:10; .qa-report/execucao-final-v3.md:16` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Relatórios .qa-report/execucao-final-v2.md e -v3.md continuam vencidos frente ao código (8 vs 84 arquivos)
  - Cobertura (vitest.config.ts:20) continua restrita a src/services/**, src/features/**/services/** e src/lib/** — components/pages/hooks fora, igual à auditoria antiga
  - Execução real dos testes não reproduzida nesta verificação
- **Evidência no HEAD:**
  - find src -name '_.test._' \| wc -l → 84 arquivos hoje (81 dentro de **tests**), contra 20(18) da auditoria antiga — o código de testes cresceu, mas o relatório não foi atualizado
  - .qa-report/execucao-final-v2.md:10 continua afirmando '✅ 10/10 \| 21/21 passando (8 arquivos, 24.95s)' — o mesmo número desatualizado da auditoria antiga, agora ainda mais longe da realidade (84 arquivos)
  - docs/SOC2_GAP_ANALYSIS.md:115 (PI1.2) continua ✅ citando apenas 'testes unitários' sem número nem execução

### M120. Testes unitários Vitest bloqueando merges no CI

- **Fonte:** `docs/ARCHITECTURE.md:239` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - main continua sem branch protection/ruleset — nenhum check é 'required' no GitHub
  - npm ci continua quebrado segundo o próprio AGENTS.md — o job pode falhar antes de chegar aos testes
  - cd.yml ainda roda os testes só depois do push na main (pós-merge)
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:114-122 'E2E smoke (Playwright)' (id: e2e) NÃO tem mais continue-on-error (ao contrário da auditoria antiga) e :201 '[ "${{ steps.e2e.outcome }}" = "success" ] \|\| fail "e2e smoke"' agora está no gate final — lacuna antiga resolvida
  - qa.yml:50-53 'Unit tests' (id test) roda 'npm run test:coverage' com continue-on-error:true; qa.yml:196 '[ "${{ steps.test.outcome }}" = "success" ] \|\| fail "unit tests"' segue no gate (qa.yml:189-202)
  - AGENTS.md:60 ainda afirma 'main sem branch protection e sem ruleset' — o check falho não é 'required', então não bloqueia merge de fato

### M121. Vitest 3 + React Testing Library (README)

- **Fonte:** `README.md:34 \| README_PT.md:34` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Versões no README continuam erradas (Vitest 3 vs real 5.1.x; Vite 5 vs real 6.4.6) em ambos os idiomas
  - Testes realmente rodarem (Vitest 5 + Vite 6): NÃO VERIFICADO (proibido rodar npm install/testes nesta tarefa)
- **Evidência no HEAD:**
  - README.md:34 e README_PT.md:34 ainda dizem 'Vitest 3 + React Testing Library' / 'Testes — Vitest 3 + Testing Library'
  - package.json:221 'vitest': '^5.1.0'; package-lock.json confirma vitest 5.1.1 (não Vitest 3)
  - README.md:31/README_PT.md:31 ainda dizem 'Vite 5', mas package.json:220 e package-lock.json resolvem 'vite': '^6.4.6' (6.4.6)

### M122. Workflow CD (cd.yml) com badge

- **Fonte:** `README.md:5 \| README_PT.md:5` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Badge continua no repo errado (estoki em vez de Estoki_V2) — renderização real é NÃO VERIFICADO sem acesso ao GitHub
  - Nome do workflow nos docs (github-ci.md) ainda não bate com cd.yml:1
- **Evidência no HEAD:**
  - README.md:5 e README_PT.md:5 — badge ainda aponta para 'github.com/adm01-debug/estoki/actions/workflows/cd.yml' (repo errado; o remote real é adm01-debug/Estoki_V2)
  - .github/workflows/cd.yml:1 'name: CD - Deploy Vercel'
  - docs/agentes/github-ci.md:44 ainda chama o mesmo arquivo de 'CD — Staging & Production' e atribui a publicação à Lovable — divergência de nome/conteúdo inalterada

### M123. Workflow CI (ci.yml) com badge

- **Fonte:** `README.md:3 \| README_PT.md:3` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Badge aponta para repo errado — renderização real NÃO VERIFICADO
  - Se o badge mostraria vermelho (dado o npm ci quebrado): NÃO VERIFICADO, exige consultar runs no GitHub
- **Evidência no HEAD:**
  - README.md:3 e README_PT.md:3 — badge ainda aponta para 'github.com/adm01-debug/estoki/actions/workflows/ci.yml' (repo errado)
  - .github/workflows/ci.yml:1 'name: CI Pipeline' existe, :24-25 e :65-66 continuam rodando 'npm ci' nos dois jobs
  - AGENTS.md ainda registra 'npm ci' quebrado — runs reais não consultados (fora do escopo desta verificação estática)

### M124. Workflow QA Quality Gate (qa.yml) com badge

- **Fonte:** `README.md:4 \| README_PT.md:4` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Badge continua no repo errado — renderização real NÃO VERIFICADO
  - Nome do workflow (QA Checklist (PR)) continua diferente do rótulo do badge (QA Quality Gate)
  - AGENTS.md (texto do repo) ficou desatualizado quanto ao número/lista de checks do gate (cita 7, hoje são 10) — divergência nova a reportar ao dono, não corrigida nesta tarefa (edição de arquivo fora do escopo)
- **Evidência no HEAD:**
  - README.md:4 e README_PT.md:4 — badge 'QA Quality Gate' ainda aponta para 'github.com/adm01-debug/estoki/actions/workflows/qa.yml' (repo errado)
  - .github/workflows/qa.yml:1 'name: QA Checklist (PR)' — nome do workflow continua diferente do texto do badge
  - qa.yml:189-202 é o bloco do gate final ('Falhar se qualquer verificação crítica quebrou'); o gate agora cobre 10 checks (agents_md, lint, typecheck, test, build, rls, i18n_hard, deno, deps, e2e), mais itens que os '7' que o AGENTS.md (Qualidade e guardas) ainda descreve

### M125. Workflow ci.yml (lint, format, typecheck, test, build, Playwright preview/build)

- **Fonte:** `docs/estado/EVIDENCIAS.md:352` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Matriz do Playwright continua só com 'build'; alvo 'preview' citado em docs/estado/EVIDENCIAS.md:352 não existe no workflow
  - Falha de 'npm ci' nos runs reais não foi consultada nesta verificação (estática)
- **Evidência no HEAD:**
  - .github/workflows/ci.yml:3-7 dispara em push/pull_request para main/master/develop
  - ci.yml:27-40 passos format:check, lint, typecheck, test (Vitest) e build, todos sem continue-on-error
  - ci.yml:48-56 job 'Playwright E2E' com needs:validate, fail-fast:false e matrix 'target: [build]' — segue só com 'build', sem 'preview'

### M126. Workflow de CD .github/workflows/cd.yml

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:12` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - npm ci continua no job build (cd.yml:32); status real de npm ci quebrado no AGENTS.md não foi executado para confirmar, por proibição da tarefa
  - Artifact de build nunca é baixado pelos jobs de deploy (0 ocorrências de download-artifact); vercel deploy refaz o build a partir do checkout — gap original intacto
  - Smoke de staging continua apenas WARN, não bloqueia (cd.yml:75)
- **Evidência no HEAD:**
  - .github/workflows/cd.yml:32 ainda roda `npm ci` (AGENTS.md ainda afirma, na raiz atual deste repo, que npm ci está quebrado — não executei para confirmar, por proibição da tarefa)
  - .github/workflows/cd.yml:38 upload-artifact@v7 — nenhum `download-artifact` no arquivo (grep confirmado); deploy_staging/production fazem novo `actions/checkout@v7.0.1` (linhas 53,92) e `npx vercel deploy` a partir do checkout, não do artifact buildado
  - .github/workflows/cd.yml:74-79 smoke de staging: `continue-on-error: true`, só imprime WARN, não falha o job (igual ao achado antigo)

### M127. Zod em 212/212 Edge Functions com body (faltando 0)

- **Fonte:** `.qa-report/zod-coverage.md:5-6 \| README.md:33 \| README_PT.md:33` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - README.md:33/README_PT.md:33 continuam com '212/212' hardcoded, mais errado ainda frente ao real (103/182 validam com schema próprio)
  - As 6+ functions (dentro dos 78 'genéricos') continuam sem validar de fato o corpo recebido — defeito de fundo não corrigido no código das próprias functions, só a detecção do auditor foi corrigida
- **Evidência no HEAD:**
  - scripts/audit-zod.mjs agora tem a exclusão explícita 'E-008' (comentário nas linhas ~38-39): 'GenericPayloadSchema (z.record(z.unknown())) aceita qualquer objeto; contá-lo como cobertura fechava o relatório em 100%' — exige '.safeParse(' junto do uso de GenericPayloadSchema para contar como 'com Zod'
  - Reexecução da lógica atual: withZod=103, genericos (schema vazio)=78, missing=1, de um total withBody=182 — valores idênticos aos commitados em .qa-report/zod-coverage.md:3-6 (agora relatório distingue 'Com Zod: 103' / 'Schema genérico: 78' / 'Faltando Zod: 1', não mais 212/212/0)
  - As 6 functions citadas na auditoria antiga continuam SEM validar: supabase/functions/edi-process/index.ts:5 importa 'GenericPayloadSchema, validateInput' e :26 'await req.json()' sem chamar validateInput/safeParse; mesmo padrão confirmado em invoice-generate/index.ts:5,33; payment-create/index.ts:5,27; receiving-confirm/index.ts:5,33; receiving-create/index.ts:5,42; receiving-putaway/index.ts:5,30

### M128. cd.yml (build → deploy_staging → deploy_production), morto pelo npm ci

- **Fonte:** `docs/agentes/github-ci.md:44 \| README.md:36 \| docs/agentes/deploy.md:29-34` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Artefato dist-<sha> continua sem download-artifact em nenhum job de deploy
  - Smoke de staging continua testando o mesmo domínio do smoke de produção, não um preview real
  - Docs seguem citando Lovable e linhas antigas de cd.yml que não existem mais
- **Evidência no HEAD:**
  - cd.yml:1 'name: CD - Deploy Vercel' (diferente do nome 'CD — Staging & Production' citado em docs/agentes/github-ci.md:44)
  - cd.yml:38-40 upload-artifact dist-${{github.sha}}; deploy_staging (44) e deploy_production (81) não têm nenhum passo actions/download-artifact — artefato construído continua sem consumidor
  - cd.yml:74-75 'Smoke test staging' aponta para https://estoki-v2.vercel.app/ (mesmo domínio citado para produção em cd.yml:113), não para a preview URL do deploy; continue-on-error: true (75)

### M129. ci.yml (CI Pipeline) jobs validate e e2e-tests

- **Fonte:** `docs/agentes/github-ci.md:42` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Matriz e2e continua só com 'build', não 'preview/build' como os docs afirmam
  - 'npm ci' quebrado continua NÃO VERIFICADO (nenhum run de Actions lido)
- **Evidência no HEAD:**
  - ci.yml: matrix 'target: [build]' — só existe a opção 'build', não 'preview/build' como cita docs/agentes/github-ci.md:42
  - ci.yml: 'Install dependencies: npm ci' em validate e em e2e-tests, igual ao achado antigo; não executado nesta tarefa (NÃO VERIFICADO)
  - package.json:12 'test': 'vitest' (sem 'run'); ci.yml roda 'npm run test' sem flag --run (diferente de cd.yml, que usa 'npm run test -- --run') — mesma lacuna de depender da detecção automática de CI para não entrar em modo watch

### M130. code--dependency_scan 0 high/critical (v3)

- **Fonte:** `.qa-report/execucao-final-v3.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - execucao-final-v3.md:18 continua contradizendo dep-audit.md; nenhum dos dois relatórios foi regenerado após a migração do Tailwind/Vite (25/11)
  - code--dependency_scan é ferramenta externa; o estado atual real no registry continua NÃO VERIFICÁVEL estaticamente
- **Evidência no HEAD:**
  - .qa-report/dep-audit.md:5 continua 'Achados: ... moderate=6 · high=2 · critical=0'; :6 'aceitos em allowlist: 8' — não mudou desde o último commit que tocou o arquivo (52b02f6, 12/11/2026, anterior à migração do Tailwind/Vite de 25/11)
  - .qa-report/execucao-final-v3.md:18 '`code--dependency_scan` ✅ 0 high/critical' continua lá, contradizendo o próprio dep-audit.md (2 high aceitos)
  - Existe .qa-report/execucao-final-v4.md (mais recente que v3), mas sem nenhuma linha sobre 'dependency_scan'/'0 high' (grep vazio) — não corrige nem repete a contradição, apenas não fala do assunto

### M131. deploy_production por workflow_dispatch com gh release create

- **Fonte:** `docs/agentes/deploy.md:35-41` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - doc de deploy continua desatualizado quanto à versão Node dos workflows
  - release ainda pode 'passar' mesmo com falha no `gh release create`
  - execução real do pipeline (build passar com npm ci, que AGENTS.md declara quebrado) não é verificável estaticamente
- **Evidência no HEAD:**
  - .github/workflows/cd.yml:74 'needs: build' no job deploy_production (sem deploy_staging), confirma que o bloqueio descrito antigamente em deploy.md não existe
  - cd.yml:31 'node-version: "22"' (não 20) — e todos os 14 workflows do repo hoje usam Node 22, não só este
  - cd.yml:118-123 'TAG=release-...'; 'gh release create "$TAG" --generate-notes --target "$GITHUB_SHA" \|\| true' — falha da release ainda é engolida

### M132. main sem branch protection e sem rulesets

- **Fonte:** `docs/agentes/github-ci.md:27-28` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - AGENTS.md:60 e docs/agentes/github-ci.md:27-28 continuam afirmando 'nenhuma' proteção, quando há proteção parcial (revisão com 0 aprovações, histórico linear, sem force-push/deleção)
  - Sem required_status_checks: CI vermelho não bloqueia merge de fato, então a conclusão prática da doc ('nada no GitHub te protege') continua correta na prática mesmo com a descrição técnica errada
- **Evidência no HEAD:**
  - AGENTS.md:60 ('main sem branch protection e sem ruleset') — ainda desatualizado
  - docs/agentes/github-ci.md:27 ('Branch protection em main: nenhuma... GET /branches/main/protection → 404') — ainda desatualizado
  - github_get_branch_protection(adm01-debug/Estoki_V2, main) nesta sessão → 200: required_pull_request_reviews.required_approving_review_count=0, required_linear_history.enabled=true, allow_force_pushes=false, allow_deletions=false, enforce_admins=false, sem required_status_checks

### M133. npm audit no CI

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:66` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Mesma lacuna de sempre: npm audit nunca barra; dep-audit é o gate real mas sai 0 sem rede, então verde não prova ausência de advisory
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:126-127 'Security (npm audit)' roda com '\|\| true' e continue-on-error: true — ainda não barra
  - qa.yml:131-132 'Auditoria de dependências' (dep-audit.mjs) também tem continue-on-error: true no passo, mas o gate final em qa.yml:202 ('[ "${{ steps.deps.outcome }}" = "success" ]') checa outcome (não conclusion), então dep-audit continua sendo o gate real
  - scripts/dep-audit.mjs:64 'process.exit(0) // sem rede: não bloqueia o build' — sem rede, dep-audit sai verde

### M134. scripts/ flat com 38 arquivos

- **Fonte:** `docs/agentes/mapa-repo.md:35` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - scripts/ não é flat e ganhou mais subpastas não documentadas (11 vs 8 citadas antes)
  - automation.mjs/automation.unit.mjs/graphify-local.mjs/graphify-local.unit.mjs/automation.config.json continuam fora do doc
- **Evidência no HEAD:**
  - docs/agentes/mapa-repo.md:35 ainda afirma 'flat, 38 arquivos'
  - find scripts -maxdepth 1 -type d (excluindo raiz) agora retorna 11 subpastas: ai-context, ci, db-audit, diag, edge, edge-functions, inventario, lib, maintenance, regras_negocio, supabase_snapshot — mais que as 8 citadas na auditoria antiga
  - find scripts -maxdepth 1 -type f = 43 arquivos no nível raiz (igual à auditoria antiga); find scripts -type f (total, incluindo subpastas) = 120

### M135. tsc --noEmit / tsgo --noEmit 0 erros (P0 #5 resolvido)

- **Fonte:** `.qa-report/simulacao-preventiva.md:9,21; .qa-report/execucao-final*.md` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - tsgo/@typescript/native-preview citado nos .qa-report continua não existindo no projeto
  - Execução real do typecheck não foi reproduzida nesta verificação
- **Evidência no HEAD:**
  - package.json:24 hoje: "typecheck": "tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json" — não é mais `tsc --noEmit` solto na raiz; agora aponta explicitamente para tsconfig.app.json e tsconfig.node.json, corrigindo o falso positivo estrutural descrito na auditoria antiga
  - git log -S tsconfig.app.json --oneline -- package.json → ffabe15 'fix(ci): typecheck compila de verdade e corrige 21 erros herdados (#183)', dentro da janela 1412962..HEAD
  - grep -rn 'tsgo\|native-preview' package.json .github/workflows/*.yml → nenhuma ocorrência: tsgo continua fora do projeto, igual à auditoria antiga

### M136. 36 erros TS no app; lint 0 erros 1.083 avisos

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:43` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Confirmar a contagem exige rodar typecheck/lint com dependências instaladas; npm install está proibido nesta tarefa e node_modules está ausente, então a contagem real no HEAD atual não pôde ser verificada
- **Evidência no HEAD:**
  - docs/AUTOMACAO_LOCAL.md:43 ainda registra, no mesmo parágrafo, '36 erros reais de TypeScript' e 'lint ficou em 0 erros e 1.083 avisos herdados', idêntico à auditoria antiga
  - ls node_modules neste checkout: 'No such file or directory' — ambiente sem dependências instaladas

### M137. App com 36 erros reais de TypeScript

- **Fonte:** `README.md:123 \| README_PT.md:123` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Contagem de 36 erros não confirmada nem refutada nesta sessão (exige rodar npm ci + tsc, fora do permitido)
  - Comportamento real de 'npm ci' (quebrado vs. funcional) não reproduzido; ESTADO_ATUAL.md:142-143 e AGENTS.md ainda descrevem um npm ci quebrado cuja causa raiz pode estar desatualizada, mas isso não foi re-checado aqui
- **Evidência no HEAD:**
  - README.md:123 e README_PT.md:123 continuam afirmando os mesmos 36 erros reais de TypeScript, texto idêntico ao achado antigo
  - package.json:24 MUDOU: hoje é "typecheck": "tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json" — não é mais `tsc --noEmit` solto; a lacuna antiga ('package.json:24 desmente docs/AUTOMACAO_LOCAL.md:41') está resolvida: docs/AUTOMACAO_LOCAL.md:41 ('typecheck e type-check passam a verificar tsconfig.app.json e tsconfig.node.json explicitamente') agora é consistente com o script
  - tsconfig.json:14-15 ainda tem "files": [] e "references" (tsc na raiz continua sem checar o app sozinho, mas o script typecheck já não usa a raiz sem -p)

### M138. Baseline: 2 workflows CI, 0 CD

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:72` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Métrica histórica continua irreconstituível a partir do HEAD; o número real de workflows só cresceu (10→19) desde a auditoria anterior
- **Evidência no HEAD:**
  - docs/PLANO_MELHORIAS_2026.md:72 continua afirmando o baseline histórico (2 CI, 0 CD)
  - .github/workflows/ tem hoje 19 arquivos (antes 10, na auditoria de 20/11); cd.yml continua com deploy_staging (needs: build) e deploy_production (needs: build)

### M139. Baseline: 9 arquivos com describe()

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:64` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Baseline histórico continua não verificável no HEAD; a divergência real só cresceu (21→85)
- **Evidência no HEAD:**
  - docs/PLANO_MELHORIAS_2026.md:64 continua declarando 9 como baseline
  - grep -rl 'describe(' src \| wc -l no HEAD atual dá 85 arquivos (era 21 na auditoria anterior)

### M140. Deploy automático para staging no cd.yml

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:12` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Smoke test de staging não bloqueia (continue-on-error)
  - Staging e produção apontam para o mesmo domínio público
  - Deploy real via Vercel depende de secret (VERCEL_TOKEN) cujo estado não é verificável estaticamente
  - Efetividade do 'npm ci' no job build não verificável sem rodá-lo (proibido nesta tarefa)
- **Evidência no HEAD:**
  - .github/workflows/cd.yml:44-51: job deploy_staging continua com needs: build (linha 46) e environment staging apontando para https://estoki-v2.vercel.app (linha 51)
  - cd.yml:81,90: job deploy_production usa a mesma URL https://estoki-v2.vercel.app (linha 90) — staging e produção seguem no mesmo domínio
  - cd.yml:74-79: 'Smoke test staging' continua com continue-on-error: true, só WARN sem bloquear

### M141. Gate Budget de bundle (size-limit) verde

- **Fonte:** `.qa-report/summary.md:9` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - status real (verde/vermelho) de uma execução depende de rodar o CI; não posso confirmar sem executar
- **Evidência no HEAD:**
  - .size-limit.json existe (último commit ba37b8a, 2026-11-19); qa.yml step 'Bundle budget (size-limit)' continua com `continue-on-error: true` e fora da lista final de checks obrigatórios do qa.yml
  - qa.yml:37-38 'Install' (`npm ci`) sem `continue-on-error`; se quebrar (AGENTS.md confirma que quebra), os steps seguintes — incluindo build e size-limit — ficam `skipped`

### M142. Gate Build (Vite) verde

- **Fonte:** `.qa-report/summary.md:8` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Citação 'package-lock.json:7048' está errada (é peer de vitest no jest-dom, não de vite no coverage-v8) — a causa 'peer vite 6 x vitest 5' não tem evidência estática que a sustente; o lockfile não mostra incompatibilidade de vite nas faixas de peer encontradas
  - Execução real de `npm ci`/`npm run build` não verificada nesta sessão (vedada pela tarefa)
- **Evidência no HEAD:**
  - postcss.config.* agora usa '@tailwindcss/postcss' (plugin oficial, não o legado); package.json:188,217 'tailwindcss'/'@tailwindcss/postcss' em 4.3.5 — migração feita no commit 16c31ba (2026-11-25, 'migra tailwind 3.4.17 para 4.3.5 via codemod oficial #298')
  - docs/AUTOMACAO_LOCAL.md:43 ainda cita 'Vite 5' e 'o build falha com Tailwind 4 e o plugin legado de PostCSS' — arquivo não tocado desde 52b02f6 (2026-11-12), ou seja, descreve um estado anterior à migração
  - package.json:220-221 agora tem 'vite': '^6.4.6' e 'vitest': '^5.1.0'; package-lock.json:7048 mostra peer do coverage-v8 'vite': '>=5 <6' — incompatível com vite 6, condizente com o que AGENTS.md chama de causa do `npm ci` quebrado ('peer do vitest@5.0.3')

### M143. Gate Lint (ESLint) verde

- **Fonte:** `.qa-report/summary.md:5` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - summary.md continua sendo snapshot sem run associado no HEAD atual
  - npm ci quebrado no CI (confirmado na própria AGENTS.md vigente) impede o step lint de rodar de verdade
- **Evidência no HEAD:**
  - .qa-report/summary.md:5 — snapshot ainda estático; `git log -1 --format=%ci -- .qa-report/summary.md` → 2026-11-12 (antes da auditoria de 20/11 e muito antes do HEAD 37217c6 de 28/11)
  - package.json:10 `"lint": "eslint ."` — inalterado
  - qa.yml:41-42 step `id: lint` roda `npm run lint`; qa.yml:195 `[ steps.lint.outcome = success ] \|\| fail "lint"`

### M144. Gate Testes unitários (Vitest) verde

- **Fonte:** `.qa-report/summary.md:7` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Contradição entre summary.md (success) e AUTOMACAO_LOCAL.md (falha de coleta) continua sem resolução
  - npm ci quebrado no CI impede execução real do gate
- **Evidência no HEAD:**
  - .qa-report/summary.md:7 — mesmo snapshot estático de 12/11/2026 (ver evidência do idx 923)
  - docs/AUTOMACAO_LOCAL.md:43 ainda afirma: "Vitest 5 falha antes de coletar testes porque Vite 5 não exporta module-runner" — contradiz o 'success' do summary.md
  - vitest.config.ts:8 `environment: jsdom`; vitest.config.ts:13 `include: ["src/**/*.{test,spec}.{ts,tsx}"]` — inalterado

### M145. Integração GitHub→Vercel com checks Vercel Agent Review / Preview Comments

- **Fonte:** `docs/agentes/deploy.md:49-55` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Estado real dos checks e deployments na Vercel/GitHub não foi consultado via API nesta verificação (precisaria de chamada à API do GitHub/Vercel)
- **Evidência no HEAD:**
  - docs/agentes/deploy.md:48-57 continua descrevendo os checks 'Vercel Agent Review'/'Vercel Preview Comments', 119 deployments em FAILURE e o erro 'GitHub couldn't verify an account for the commit'
  - vercel.json existe na raiz do HEAD atual
  - .github/workflows/cd.yml:70-79 mantém o fallback de VERCEL_TOKEN inválido/ausente (deploy real feito pela integração Git nativa)

### M146. Lint com 0 erros e 1.083 avisos

- **Fonte:** `README.md:123 \| README_PT.md:123` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Contagem continua autodeclarada em README/docs, sem log de CI real para reproduzir (CI tem npm ci quebrado — AGENTS.md vigente)
- **Evidência no HEAD:**
  - README.md:123 e README_PT.md:123 mantêm a frase idêntica: "O lint passou com 0 erros e 1.083 avisos"
  - `ls node_modules` no checkout → 'No such file or directory' — mesma impossibilidade de reproduzir localmente
  - package.json:10 `"lint": "eslint ."` inalterado

### M147. Projeto Vercel estoki-v2 (team juca1, Node 24.x)

- **Fonte:** `docs/agentes/deploy.md:12-16` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Estado do projeto na Vercel (live, Node version, deploys) só verificável via API da Vercel, não consultada nesta sessão — item permanece dependente de produção/API externa
- **Evidência no HEAD:**
  - docs/agentes/deploy.md:12-16 (lido no HEAD) repete literalmente prj_ieFhclSWA3KUvArgWbzHYBkx2Nd8, team juca1, Node 24.x, live:false, último deploy BLOCKED/ERROR — mesmo conteúdo da auditoria antiga
  - vercel.json (raiz) existe: framework vite, buildCommand npm run build, installCommand npm ci — mesmo conteúdo citado como evidência antiga (apesar de o texto do próprio doc, linha 24, dizer erroneamente 'Não há vercel.json... no repo')

### M148. Testes do app não iniciam (Vitest 5 x Vite 5)

- **Fonte:** `README.md:123 \| README_PT.md:123` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - README/README_PT continuam desatualizados frente ao manifesto (Vite já é 6.x, não 5.x) — mesma divergência da auditoria antiga, sem correção
  - Execução real do vitest não foi reproduzida nesta verificação (restrição: não instalar dependências)
- **Evidência no HEAD:**
  - package.json:220-221 hoje: "vite": "^6.4.6", "vitest": "^5.1.0" — igual ao que já estava no commit 1412962 (git show 1412962:package.json mostra os mesmos valores): nenhuma mudança de versão nos 224 commits
  - README.md:123 e README_PT.md:123 continuam com o texto desatualizado 'Vitest 5 exige uma API ausente no Vite 5' — mesma redação de 1412962
  - docs/AUTOMACAO_LOCAL.md:41 (texto atual) ainda afirma 'npm ci normal falha ERESOLVE' e 'Vite 5 não exporta module-runner', mas no ambiente desta verificação `npm ci --dry-run` concluiu com exit 0 e 'added 1475 packages' sem erro ERESOLVE — contradiz o texto do doc, mas não prova que o `npm run test` real passa (node_modules não foi instalado, execução real não feita por restrição da tarefa)

### M149. Validação ponta a ponta no banco (limite de 64 MB, dedupe OK)

- **Fonte:** `docs/OBSERVABILIDADE.md:188-189` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Resultado ponta a ponta (1ª chamada gera wal_size, 2ª gera zero) só se comprova consultando produção — não feito
  - Total '403 cenários' continua sem fechar exatamente com 1+400+7=408 (mesma inconsistência de antes)
  - pg_cron/pg_net continuam desabilitados; agendamento externo não verificado
- **Evidência no HEAD:**
  - supabase/functions/db-alert-monitor/contract_test.ts:5,11,14,28,29 — exatamente as mesmas 3 suítes (defaults; fuzz `for (let i=0;i<400;i++)` na linha 14; tipos hostis com os 7 valores ["500",null,{},[],true,NaN,Infinity] na linha 29) — arquivo idêntico ao citado na auditoria antiga
  - docs/OBSERVABILIDADE.md:181 'pg_cron/pg_net não estão habilitados neste projeto — por isso o agendamento é externo' (inalterado)
  - docs/OBSERVABILIDADE.md:187-189 continua afirmando '3 suítes, 403 cenários' e a validação ponta-a-ponta no banco (wal_size na 1ª chamada, zero na 2ª) sem evidência de execução no HEAD

### M150. Vitest 5 falha antes de coletar testes (Vite 5 sem module-runner)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:43` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Sem poder rodar npm ci/testes nesta tarefa (proibido), não é possível confirmar se a falha 'antes de coletar testes' persiste com Vite 6.4.6 + Vitest 5.1.1 — continua NÃO VERIFICADO
- **Evidência no HEAD:**
  - docs/AUTOMACAO_LOCAL.md:43 (texto citado no README.md:123/README_PT.md:123) continua atribuindo a falha ao 'Vite 5' não exportar module-runner
  - package.json:220 e package-lock.json confirmam 'vite': '^6.4.6' (6.4.6) — a premissa 'Vite 5' continua desatualizada no HEAD, mesma lacuna de antes
  - AGENTS.md (Qualidade e guardas) ainda descreve o bloqueio como resolução de peer do vitest@5.0.3 em #loadPeerSet — texto também não reconciliado com o vite 6.4.6 do lock

### M151. Workflows dinâmicos Dependabot Updates e Copilot reviewer

- **Fonte:** `docs/agentes/github-ci.md:48-51` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - A contagem '3 arquivos' em docs/agentes/github-ci.md:38 está ainda mais desatualizada agora (19 arquivos reais, não 3 nem 10)
  - Existência real dos 2 workflows dinâmicos continua NÃO VERIFICADO (depende da API do GitHub)
- **Evidência no HEAD:**
  - docs/agentes/github-ci.md:38,48-49 ainda afirma 'Workflows — 3 arquivos (a API lista 5)' e cita 'Dependabot Updates' e 'Copilot' como workflows dinâmicos adicionais — texto inalterado
  - ls .github/workflows/ no HEAD lista 19 arquivos (não 3, nem os 10 da auditoria antiga): automation-local, branch-hygiene-audit, cd, ci, contexto, db-manifesto, dependency-review, deploy-functions, diag-producao, e2e-real, edges-env, edges-guarda-cron, edges-obsoletas, edges-produtos-sync, inventario-estado, migrations-producao, notifica-falha-main, qa, tipos-supabase.yml — nenhum chamado 'Dependab
  - Confirmar a existência real de 'Dependabot Updates'/'Copilot' na aba Actions exige chamada à API do GitHub, não executada nesta verificação

### M152. npm audit inutilizável no mirror (404)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:43` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Continua impossível provar estaticamente se há rede no runner; dep-audit.mjs ainda sai 0 silenciosamente sem rede, podendo mascarar falta de verificação como 'sem advisory'
- **Evidência no HEAD:**
  - docs/SECURITY.md:118-120 ainda documenta que o mirror não expõe /-/npm/v1/security/audits e que npm audit dá 404
  - scripts/dep-audit.mjs:16-17 ainda consulta registry.npmjs.org/-/npm/v1/security/advisories/bulk como substituto
  - scripts/dep-audit.mjs:53-63 ainda tem `process.exit(0); // sem rede: não bloqueia o build` no catch do fetch — comportamento idêntico ao achado antigo

### M153. npm audit retorna 404 no mirror

- **Fonte:** `docs/SECURITY.md:119-120` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Resposta 404 do mirror só é verificável rodando npm audit no ambiente de build/CI real; não executado nesta sessão (sem npm install/rede autorizados)
- **Evidência no HEAD:**
  - .npmrc contém só 'legacy-peer-deps=true', sem linha de registry/mirror
  - docs/SECURITY.md:117-120 ainda afirma que o mirror do ambiente de build devolve 404 em /-/npm/v1/security/audits

### M154. npm ci quebrado / ERESOLVE Vite x Vitest

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:43 \| docs/agentes/github-ci.md:70-79 \| docs/estado/EVIDENCIAS.md:357-388` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Falha real do npm ci (ERESOLVE/#loadPeerSet) e status das execuções do ci.yml precisam ser reexecutados/consultados para confirmar; não feito nesta sessão por restrição de escopo
  - Docs (AGENTS.md:116,147; docs/agentes/github-ci.md:79) continuam citando Vite 5 e vitest@5.0.3, divergente do lock atual (vite 6.4.6 / vitest 5.1.1)
- **Evidência no HEAD:**
  - package.json:220-221 'vite': '^6.4.6', 'vitest': '^5.1.0' — mesma divergência de antes frente a AGENTS.md:116 ('Vite 5') e AGENTS.md:147 / docs/agentes/github-ci.md:79 ('vitest@5.0.3')
  - package-lock.json: node_modules/vite version=6.4.6; node_modules/vitest version=5.1.1 — confirma o lock resolvido, divergente da versão citada nas docs
  - (.github/workflows/ci.yml:25 e :68 ainda 'run: npm ci'

### M155. security--run_security_scan

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:72` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Nenhum artefato no repo prova que security--run_security_scan roda; é ferramenta de plataforma (Lovable), fora do código versionado — não verificável estaticamente, como antes
- **Evidência no HEAD:**
  - Única ocorrência no repo continua sendo docs/SOC2_GAP_ANALYSIS.md:72 ('supabase--linter', 'security--run_security_scan', Dependabot)
  - grep -rn 'run_security_scan' em .md/.yml/.mjs/.json não encontra script, workflow nem chamada de código
  - .github/dependabot.yml continua existindo (Dependabot real)

### M156. Último deploy Vercel BLOCKED/ERROR, live:false

- **Fonte:** `docs/agentes/deploy.md:14` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança baixa
- **O que falta:**
  - Estado real do deploy na Vercel (live ou não) continua sem confirmação, só documental
- **Evidência no HEAD:**
  - docs/agentes/deploy.md:14-20 continua com a mesma tabela de estado (readyState BLOCKED, último target production ERROR em main@811ae01, live:false) e a mesma observação de que nenhuma das 3 URLs foi testada por HTTP
  - Esta verificação não teve acesso à API da Vercel (fora do escopo e das ferramentas desta tarefa) — o estado do deploy continua dependente de consulta externa, não do repositório
