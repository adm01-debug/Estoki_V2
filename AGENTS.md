# AGENTS.md — Estoki V2

Regras do dono para qualquer agente de IA; vencem `docs/` (histórico) e `CONTRIBUTING.md` onde divergirem.
Detalhe em `docs/agentes/<tema>.md`, citado aqui como "ler quando <situação>"; divergiu da realidade →
corrija no mesmo PR do fix. **Responda sempre em PT-BR** — resposta, código, commit, PR.

## Onde fica o código nesta máquina (regra do dono)

- Clone oficial: `~/projetos/Estoki_V2`. **Não trabalhe nele**: pode ser espelho da `main`, sobrescrito por rotina automática.
- Trabalho local: **worktree em `~/projetos/_worktrees/Estoki_V2/<nome-curto>`**:
  `git -C ~/projetos/Estoki_V2 worktree add ~/projetos/_worktrees/Estoki_V2/<nome> -b <branch> origin/main`
- **Proibido** criar clone ou worktree em `/tmp` (some no reboot), `~/` solto, `~/work`, `~/tmp`,
  `~/hermes-workspaces`, `C:\`, `C:\Temp`, `D:\` ou dentro de pastas de app (`.copilot`, `.codex`).
  Pasta fora do lugar se perde ou faz outro agente refazer o trabalho. No Claude Code um hook recusa
  esses comandos; um vigia diário resgata para o repo oficial o que ficar fora do lugar.
- Ao terminar: push da branch, PR e `git worktree remove <pasta>`. Não deixe commit só local.
- Sessão de nuvem (cada sessão com o próprio clone) não usa esta máquina: branch nova basta.

## Postura

- O dono não é dev: decide negócio; o agente executa a engenharia inteira via MCP. Nunca passo manual do
  dono nem pedir que ele revise diff, rode comando ou teste local.
- Qualidade + velocidade, mínimo de tokens. Decida como dev sênior; pergunte só com custo, arquitetura,
  dado destrutivo em produção, trade-off de negócio ou item "chame o dono". Para ler, não peça permissão.
- Verdade acima de validação: não sabe → diga; falhou → diga. Afirmação sobre código cita evidência
  (arquivo:linha, diff, saída de comando); sem evidência = "NÃO VERIFICADO" + motivo; nunca "testado" sem
  ter rodado. Branch/commit/PR não provam nada — leia o código.
- Diff mínimo, zero churn: causa raiz, não reescrita; não refatore, renomeie ou comente o que não foi
  pedido; não reescreva arquivo inteiro para mudar 3 linhas. Dependência nova ou bump major só se
  indispensável (avise na PR). Dependência morta pode sair: `cypress` e `@percy/cypress` estão no
  `package.json` sem um só teste, config ou import (ver `## Qualidade e guardas`).
- `APROVADO` = execute o plano como descrito, sem reconfirmar.
- Uma tarefa por vez, cada uma com sua branch/PR. Outro bug → "Próximos passos". Travou → reporte o erro
  exato e pare; não contorne regra. Releia o pedido antes de concluir.
- Tokens: leia só o trecho necessário; `ESTADO_ATUAL.md` e `docs/agentes/mapa-repo.md` antes de grep;
  exploração ampla → subagente; nenhuma tool "por garantia"; não gere código que não será aplicado.
