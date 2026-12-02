# Deploy, hospedagem e build — referência para agentes

Ler quando for confirmar um deploy, mexer em env var de hospedagem, domínio, PWA ou budget de bundle.

## Onde o front roda — estado real (verificado nesta sessão)

| O que                        | Valor                                                                                                                                                                                                                         |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hospedagem declarada no CI   | **Vercel** — `cd.yml` não cita mais Lovable: `grep -n lovable .github/workflows/cd.yml` não devolve nada (02/12/2026)                                                                                                         |
| URL de produção no CI        | `https://estoki-v2.vercel.app` (`cd.yml:90`, no `environment: name: production` de `:88-90`; smoke em `:113-115`)                                                                                                             |
| URL de staging no CI         | a mesma `https://estoki-v2.vercel.app` (`cd.yml:51`, no `environment: name: staging` de `:49-51`; smoke em `:74-79`) — o CI não tem mais host de staging separado                                                             |
| Projetos Vercel              | **dois** no team `juca1` (`team_QyN41X0q8hrqhW80AwokbFLv`) construindo **toda PR**: `estoki-v2` (`prj_ieFhclSWA3KUvArgWbzHYBkx2Nd8`) e `estoki-main` (`prj_KtmFle4Fzip6JdBYGtiDN8ajAUEg`) — ver pendência abaixo              |
| Domínios do projeto Vercel   | `estoki-v2-juca1.vercel.app`, `estoki-v2-git-main-juca1.vercel.app`                                                                                                                                                           |
| Último deploy na Vercel      | Medição antiga (`BLOCKED`/`live: false`, PR #61) **vencida**: em 02/12/2026 os dois projetos entregaram preview `Ready` para a PR #490. Estado por API da Vercel não foi relido nesta sessão (sem token) — **NÃO VERIFICADO** |
| `homepage` do repo no GitHub | `https://estoki-v2.vercel.app` — **não** consta nos domínios do projeto                                                                                                                                                       |
| Proteção na Vercel           | `ssoProtection: all_except_custom_domains` (preview exige login no time)                                                                                                                                                      |

**A contradição com o Lovable acabou no CI:** `cd.yml` aponta só para `estoki-v2.vercel.app`
(conferido em 02/12/2026). O que **sobra** é a duplicidade dentro da Vercel — e nenhuma das URLs pôde
ser testada por HTTP nesta sessão (a rede do container não alcança `*.vercel.app`), então **qual
endereço está servindo produção hoje continua NÃO VERIFICADO**. Antes de dizer "deploy confirmado",
abra a URL e cite o que viu. Decidir qual endereço é o oficial é decisão do dono.

### 🔴 Pendência de decisão do dono — dois projetos Vercel construindo o mesmo repo (etapa 300)

Medido em **02/12/2026** no comentário do bot da Vercel na PR #490
(`gh api repos/adm01-debug/Estoki_V2/issues/490/comments`): **dois** projetos do team `juca1` fazem
build do mesmo commit, os dois `Ready` às 03:03 UTC.

| Projeto       | ID                                 | Preview do mesmo commit                                                      |
| ------------- | ---------------------------------- | ---------------------------------------------------------------------------- |
| `estoki-v2`   | `prj_ieFhclSWA3KUvArgWbzHYBkx2Nd8` | `estoki-v2-git-claude-chore-remove-services-mortos-76f860-juca1.vercel.app`  |
| `estoki-main` | `prj_KtmFle4Fzip6JdBYGtiDN8ajAUEg` | `estoki-main-git-claude-chore-remove-services-morto-1d4364-juca1.vercel.app` |

Consequência: toda PR constrói duas vezes (custo e tempo dobrados) e cada PR recebe dois pares de
checks da Vercel, o que faz o agente ler check vermelho de um projeto que talvez nem seja produção.
**A decisão é do dono:** escolher um dos dois como oficial e remover o outro do team. Enquanto isso não
for decidido, não trate nenhum dos dois endereços como "a produção" e não remova projeto por conta
própria. O `cd.yml` já aponta só para `estoki-v2.vercel.app`; se o escolhido for `estoki-main`, é o
**workflow** que precisa mudar na mesma PR — e mexer em workflow exige aprovação do dono. O CORS
**não** precisa: `https://estoki-main.vercel.app` já está na allowlist
(`supabase/functions/_shared/cors.ts:12`); tocar em `cors.ts` só é preciso se o dono quiser
**remover** o endereço perdedor.

**Há `vercel.json` na raiz** (6 linhas: `framework: vite`, `buildCommand`, `outputDirectory: dist`,
`installCommand: npm ci` e o rewrite de SPA `/(.*)` → `/index.html`), desde os PRs #92 e #102 — a
afirmação anterior, de que não existia, não vale mais. Não há `netlify.toml`, e o script
`deploy:preview` que chamava `netlify deploy` já saiu do `package.json` (`grep -n netlify package.json`
não devolve nada, 02/12/2026).

## Como o deploy acontece

- **Push em `main`** → `cd.yml`: job `build` (lint, typecheck, test, build, `size-limit`, artefato
  `dist-<sha>`) → `deploy_staging` (smoke `curl` em `https://estoki-v2.vercel.app`). O `build` está
  verde; o que decidia o vermelho era o `vercel deploy` do `deploy_staging`.
- **O deploy real é a integração Git nativa GitHub→Vercel**, não o `cd.yml`. Todo push em `main` gera
  deployment `production` e todo push em branch/PR gera `preview`, ambos `source=git`. Evidência
  (`GET /v6/deployments`): `ecbe999c` → `estoki-v2-h3seu3k11-juca1.vercel.app` `target=production`
  `READY` (22/11 12:55Z). O `vercel deploy --token` do workflow é um caminho **redundante**.
- **`VERCEL_TOKEN` do secret do Actions está inválido** e é write-only (não recuperável). Desde a
  correção em `cd.yml` (branch `claude/fix-cd-vercel-token-native-*`), o step detecta token ausente
  **ou** a mensagem `The token provided via the --token option is not valid`, emite `::warning::` e sai
  com `0` — o run não fica mais vermelho por causa de um caminho que não é o de produção. Qualquer outro
  erro do `vercel deploy` continua falhando o job. **O smoke test não foi afrouxado.**
  Para restaurar o caminho CLI: gerar um token em Vercel → Account Settings → Tokens (escopo team
  `juca1`) e rodar `gh secret set VERCEL_TOKEN --repo adm01-debug/Estoki_V2`. Um token de login OAuth da
  CLI (`vca_*`, expira em ~1h) **não serve**.
- **Rollback** está documentado como comentário no fim do `cd.yml`: re-rodar o dispatch apontando para a
  tag boa anterior; a hospedagem republica aquele bundle; exige registro em `CHANGELOG.md`.
- **Edge functions não têm deploy automático.** Nenhum workflow roda `supabase functions deploy` — ver
  `docs/agentes/edge-functions.md`.

## Integração GitHub → Vercel

É o **caminho que efetivamente publica** hoje (o `cd.yml` é redundante e o `VERCEL_TOKEN` está inválido,
ver acima). Cada branch gera um deployment e a PR recebe dois checks da Vercel (`Vercel Agent Review`,
`Vercel Preview Comments`), mais um
status `Vercel`. Estado observado nesta sessão: deployments recentes `BLOCKED`, e os 119 deployments do
GitHub mais novos são `Preview` com `FAILURE`. O status `Vercel` nas PRs #60/#61 falha com
`GitHub couldn't verify an account for the commit` — é vínculo entre o e-mail do autor do commit e a conta
da Vercel, **não** código. Consequência prática: toda PR nasce com um check vermelho que não é do diff —
leia o nome do check antes de culpar a sua mudança.

Existem deployments de produção `READY` com `isRollbackCandidate: true` no histórico, ou seja, a Vercel já
serviu produção. Qual deployment o alias `estoki-v2-juca1.vercel.app` serve hoje é **NÃO VERIFICADO**
(a rede desta sessão não alcança o host).

## Env vars

- Só `VITE_*` chega ao bundle, e **`VITE_*` é público** — nunca segredo com esse prefixo.
- Secrets de servidor vivem **apenas** nos secrets das Edge Functions (`supabase secrets set` ou painel):
  `CORREIOS_USER`, `CORREIOS_TOKEN`, `RESEND_API_KEY`, `METRICS_TOKEN`, `WEBHOOK_SECRET`,
  `SUPABASE_SERVICE_ROLE_KEY` (`.env.example:32-34`).
- Secrets de Actions no repo (8, nomes verificados): `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
  `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_PUBLISHABLE_KEY`,
  `VITE_SUPABASE_PROJECT_ID`, `E2E_USER_EMAIL`, `E2E_USER_PASSWORD`.
- `.env.example` declara `VITE_SUPABASE_PUBLISHABLE_KEY`, mas `src/integrations/supabase/client.ts` lê
  `VITE_SUPABASE_ANON_KEY` — as duas convivem; conferir qual o código usa antes de mexer.
- Feature flags comparam estritamente com a string `"true"` (`src/config/environment.ts:59-61`): var
  ausente = **desligado**. Vale para `gamification`, `pwa`, `offlineMode`.

## Build (`vite.config.ts`) — o que não mexer

- Dev server na porta **8080**, host `::`, alias `@ → ./src`.
- **`manualChunks` é deliberadamente mínimo** (só `recharts`/`d3-` e `framer-motion`). O comentário em
  `vite.config.ts:189-194` (dentro do `manualChunks`, `:188-202`) registra que separar mais causou o crash de produção
  `Cannot read properties of undefined (reading 'forwardRef')`. **Não ampliar.**
- PWA (`vite-plugin-pwa`) só em produção: `sw.js`, `injectRegister: null` (o registro é manual em
  `src/lib/register-sw.ts`), `NetworkFirst` para navegação HTML e para o Supabase, `CacheFirst` só para
  asset com hash.
- Sentry: plugin de build só carrega com `SENTRY_AUTH_TOKEN` + `SENTRY_ORG` + `SENTRY_PROJECT`; senão
  sourcemap fica `hidden` sem upload. Em runtime, só ativa com `PROD === true` **e** `VITE_SENTRY_DSN`.
- `visualizer` só com `ANALYZE=true` (gera `dist/stats.html`); terser com `drop_console`/`drop_debugger`.
- Budget de bundle em `.size-limit.json` (7 alvos, gzip): index 220 KB, vendor-recharts 170 KB,
  vendor-motion 50 KB, exceljs 270 KB, jspdf 140 KB, html2canvas 55 KB, CSS 80 KB. Bloqueante no `cd.yml`
  e no `qa:all`; **informativo** no `qa.yml`.

## Container e mobile — não são caminho de deploy

- `Dockerfile` (multi-stage node:18-alpine → nginx:1.25-alpine, usuário 1001, healthcheck `/health`)
  **está quebrado**: faz `COPY nginx.conf` (`Dockerfile:43`) e **`nginx.conf` não existe no repo**; além
  disso usa Node 18 enquanto os 3 workflows fixam Node 20. O repo **não declara** o requisito: não há
  `engines` no `package.json` nem `.nvmrc`. Não há `docker-compose*`.
- `Dockerfile.dev` expõe **5173**, mas o Vite deste repo serve em **8080**.
- `capacitor.config.ts` é PoC: `appId: app.lovable.d9a2e2d9...`, `appName: cart-bloom-connect` (nem
  "estoki"), e `server.url` apontando para o sandbox `*.lovableproject.com` com `cleartext: true` e
  `allowMixedContent: true` — é config de hot-reload em device, **não** de app publicável.
