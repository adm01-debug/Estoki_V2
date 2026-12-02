# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — docs-vs-realidade

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 12         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F163. F163 — AGENTS.md/github-ci.md declaram os gates de PR errados

- **Fonte:** `docs/qa/03-ACHADOS.md:1658` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - AGENTS.md:131-135 e docs/agentes/github-ci.md (não lido nesta verificação, mas achado original aponta a mesma desatualização) continuam descrevendo um gate de 6/7 checks quando o real tem 10, incluindo 'deno test' que nem constava no achado original
- **Evidência no HEAD:**
  - AGENTS.md:131-134 ainda diz 'Barram a PR (qa.yml:167-172...): lint, typecheck, testes unitários, build, rls-audit, dep-audit — e check-agents-integrity quando a PR que liga o guard no CI entrar' e 'Rodam e não barram: ... i18n:hardcoded ... E2E smoke'
  - .github/workflows/qa.yml:19-25 e o bloco completo (até linha ~202) mostram o gate real com 10 checks que falham o job: agents_md, lint, typecheck, test, build, rls, i18n_hard, deno (edge functions), deps, e2e — ou seja, i18n:hardcoded e E2E smoke barram sim, e check-agents-integrity já está ligado (step agents_md em qa.yml:28-35), não é condicional futura

### F164. F164 — AGENTS.md aponta migrate-helper como única function sem verify_jwt (função não existe)

- **Fonte:** `docs/qa/03-ACHADOS.md:1668` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - AGENTS.md:103-104 e docs/agentes/edge-functions.md:19-33 precisam ser corrigidos para os nomes reais e a contagem real (14 seções hoje) do supabase/config.toml, não 'migrate-helper' nem apenas 2 funções
- **Evidência no HEAD:**
  - AGENTS.md:103-104 ainda diz 'só migrate-helper tem verify_jwt = false'
  - ls supabase/functions/migrate-helper -> 'No such file or directory'; grep -r 'migrate-helper' no repo não encontra nada
  - supabase/config.toml:18-40+ lista hoje 13 funções com verify_jwt = false: alert-expiration, carrier-track, nfe-import, previsao-demanda, produtos-sync, reorder-check, safety-stock, scanner-ocr (e outras, ver comentário de topo 'Medido em 24/11/2026: 13 das 94 funções')

### F165. F165 — ESTADO_ATUAL.md, _linha-de-base.md e _ordem.md se contradizem sobre crons e PRs

- **Fonte:** `docs/qa/03-ACHADOS.md:1677` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma hierarquia de precedência ou unificação dos números entre ESTADO_ATUAL.md, _ordem.md e _linha-de-base.md
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:25 e :38 — '2 crons ativos' (db-health-check, reorder-check-daily)
  - docs/pendencias/_ordem.md:16 — '4 crons ativos' (db-health-check, reorder-check-daily, stock-alert-daily, alert-expiration-daily)
  - docs/pendencias/_linha-de-base.md:20 — 'cron.job: 0 jobs'

### F166. F166 — mapa-repo.md descreve .github/workflows (3 arquivos) e scripts/ (flat, 38 arquivos) errado

