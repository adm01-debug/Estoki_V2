# GitHub, CI e workflows — referência para agentes

Ler quando mexer em `.github/workflows/`, settings do repo, ou quando um merge ou um workflow falhar
de forma estranha.

## Escrita no GitHub

- Repo **`adm01-debug/Estoki_V2`**, **público**, branch padrão `main`. `homepage` do repo aponta para
  `https://estoki-v2.vercel.app`, que **não** está na lista de domínios do projeto Vercel — ver
  `docs/agentes/deploy.md`.
- **Escrita: somente MCP `GITHUB - MCP - FOREVER`** (`github_push_files`: aceita `files` + `delete` no
  mesmo commit, 1 commit atômico). O MCP padrão do GitHub devolve 403 em write. `github_push_files`
  sobrescreve o arquivo — mande o conteúdo integral com apenas a mudança semântica e confira depois que
  o arquivo remoto bate com o que você testou.
- Para listar PRs abertas com os arquivos que cada uma toca em **uma** chamada, use `github_graphql`
  (`pullRequests(states:OPEN){ nodes { number headRefName files { nodes { path } } } }`).
  `github_list_pull_requests` devolve o repositório inteiro em cada nó e estoura o contexto.
- Commits em PT-BR, Conventional Commits. Tipos aceitos pelo `CONTRIBUTING.md:21-22`:
  `feat fix perf refactor test docs chore ci`. **Não há hook de `commit-msg` neste repo** (ver abaixo) —
  o padrão é convenção, não é cobrado por máquina. Siga mesmo assim.

## Perímetro do GitHub — estado canônico (verificado nesta sessão via API)