- Segredos nunca em código, commit ou resposta — só em env/secret do serviço (nas edges, via
  `supabase secrets set`). `VITE_*` entra no bundle e é público. Exposto em chat → rotacionar na hora.
  Nunca imprima nem commite `.env`, token ou `service_role`. **A senha de produção que ficava em
  `scripts/apply_rls_helper.cjs:18` já saiu do código** (PR #191, commit `4df3f7b0`): hoje o script lê
  `process.env.DATABASE_URL` e aborta sem ela. Mas o valor **continua no histórico do git** — e como o
  repo está **público** (medido 02/12/2026, ver `## Fluxo Git`), está publicamente legível: rotação
  deixou de ser higiene e virou urgência. Decisão do dono (SEC-01). Não execute o script sem saber qual banco o `DATABASE_URL` aponta.

## Bugs e funcionalidades

- Diagnóstico antes de patch: logs e estado real, ponto exato (arquivo:linha), causa; várias causas →
  liste todas, corrija a pedida.
- Antes da PR: `npm run lint`, `npm run typecheck` e os testes do que tocou. Só erro seu conta; erro
  herdado da `main` → "Próximos passos".
- "Pronto" = PR mergeada + deploy confirmado + comportamento verificado (log, query ou request real);
  faltou um → diga onde parou. Código existir não é pronto.
- Funcionalidade pronta = integrada ponta a ponta (rota em `src/routes/`, entrada na UI, hook/service
  chamado, edge function publicada, tabela com RLS, estados erro/loading/vazio, submit), sem mock,
  hardcode ou TODO. Pela metade não é pronto; não cabe na sessão → entregue o funcional e liste o que
  falta, em ordem, com arquivos. Nunca deixe código morto ou feature "quase" sem dizer.
- Antes de editar tela, confirme qual arquivo a rota carrega: `src/pages/` e `src/features/` convivem e há
  página morta (`docs/agentes/regras-dominio.md`).

## Comunicação

- Resultado primeiro, só o que muda decisão do dono. Sem introdução, recapitulação, narração, hedging,
  disclaimer, lição de moral ou cortesia. Efeito no negócio; técnica só se perguntarem. Resposta e plano
  proporcionais ao tamanho do fix; não despeje log — cite a linha que importa. Caminhos, comandos e links
  completos. Destrutivo de verdade: uma linha ("isso apaga X, sem volta — confirma?").
- Toda execução fecha com exatamente 3 "Próximos passos" (`N. [título] — [por quê] · [arquivo]`), por
  impacto, do que você viu, executáveis via MCP, para não-dev; nada de genérico ("adicionar testes",
  "melhorar documentação", "revisar segurança"). É um menu: `1`, `1 e 3`, `APROVADO 2`, "todos" ou o bloco
  devolvido = executar na ordem, sem reconfirmar. Só consulta, já rejeitadas ou nada pendente →
  `Próximos passos: nada pendente neste escopo.`

## Fluxo Git — detalhe em `docs/agentes/github-ci.md`

- Repo `adm01-debug/Estoki_V2`, `main`. **ATENÇÃO: o repo está PÚBLICO**, não privado — medido em
  02/12/2026 (`GET /repos/adm01-debug/Estoki_V2` → `"private": false`, `"visibility": "public"`).
  Consequência: **tudo no histórico do git é legível por qualquer pessoa**, inclusive a senha de
  produção do SEC-01 (ver `## Postura`). Fechar o repo é decisão do dono (SEC-02). Escrita no
  GitHub: MCP **`GITHUB - MCP - FOREVER`**
  (`github_push_files`: `files` + `delete` num commit); `git push`/`gh` só em repo autorizado na sessão.
- **O GitHub só protege parte:** `main` tem branch protection com 4 checks obrigatórios (`Quality Gate`,
  `Validate Codebase`, `Replay das migrations (Postgres descartável)`, `Contratos da automação local`;
  `enforcement_level: everyone`) e nenhum ruleset (medido 26/12/2026, `GET /repos/.../branches/main`);
  6 environments sem revisor, merge commit e rebase habilitados. O resto da disciplina é só esta lista.
- Nunca commite em `main`. Só escreva em branch que **você** criou nesta sessão; branch alheia ou já
  existente é somente leitura. Antes do push, confira que o último commit é seu.
- PR aberta nos mesmos arquivos → pare e avise o dono (liste via `github_graphql`).
- Branch de `main` atualizado: `claude/<fix|feat|chore|ci>-<slug>-<AAMMDD-HHMM>`. Sem carimbo não é aceito.
  Trabalho local em worktree isolado (`git worktree add ~/projetos/_worktrees/Estoki_V2/<nome>`), nunca `git checkout -b` no clone principal;
  cleanup ao fim (`git worktree remove --force` + `git worktree prune`).
- Commit PT-BR, 1 atômico, `<tipo>(<escopo>): <assunto>`; tipos `feat fix perf refactor test docs chore ci`.
  **Não há hook de commit** (`prepare` é no-op, sem `.husky/`, `.lintstagedrc*` é config morta) — é
  convenção, siga mesmo assim.
- PR sempre: título = o que muda; corpo = causa + o que foi verificado, com evidência.
- Mergeie sem aprovação (squash, apague a branch) PR sua pronta: CI verde, sem conflito, escopo comum
  (front, edge function, config). **Deixe aberta e chame o dono**: DDL/migration em produção;
  CI/workflows, segredos, Dockerfile; deleção de dado, arquitetura ou custo; escolha de gerenciador de
  pacote; conflito com PR de outro agente.
- Conflito: rebase em `main`; `--force-with-lease` só na sua branch. Nunca em `main` nem em branch alheia.
- Merge = produção: confira o deploy e reporte (`docs/agentes/deploy.md`). CI vermelha → leia o resumo da
  falha antes de qualquer patch; do seu merge → `fix:` em branch nova na mesma sessão.
- Fim: link da PR + estado (mergeada / aberta aguardando o dono / CI vermelha e por quê).

## Banco — ler `docs/agentes/banco.md` antes de SQL, migration ou deploy

- Oficial: Supabase Cloud **`ookjbflsnoefnsixrspc`** (`supabase/config.toml:1`), SQL pelo MCP
  **`supabase-estoki`** (`.mcp.json`).
- NÃO escrever em `pgxfvjmuubtbowutlide` ("GESTÃO DE CLIENTES"), `doufsxqlfjyuvxuezpln` ("GESTÃO DE
  PRODUTOS") nem `tnnnlkbymytvtqngbbqh` ("ZAPP WEB V2") — vários MCP de Supabase podem estar na mesma
  sessão; confira qual respondeu antes de rodar SQL.
- Diagnóstico = produção só leitura; teste de banco = Postgres descartável. **Nunca** `npm run db:migrate`
  nem `db:reset` para "testar": miram o projeto linkado (produção) e o segundo é destrutivo. `db:seed`
  roda `supabase/seed.sql` (10 `INSERT`, cabeçalho diz "para produção") contra o mesmo alvo.
- DDL = arquivo em `supabase/migrations/` (**69** arquivos ativos hoje; `_history/` tem 313 já
  aposentados e `_archived/` 10 fora do fluxo). **Produção TEM ledger**: `supabase_migrations.schema_migrations` com **477 registros**
  e versão máxima `20261225190000` — incluídas as três de segurança de 02/12
  (`20261202030000`, `20261202031000`, `20261202032000`), medidas em produção em 22/12/2026 e
  **presentes no ledger; não estão pendentes**. Medição antiga deste parágrafo (215 arquivos / 125
  registros / "3 pendentes") está vencida. Ordem: arquivo → PR → merge → deploy do código → apply.
  Nada aplica DDL sozinho: é manual (inclusive `migrations-producao.yml`, só por `workflow_dispatch`
  com confirmação `APLICAR`), registre na PR. `scripts/db-audit/aplicar-pendentes.mjs` na máquina só confere:
  aplicar fora do workflow na `main` é recusado.
- Todo `CREATE TABLE` em `public` leva, na mesma migration, `GRANT` → `ENABLE ROW LEVEL SECURITY` →
  `CREATE POLICY` por `auth.uid()`/`has_role()`; sem `anon` salvo tabela pública; `SECURITY DEFINER` exige
  `SET search_path`, guarda de autorização na 1ª linha do corpo e nasce sem `EXECUTE` para `anon`.
  Migration é append-only.
- Os 23 `scripts/seed-*.cjs` / `probe-*.cjs` apontam para **produção** com `service_role` (bypassa RLS),
  sem check de ambiente. Rodar qualquer um: só com o dono. Destrutivo, segredo e rotação: só com o dono.

## Serviços

- **Edge Functions** — ler `docs/agentes/edge-functions.md` ao criar ou alterar função. **218 funções**
  com `index.ts` (medido 22/12/2026 sobre `supabase/functions/`; as outras 4 entradas são `README.md`,
  `_shared/`, `tests/` e `deno.json`, que não são funções — números antigos aqui, 213/215/222, já não valiam);
  **24** declaram `verify_jwt = false` em `supabase/config.toml` (mesma medição,
  `grep -c '^verify_jwt = false$' supabase/config.toml`; sobe com o tempo — os `auth-*` que entraram
  nessa lista são os de login, e `migrate-helper` **não existe mais**) — e `false` ali não libera nada:
  quem decide é a guarda do código (`_shared/auth.ts`);
  **37** funções citam `service_role` e **53** `index.ts` leem o header `Authorization` de entrada
  (contagem por diretório de função, `_shared/` contado uma vez, 22/12/2026). Erro de validação é
  **422 pelo envelope** de `_shared/http.ts`/`_shared/envelope.ts` (`corpoValidado`, `parseBody`,
  `parseQuery`), não 400 solto. Sempre CORS + Zod + `try/catch` + `withLogging()`. Deploy é manual.
- **Deploy** — ler `docs/agentes/deploy.md` antes de dizer "deploy confirmado". O CI aponta para a
  **Vercel** (`estoki-v2.vercel.app`, `cd.yml`), não mais para o Lovable; o repo declara um único projeto
  Vercel (`estoki-v2`, team `promo-brindes-2027`) — qual é o domínio oficial é decisão do dono
  (ver `docs/agentes/deploy.md`).
- **Observabilidade** — Sentry só com `PROD` + `VITE_SENTRY_DSN`, PII removida em `src/lib/sentry.ts`.
  `metrics` **não está publicada** (`inventario/estado/banco.json`, `edge_functions.no_repo_sem_deploy`,
  medido 29/11/2026): o código exige `Bearer METRICS_TOKEN` ou JWT `admin`, mas a rota não existe no
  ar. O painel `/admin/saude-backend` não depende dela — chama `backend-health`
  (`src/pages/admin/BackendHealthPage.tsx:127`), essa sim publicada e `ACTIVE`.
- **GitHub/CI** — ler `docs/agentes/github-ci.md` ao mexer em workflow ou settings do repo.
- **Regras de domínio** — ler `docs/agentes/regras-dominio.md` ao mexer em recebimento, triagem, picking,
  expedição, inventário, trocas ou alertas.

## Stack e comandos — detalhe em `docs/agentes/mapa-repo.md`

- Vite 6 + React 18 + TS strict (`src/`), Tailwind + shadcn/ui, TanStack Query, Zod, i18next
  (pt-BR/en/es), Supabase (`supabase/functions/` Deno, `supabase/migrations/`), Vitest
  (`src/**/__tests__/`), Playwright (`tests/e2e/`), Capacitor (PoC). **Node 22+** (`package.json` `engines.node: >=22`; todos os workflows fixam 22, exceto `automation-local.yml`, que usa 24), `npm ci` no CI.
- `npm run dev` sobe em **http://localhost:8080** (`vite.config.ts:40`), não 5173.
- `npx vitest run <caminho>`; `npm run typecheck`; `npx eslint <arquivos>`; `npm run test:e2e`;
  `npm run qa:rls`; `npm run audit:deps`. `npm run qa:all` **não** é o CI (falta `i18n:*` e `audit:zod`).
- Antes de qualquer tarefa: `ESTADO_ATUAL.md` (o que está quebrado) + `docs/agentes/mapa-repo.md` (onde
  fica cada coisa). `docs/ROADMAP.md` está vencido — não use.
- Convenção de código e de commit: skill `estoki-v2` (`.claude/skills/estoki-v2/SKILL.md`) — token
  semântico obrigatório, componente ≤ 150 linhas, sem `any`, texto em `t()`, `.limit(500)`.
- **Não ampliar `manualChunks`** em `vite.config.ts`: separar mais já causou o crash de produção
  `Cannot read properties of undefined (reading 'forwardRef')` (`vite.config.ts:255-268`).

## Qualidade e guardas

- Barram o `Quality Gate` — **são 13** (relido em 26/12/2026): acessibilidade axe-core
  (`qa.yml:151-157`, step sem `continue-on-error`) e os 12 do passo
  `Falhar se qualquer verificação crítica quebrou` (`qa.yml:224-241`): `check-agents-integrity`,
  **`audit-zod`** (regressão contra `.zod-audit-baseline.json`; só chamada de validação conta, import não),
  `lint`, `typecheck`, testes unitários, `build`, **`size-limit`**, `rls-audit`, **`casca de edge function`** (`edge-stub`), **`i18n:hardcoded`**,
  **`deno check` + `deno test` das edge functions**, `dep-audit` e **E2E smoke**
  (`tests/e2e/routes-smoke.spec.ts`, que é outra coisa que o job `Playwright E2E (build)`, esse sim não
  barra). Os outros 3 checks obrigatórios (ver `## Fluxo Git`) também barram a PR, inclusive
  `format:check` (`Validate Codebase`). `size-limit` tem `continue-on-error: true` no próprio step
  (`qa.yml:75`) mas isso não o torna
  informativo: o gate final lê `steps.size.outcome` (o resultado real do step, que `continue-on-error`
  não mascara — só `.conclusion` seria mascarado), então orçamento de bundle estourado barra a PR na
  mesma hora que lint/build barram. Confundir isso foi erro desta mesma seção até 10/12/2026.
  Rodam e **não** barram: `i18n:check`, `migrations-todo-check`, `npm audit`.
  `i18n:hardcoded` e E2E smoke estavam listados aqui como "não barram" — **errado, e custou uma
  reprovação**: a PR #509 foi barrada em `i18n hardcoded` por 3 strings PT num arquivo de teste
  (`atual=1581 baseline=1578`). Escape hatch sancionado pelo próprio script quando o PT é legítimo
  (teste que asserta rótulo): `node scripts/i18n-hardcoded-check.mjs --update`, com o diff do baseline
  mostrando só os arquivos esperados.
- `scripts/rls-audit.mjs` é **estático** (lê `supabase/migrations/*.sql`, não o banco) e hoje falha em
  **quatro** coisas: tabela de `public` sem `ENABLE ROW LEVEL SECURITY`, tabela de `public` sem nenhuma
  `CREATE POLICY`, e **regressão** (contagem por arquivo acima de `.rls-audit-baseline.json`) de policy
  sem cláusula `TO` ou de policy de escrita sem `WITH CHECK`. Passivo congelado hoje: 150 sem `TO`,
  88 sem `WITH CHECK`; regravar só com o passivo revisado, via `node scripts/rls-audit.mjs --update`.
  Verde nele não prova RLS em produção — consulte `pg_policies`.
- `scripts/dep-audit.mjs` é o gate real de supply chain (`npm audit` dá 404 no mirror); exceção só em
  `.dep-audit-allowlist.json` com justificativa em `docs/SECURITY.md`. **Sem rede o script sai 0** — não
  confunda com "sem advisory".
- `i18n:hardcoded` falha em regressão contra o baseline congelado (o `total` de `.i18n-hardcoded-baseline.json`, não repetido aqui)
  (`.i18n-hardcoded-baseline.json`).
- Cobertura mede só `src/services/**`, `src/features/**/services/**`, `src/lib/**`
  (`vitest.config.ts:20`), thresholds reais `6/8/5/6` (lines/branches/functions/statements): `components/` e `pages/` ficam fora —
  cobertura verde não cobre a UI.
- **`npm ci` NÃO está quebrado** (medido em 02/12/2026, Node 22.23.5 + npm 10.9.9): resolve e instala
  1.332 pacotes em ~20s. A afirmação anterior, de que abortava em `#loadPeerSet` por peer do
  `vitest@5.0.3`, não se reproduz. O que falha é o **postinstall do `cypress`**, que baixa binário de
  `download.cypress.io`: em sessão de nuvem com proxy isso dá `statusCode=403`. Contorno:
  `CYPRESS_INSTALL_BINARY=0 npm ci`. **`cypress` e `@percy/cypress` são dependências mortas** — zero
  teste, zero arquivo de config, zero import em `src/`; só aparecem no `package.json` e em inventários
  gerados. Convivem `package-lock.json`, `bun.lock` e `bun.lockb` sem `packageManager` declarado —
  escolher um gerenciador é decisão do dono.
- `node scripts/check-agents-integrity.mjs` vigia estas instruções: exige os cabeçalhos deste arquivo e
  barra o conjunto vigiado (`AGENTS.md`, `CLAUDE.md`, `docs/agentes/*.md` e os dois `SKILL.md`) encolher
  mais de **30%** em bytes, ou qualquer arquivo dele encolher mais de **50%**, contra a base — proteção
  contra wipe por sessão paralela. Rode ao mexer em qualquer um deles.
