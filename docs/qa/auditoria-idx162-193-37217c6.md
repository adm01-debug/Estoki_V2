# Auditoria cética — idx 162–193 (HEAD 37217c6, 29/11/2026)

Revisão de 10 itens previamente marcados como "implementado". Checkout local em
`37217c6` (main, 28/11/2026); checagens de GitHub Actions feitas contra o `main`
atual no momento da auditoria (`515dc515`, 29/11/2026 17:24 UTC — avançou após o
HEAD auditado).

## idx 162 — QUAL-02#8 "Raio: integração externa/onboard; zero impacto funcional"

**Mantido: implementado.**

- `docs/pendencias/QUAL-02-doc-api-openapi.md:7` — "Raio de impacto: integração/consumo
  externo e onboard; zero impacto em funcionalidade."
- Commit `2281188` (PR #144, `git show 2281188 --stat`) toca **apenas**
  `public/openapi.json` (13210 inserções / 217 deleções, 1 arquivo).
- Rota `/admin/api` em `src/routes/adminRoutes.tsx:51-56` carrega
  `src/pages/admin/ApiPortalPage.tsx`; nenhum service, hook ou tabela nova foi
  tocado para esta feature.

## idx 163 — QUAL-02#9 "spec versionada, 100 paths, renderização válida, CI verde"

**Mantido: implementado**, com lacuna já apontada na evidência original.

- `public/openapi.json` rastreado no git, OpenAPI 3.1.0, **248 paths**
  (`python3 -c "import json;print(len(json.load(open('public/openapi.json'))['paths']))"`
  → `248`).
- `src/pages/admin/ApiPortalPage.tsx:20-30` monta `SwaggerUIBundle` com
  `url: "/openapi.json"`; JSON parseia sem erro (válido).
- **Lacuna confirmada:** "CI verde" não foi reverificado contra um run real
  no momento do item original. Nesta auditoria, o run de CI mais próximo do
  HEAD 37217c6 que localizei com sucesso foi o **#1211** (`id 46228236500`,
  commit `063b2344`, `conclusion: success`), mas a bateria de workflows no
  `main` desta repo frequentemente falha pelo motivo do idx 190 abaixo.

## idx 164 — QUAL-02#10 "Bloqueio: nenhum"

**Mantido: implementado.**

- `docs/pendencias/QUAL-02-doc-api-openapi.md:9` — "Bloqueio: nenhum." —
  linha confirmada no arquivo, sem menção de bloqueio no restante do doc.

## idx 165 — QUAL-02#11 "Estado: EXECUTADO (248 paths; PR #144 mergeada)"

**Mantido: implementado.**

- `docs/pendencias/QUAL-02-doc-api-openapi.md:11` — "✅ EXECUTADO (248 paths;
  PR #144 mergeada)."
- `public/openapi.json` no HEAD tem exatamente 248 paths (contagem repetida
  nesta sessão).
- `git log --oneline -- public/openapi.json` mostra `2281188 docs: QUAL-02
executado - openapi.json corrigido (server real) e 248 paths (#144)`.
- `git merge-base --is-ancestor 2281188 HEAD` → ancestral confirmado (exit 0).

## idx 168 — BASE#3 "tsc --noEmit: 0 erros (node v22.23.4)"

**Mantido: implementado.**

- `npx tsc --noEmit` nesta sessão, no HEAD 37217c6: saída vazia, exit 0 — 0
  erros confirmados agora.
- `node --version` nesta sessão: `v22.23.5` (doc cita `v22.23.4`) — drift de
  patch version, não material.

## idx 171 — BASE#6 "fix .vercel/\*\* no eslint.config.js (merge #131)"

**Mantido: implementado.**

- `eslint.config.js:9-16` — bloco `ignores: [...]` contém `".vercel/**"` na
  linha 16 (lido nesta sessão).
- `git log --oneline -- eslint.config.js` lista `7d0945e fix: lint ignora
build local .vercel (12731 erros falsos) (#131)`, ancestral de `main`.

## idx 185 — BASE#20 "35 páginas órfãs removidas"

**Mantido: implementado.**