| Campo                       | Estado real                                                                                                                                    | Observação                                                                                               |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Visibilidade                | `public` (medido 26/12/2026)                                                                                                                   | —                                                                                                        |
| Branch protection em `main` | **4 checks obrigatórios**, `enforcement_level: everyone` (26/12/2026, `GET /branches/main`)                                                    | `Quality Gate`, `Validate Codebase`, `Replay das migrations (…)`, `Contratos da automação local`         |
| Rulesets                    | **nenhum** (`GET /rulesets` → `[]`)                                                                                                            | —                                                                                                        |
| Merge                       | `allow_squash_merge=true` · `allow_merge_commit=true` · `allow_rebase_merge=true` · `allow_auto_merge=false` · `delete_branch_on_merge=false`  | merge commit e rebase estão **abertos**; a regra de squash-only é do dono, não do repo                   |
| Squash                      | `squash_merge_commit_title=COMMIT_OR_PR_TITLE` · `squash_merge_commit_message=COMMIT_MESSAGES`                                                 | diferente do Zapp (que usa PR_TITLE/PR_BODY)                                                             |
| Environments                | **6**: `copilot` · `Preview` · `Preview – estoki-v2` · `Production` · `Production – estoki-v2` · `staging`                                     | **nenhum tem protection rule** (`protection_rules: []`), nem revisor obrigatório, nem política de branch |
| PRs abertas                 | **12**: 10 do `dependabot` (#50-#59, só `package.json` + `package-lock.json`) + #60 e #61, de agente (instruções e `.github/workflows/qa.yml`) | o limite de 10 do dependabot está saturado                                                               |
| Issues abertas              | **0** (o `open_issues_count=12` do repo conta as PRs)                                                                                          | —                                                                                                        |

**Consequência prática:** o GitHub exige os 4 checks acima; checks fora dessa lista podem estar vermelhos
no merge. Aprovações exigidas e histórico linear não foram lidos em 26/12/2026 (API 403). O resto da
disciplina é das regras do `AGENTS.md`.

## Workflows — 19 arquivos em `.github/workflows/` (medido 10/12/2026, era o F166/docs/qa/03-ACHADOS.md — confira com `ls .github/workflows/`, a contagem já subiu 2x desde que o achado foi escrito)

Só os 3 abaixo (`ci.yml`, `qa.yml`, `cd.yml`) têm tabela de gatilho/comportamento detalhada aqui — são
os que decidem se a PR passa ou a produção sobe. Os outros 16 existem e correm, mas não estão
documentados em detalhe neste arquivo (lacuna aberta, não decisão): `automation-local.yml`,
`branch-hygiene-audit.yml`, `contexto.yml`, `db-manifesto.yml`, `dependency-review.yml`,
`deploy-functions.yml`, `diag-producao.yml`, `e2e-real.yml`, `edges-env.yml`,
`edges-guarda-cron.yml`, `edges-obsoletas.yml`, `edges-produtos-sync.yml`, `inventario-estado.yml`,
`migrations-producao.yml`, `notifica-falha-main.yml`, `tipos-supabase.yml`.

| Arquivo                                | Gatilho                                | O que faz                                                                                                                                                                                                                                                                                      |
| -------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml` ("CI Pipeline")               | push e PR em `main`/`master`/`develop` | job `validate`: `npm ci` → `format:check` → `lint` → `typecheck` → `test` → `build`. Job `e2e-tests` (matriz `preview`/`build`, depende de `validate`): Playwright com `SUPABASE_URL`/`SUPABASE_ANON_KEY` dos secrets, sobe relatório HTML e artefatos de falha                                |
| `qa.yml` ("QA Checklist (PR)")         | PR em `main`/`master`/`develop`        | roda tudo com `continue-on-error: true`, consolida em `.qa-report/` via `scripts/qa-report.mjs`, comenta/atualiza um único comentário no PR, e **só no fim** derruba o job                                                                                                                     |
| `cd.yml` ("CD — Staging & Production") | push em `main` e `workflow_dispatch`   | `build` (lint, typecheck, test, build, `size-limit`, artefato `dist-<sha>`) → `deploy_staging` (smoke em staging) → `deploy_production` (só via dispatch com `environment=production`; smoke + `gh release create`). A publicação em si é da hospedagem Lovable — ver `docs/agentes/deploy.md` |

### Quais checks realmente barram a PR

Além dos 19 arquivos em `.github/workflows/`, a API lista mais 2 workflows ativos e dinâmicos —
`Dependabot Updates` e `Copilot` (`dynamic/agents/copilot-pull-request-reviewer`) — que produzem check em
PR. Somados aos 2 status da Vercel, "CI vermelha" na PR pode ser qualquer um deles: leia o nome do check
antes de culpar o seu diff.

`qa.yml` tem um passo final ("Falhar se qualquer verificação crítica quebrou", `qa.yml:224-241`, relido em
26/12/2026 — número de linha já mudou algumas vezes, confira no arquivo antes de citar) que reavalia os
outcomes. A acessibilidade (axe-core, `qa.yml:151-157`) fica fora desse passo mas também barra o job, por
não ter `continue-on-error`. **Bloqueiam (13, lista em `AGENTS.md` seção "Qualidade e guardas"):**
`check-agents-integrity`, `lint`, `typecheck`, testes unitários, `build`, **`size-limit`**, `rls-audit`,
**`casca de edge function`** (`edge-stub`), `i18n:hardcoded`, `deno check`+`deno test` das edge functions, `dep-audit` e E2E smoke
(`tests/e2e/routes-smoke.spec.ts`). `size-limit` tem `continue-on-error: true` no próprio step, mas o
gate final lê `steps.size.outcome` (resultado real, não mascarado por `continue-on-error` — só
`.conclusion` seria) — por isso bloqueia igual aos outros, apesar da aparência de "informativo". Esta
seção já listou `i18n:hardcoded`/E2E smoke como informativos (errado, custou a reprovação da PR #509) e
depois `size-limit` como informativo (também errado) — **não repita esse padrão**: confira o bloco
`qa.yml:224-241` linha por linha antes de classificar um check.

**São informativos de verdade** (rodam, relatam, não entram no gate final): cobertura Zod, `i18n:check`,
`migrations-todo-check`, `npm audit`.

`check-agents-integrity` é a **primeira** linha do bloco de propósito: o step `Install` não tem
`continue-on-error`, então quando o `npm ci` quebra todos os outros ficam `skipped` e o primeiro `fail`
do bloco é o único que dispara — se o guard estivesse no fim, nunca seria avaliado.

Note a pegadinha: `scripts/migrations-todo-check.mjs` faz `process.exit(1)` por violação, mas **não está
na lista de gates** — então na prática não barra nada.

## Fatos que já custaram retrabalho

- **`npm ci` NÃO está mais quebrado.** Medido em 02/12/2026 com Node 22.23.5 / npm 10.9.9: resolve e
  instala **1.332 pacotes em ~20s**, exit 0. As três hipóteses que já custaram retrabalho estão todas
  **descartadas por medição**: nem `EUSAGE ... not in sync`, nem
  `Cannot read properties of null (reading 'edgesOut')`, nem aborto em `#loadPeerSet` por peer do
  `vitest@5.0.3` se reproduzem. O que falha hoje é **só o postinstall do `cypress`**, que baixa binário
  de `download.cypress.io`: em sessão de nuvem atrás de proxy isso dá
  `tunneling socket could not be established, statusCode=403` e derruba o `npm ci` inteiro. Contorno em
  sessão de nuvem: `CYPRESS_INSTALL_BINARY=0 npm ci`. No runner do GitHub o download passa, então o CI
  não precisa do contorno. `cypress` e `@percy/cypress` são **dependências mortas** (zero teste, zero
  config, zero import em `src/`) e a remoção delas elimina o problema na raiz. Antes de qualquer patch,
  rode `npm ci` e leia o erro atual.
- **Convivem três lockfiles:** `package-lock.json` (1,0 MB), `bun.lock` (592 KB) e `bun.lockb` (199 KB).
  O CI usa `npm ci` com `cache: npm` e Node **22**; o `package.json` não declara `packageManager`.
  Manter os três sincronizados não é possível na prática — qualquer correção de dependência precisa
  decidir **um** gerenciador primeiro (decisão do dono).
- **Não existe hook de git.** Não há `.husky/`; `package.json` tem `"prepare": "echo 'skip husky'"`; nem
  `husky` nem `lint-staged` estão em `devDependencies`. Logo `.lintstagedrc` **e** `.lintstagedrc.json`
  (que existem, e divergem entre si nos globs) são **config morta**, e `git commit --no-verify` é inócuo.
  Nada é validado no commit: lint/format só no CI.
- **Nada aplica DDL nem publica edge function sozinho.** `migrations-producao.yml` e
  `deploy-functions.yml` fazem isso só por `workflow_dispatch`, com confirmação digitada
  (`APLICAR` / `IMPLANTAR`).
- **`qa:all` não é o CI.** `npm run qa:all` = `lint + typecheck + test:coverage + build + size + qa:rls +
audit:deps`; **não** inclui `i18n:check`, `i18n:hardcoded` nem `audit:zod`, que o `qa.yml` roda.
- **`npm audit` é inútil aqui** (o mirror devolve 404): o gate real de supply chain é
  `scripts/dep-audit.mjs` (`npm run audit:deps`), bloqueante. Exceção só em `.dep-audit-allowlist.json`
  com justificativa em `docs/SECURITY.md`. Sem rede, o script sai 0 — ou seja, **ausência de falha não é
  evidência de ausência de advisory**.

## Dependabot

`.github/dependabot.yml`: npm semanal (segunda), limite de **10** PRs, grupos `radix-ui`, `testing`,
`types`, com major de `react`/`react-dom` ignorado; GitHub Actions semanal, limite 5. Em 02/12/2026 há
**9 PRs** do dependabot abertas (#468 a #476). O `npm ci` não é mais o bloqueio; o que travava a fila
era o gate `dep-audit`, vermelho na própria `main` pelo advisory do `tar` (GHSA-25mm-r35j-6hgm), fechado
por override. Dos 9, os de risco real são os **majors**: `recharts` 2→3 (31 arquivos importam),
`react-resizable-panels` 2→4 (só `src/components/ui/resizable.tsx`) e `@tiptap/core` 3.31.3→3.35.1, que
**desalinha** a família tiptap — `package.json` fixa `@tiptap/{core,extensions,pm,react,starter-kit}` em
`3.31.3` e ainda tem override de `extension-bubble-menu`/`extension-floating-menu` na mesma versão.

## Guardas que você pode rodar antes da PR

```
npm run lint
npm run typecheck
npm run test
npm run qa:rls
npm run audit:deps
node scripts/check-agents-integrity.mjs
```

`scripts/check-agents-integrity.mjs` vigia `AGENTS.md` + `CLAUDE.md` + `docs/agentes/*.md`: exige os
cabeçalhos obrigatórios do `AGENTS.md` e barra o conjunto encolher mais de 30% (ou um arquivo encolher
mais de 50%) em relação à base — proteção contra wipe por sessão paralela.