- **Fonte:** `docs/qa/03-ACHADOS.md:1686` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - mapa-repo.md não atualizado; divergência de workflows (3 doc vs 19 real) e de scripts/ (flat 38 doc vs 11 subpastas reais) persiste
- **Evidência no HEAD:**
  - docs/agentes/mapa-repo.md:37 — '.github/workflows/ \| 3 workflows: ci.yml, cd.yml, qa.yml'; ls .github/workflows/ mostra hoje 18 arquivos (automation-local.yml, branch-hygiene-audit.yml, cd.yml, ci.yml, contexto.yml, db-manifesto.yml, dependency-review.yml, deploy-functions.yml, diag-producao.yml, e2e-real.yml, edges-env.yml, edges-guarda-cron.yml, edges-obsoletas.yml, edges-produtos-sync.yml, inv
  - docs/agentes/mapa-repo.md:35 — 'scripts/ \| flat, 38 arquivos'; hoje há 12 .mjs na raiz + 11 subpastas (ai-context, ci, db-audit, diag, edge-functions, edge, inventario, lib, maintenance, regras_negocio, supabase_snapshot)

### F167. F167 — Parágrafo final do README.md/README_PT.md declara build/testes quebrados por causas que não existem

- **Fonte:** `docs/qa/03-ACHADOS.md:1695` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Parágrafo obsoleto não removido/atualizado em README.md e README_PT.md mesmo com a causa técnica tendo mudado
- **Evidência no HEAD:**
  - README.md:123 ainda tem o parágrafo: '...o app tem 36 erros reais de TypeScript... O lint passou com 0 erros e 1.083 avisos. Os testes de app não iniciam porque Vitest 5 exige uma API ausente no Vite 5; o build falha porque Tailwind 4 está ligado ao plugin legado de PostCSS.'
  - package.json:220-221 — vite ^6.4.6 (não 5) e vitest ^5.1.0; package.json:217 — tailwindcss ^4.3.5 (bump recente: Tailwind 4 agora É real no repo, ao contrário do achado original) e postcss.config.js usa '@tailwindcss/postcss' (plugin atual do Tailwind 4, não o 'legado')
  - node_modules não está instalado nesta sessão (ls node_modules/tailwindcss falhou) — não foi possível rodar build/typecheck aqui para confirmar o resultado numérico; a verificação de execução real fica NÃO VERIFICADA nesta auditoria

### F316. F316 — Quatro documentos continuam contando a mesma coisa com números diferentes (e cada vez mais errados)

- **Fonte:** `docs/qa/03-ACHADOS.md:3233` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos quatro documentos foi corrigido ou apontado para fonte única
  - Pequena imprecisão na evidência original sobre o texto exato de edge-functions.md:7 (diz 246 funções/248 diretórios, não 248 funções) — não afeta o veredito
- **Evidência no HEAD:**
  - Edge functions: real = 249 dirs / 247 index.ts; AGENTS.md:102, mapa-repo.md:33 e edge-functions.md:7 ainda dizem 248; README.md:11 ainda diz 245
  - Migrations: real = 209 arquivos (`ls supabase/migrations/*.sql \| wc -l`), última `20261130130000_UI_setor_conserto.sql`; AGENTS.md:91 ainda diz '163 hoje', banco.md:39 ainda diz '163 arquivos'
  - Páginas: real = 92 .tsx em src/pages (`find src/pages -name '*.tsx' \| wc -l`); mapa-repo.md:24 ainda diz '108 arquivos: 53 na raiz + 25 subpastas'; ESTADO_ATUAL.md:37 ainda diz '76 arquivos'

### F317. F317 — Regra de não ampliar manualChunks continua apontando para linhas erradas de vite.config.ts

- **Fonte:** `docs/qa/03-ACHADOS.md:3243` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma reancoragem foi feita em AGENTS.md nem em deploy.md
- **Evidência no HEAD:**
  - vite.config.ts:176 `manualChunks(id: string) {`; comentário forwardRef em vite.config.ts:181 (bloco real 170-186)
  - vite.config.ts:59 `port: 8080,`; linha 40 é `aliasSupabaseEnv({ ...loadEnv(mode, process.cwd(), ""), ...process.env })`
  - AGENTS.md:126-127 ainda cita `vite.config.ts:189-194` para o comentário manualChunks/forwardRef

### F318. F318 — deploy.md ainda afirma que não existe vercel.json; ele existe e define rewrite de SPA + installCommand

- **Fonte:** `docs/qa/03-ACHADOS.md:3252` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - A linha falsa sobre vercel.json não foi corrigida
- **Evidência no HEAD:**
  - vercel.json (raiz, 189 B) presente: `{"framework":"vite","buildCommand":"npm run build","outputDirectory":"dist","installCommand":"npm ci","rewrites":[{"source":"/(.*)","destination":"/index.html"}]}`
  - docs/agentes/deploy.md:24-25 ainda diz 'Não há `vercel.json` nem `netlify.toml` no repo.'

### F319. F319 — Nenhum doc avisa que `npm run build`/`qa:all` falha sem .env (guard do vite.config.ts)

- **Fonte:** `docs/qa/03-ACHADOS.md:3262` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma linha foi acrescentada em AGENTS.md ou mapa-repo.md avisando sobre a exigência de env
  - Não executei npm run build nesta sessão (fora do escopo autorizado); verificação feita só por leitura do código-fonte do guard
- **Evidência no HEAD:**
  - vite.config.ts:46-54 — guard continua: `if (command === "build" && (!process.env.VITE_SUPABASE_URL \|\| !process.env.VITE_SUPABASE_ANON_KEY)) throw new Error("[ESTOKI] Build sem as envs do Supabase...")`
  - AGENTS.md:116-121 (seção 'Stack e comandos') não menciona o guard nem a exigência de env para build/qa:all
  - docs/agentes/deploy.md:77-92 ('Build (vite.config.ts) — o que não mexer') detalha manualChunks, PWA, Sentry, visualizer e size-limit, mas não cita o guard de env

### F320. F320 — Três docs dizem que os workflows fixam Node 20; todos fixam 22 e um fixa 24

- **Fonte:** `docs/qa/03-ACHADOS.md:3271` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos três docs foi corrigido para Node 22/24
  - engines.node continua não declarado — não há fonte única
- **Evidência no HEAD:**
  - grep -rn node-version .github/workflows/ — Node 22 em 13 workflows (ci.yml:21,64; qa.yml:24; cd.yml:31; e2e-real.yml:24; edges-guarda-cron.yml:61; db-manifesto.yml:45; edges-produtos-sync.yml:75; contexto.yml:100; tipos-supabase.yml:43; inventario-estado.yml:37; deploy-functions.yml:54; migrations-producao.yml:45) e Node 24 em automation-local.yml:35
  - AGENTS.md:118 ainda diz '**Node 20+**, npm ci no CI'
  - docs/agentes/github-ci.md:81 ainda diz 'O CI usa npm ci com cache: npm e Node **20**'

### F321. F321 — AGENTS.md/edge-functions.md tratam /functions/v1/metrics como endpoint em operação sem avisar que não está deployada

- **Fonte:** `docs/qa/03-ACHADOS.md:3280` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos três docs foi editado para distinguir 'contrato de fonte' de 'estado publicado'
  - Estado de deploy em produção (se a function de fato responde 404) não é verificável estaticamente nesta sessão, sem acesso a produção
- **Evidência no HEAD:**
  - AGENTS.md:108-109 ainda diz "`/functions/v1/metrics` exige `Bearer METRICS_TOKEN` ou JWT `admin`; painel `/admin/saude-backend`" — nenhuma ressalva sobre 404/não deployada
  - docs/agentes/edge-functions.md:103 idêntico, sem a ressalva sugerida
  - README.md:84 ainda fala do "Prometheus endpoint ... documented" sem status de deploy

### F322. F322 — Thresholds de cobertura: AGENTS.md/mapa-repo.md dizem 12/55/25/12, vitest.config.ts diz 6/8/5/6

- **Fonte:** `docs/qa/03-ACHADOS.md:3290` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - AGENTS.md e mapa-repo.md não atualizados para 6/8/5/6
- **Evidência no HEAD:**
  - AGENTS.md:144 ainda: "thresholds `12/55/25/12`"
  - docs/agentes/mapa-repo.md:59 ainda: "thresholds atuais `lines 12 / branches 55 / functions 25 / statements 12`"
  - vitest.config.ts:29-34 real: lines:6, branches:8, functions:5, statements:6 (comentário na linha 28: "sobe 5pp por rodada até 70/60/60/70")