- `git show 50bad1a --stat` (commit "docs: FRONT-01 executado - 34 paginas
  orfas removidas com prova byte-a-byte (#134)") remove, entre 36 arquivos,
  exatamente `src/pages/Recebimento.tsx`, `Triagem.tsx`, `Estoque.tsx`,
  `CurvaABC.tsx`, `DashboardTempoReal.tsx`, `KPIsOperacionais.tsx`,
  `PrevisaoDemandaIA.tsx`, `ConferenciaRecebimento.tsx` e outras páginas
  legadas/duplicadas. `git merge-base --is-ancestor 50bad1a HEAD` → ancestral
  confirmado.
- Checagem manual dos 2 candidatos a órfã remanescentes no HEAD atual:
  - `src/App.tsx:17` — `const Index = lazy(() => import("./features/dashboard/
pages/DashboardPage"))` → não é órfã.
  - `src/pages/DashboardOperacional.tsx:1-2` — reexporta
    `OperationalMonitorPage` (`import OperationalMonitorPage from
"@/features/analytics/pages/OperationalMonitorPage"; export default
OperationalMonitorPage;`) e essa página é a carregada pela rota
    `/monitor` → não é órfã.

## idx 186 — BASE#21 "menu com 72 itens em sidebarNavData.ts + mobileNavItems"

**Mantido: implementado**, número exato é aproximado (72 vs. 75), já sinalizado
como lacuna pequena na evidência original — confirmo a mesma conclusão.

- `src/components/layout/sidebar/sidebarNavData.ts`: `sidebarMainItems` = 12
  itens (linhas 71-84), `sidebarGroups` = 43 itens em 5 grupos (linhas
  86-160: Cadastros 9, Movimentação 9, Qualidade 7, Analytics 8, Gestão 10),
  `sidebarAdminItems` = 9 itens (linhas 162-172), `sidebarUtilityItems` = 3
  itens (linhas 174-178) → `getAllNavItems()` (linhas 180-187) soma **67**.
- `mobileNavItems` (linhas 57-62) = 4 itens; `fabActions` (linhas 64-69) = 4
  itens → total bruto de entradas de navegação = **75** (67+4+4).
- `grep -c "path:" sidebarNavData.ts` = 76 (75 itens + 1 ocorrência na
  interface `NavItem`).
- Variação de 75 (ou 67, dependendo do que se conta como "menu") contra o "72"
  do baseline é pequena e compatível com ajustes pontuais (ex.: item
  "Dashboard Multi-Filial" na linha 96); não indica regressão nem feature
  ausente.

## idx 190 — BASE#25 "CI quebrado 0/8 → CI verde 8/8 → RESOLVIDO"

**Mantido: implementado para o defeito original, mas status rebaixado para
`parcial`** — a afirmação de "CI verde 8/8 → RESOLVIDO" como estado estável
não se sustenta no momento desta auditoria.

- O defeito original (falha no step "Install dependencies"/`npm ci`) está de
  fato corrigido: `npm ci --dry-run` nesta sessão, no HEAD 37217c6, terminou
  com sucesso (1475 pacotes, sem erro) — contradiz a frase do próprio
  `AGENTS.md` ("`npm ci` está quebrado... aborta localmente em
  `#loadPeerSet`"), que está desatualizada.
- Run `#1211` (`id 46228236500`, commit `063b2344`, "CI Pipeline") —
  `conclusion: success`, confirmado via `github_get_workflow_run`.
- **Porém**, ao consultar os runs mais recentes do `main` (que já avançou para
  `515dc515`, passando por `37217c6`), os **3 últimos runs de "CI Pipeline"**
  terminaram em **`failure`**:
  - run `#1292` (`id 46289453817`, commit `515dc515`, 29/11 17:24 UTC)
  - run `#1290` (`id 46289184632`, commit `2639c927`, 29/11 17:21 UTC)
  - Causa (via `github_get_run_failure_summary`): step "Check formatting
    (Prettier)" falha por "Code style issues found in 5 files" — arquivos
    `docs/estado/auditoria-advogado-idx289-298-37217c6.md`,
    `docs/estado/auditoria-mudancas-idx587-597-1412962-37217c6.md`,
    `docs/pendencias/AUDITORIA-idx698-709.md`,
    `docs/qa/05-VEREDITOS-INV273-283.md`, `docs/qa/auditoria-idx564-574.md` —
    todos docs de auditoria (não relacionados ao defeito original de
    instalação de dependências).
- Conclusão: o defeito específico que motivou o item (falha de `npm ci`) está
  corrigido; mas "CI verde 8/8" não é um estado estável — o `main` está
  vermelho agora por formatação Prettier em docs de auditoria (possivelmente
  desta própria onda de sessões paralelas). Não afirmar "CI verde" sem
  reconferir o run mais recente antes de qualquer decisão que dependa disso.

## idx 193 — BASE#28 "Workflow morto github/ → diretório removido → RESOLVIDO"

**Mantido: implementado.**

- `ls github/` → "No such file or directory" no HEAD 37217c6.
- `.github/workflows/` contém 19 arquivos de workflow reais (`ci.yml`,
  `qa.yml`, `cd.yml`, `automation-local.yml`, `branch-hygiene-audit.yml`,
  `contexto.yml`, `db-manifesto.yml`, `dependency-review.yml`,
  `deploy-functions.yml`, `diag-producao.yml`, `e2e-real.yml`,
  `edges-env.yml`, `edges-guarda-cron.yml`, `edges-obsoletas.yml`,
  `edges-produtos-sync.yml`, `inventario-estado.yml`,
  `migrations-producao.yml`, `notifica-falha-main.yml`,
  `tipos-supabase.yml` — 19, não 18 como a evidência original citou; diferença
  imaterial) — nenhum resquício do diretório `github/` sem ponto.

---

### Resumo

| idx | Título (resumo)                      | Veredito                                                                                                     |
| --- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 162 | Raio zero impacto (QUAL-02)          | implementado                                                                                                 |
| 163 | spec/paths/render/CI (QUAL-02)       | implementado (lacuna: CI não reverificado no item original)                                                  |
| 164 | Bloqueio nenhum (QUAL-02)            | implementado                                                                                                 |
| 165 | Estado EXECUTADO 248 paths (QUAL-02) | implementado                                                                                                 |
| 168 | tsc --noEmit 0 erros                 | implementado                                                                                                 |
| 171 | fix .vercel/\*\* no eslint           | implementado                                                                                                 |
| 185 | 35 páginas órfãs removidas           | implementado                                                                                                 |
| 186 | menu 72 itens                        | implementado (número aproximado: 75 real)                                                                    |
| 190 | CI quebrado → verde → RESOLVIDO      | **parcial** — defeito original corrigido, mas `main` está vermelho agora (Prettier em docs, 29/11 17:2x UTC) |
| 193 | workflow morto github/ removido      | implementado                                                                                                 |

Gerado por sessão de auditoria automatizada (Claude Code), leitura direta do
checkout e consultas read-only ao GitHub Actions. Nenhum arquivo do código do
repositório foi alterado; este arquivo é o único artefato desta tarefa.
