# Deploy, hospedagem e build — referência para agentes

Ler quando for confirmar um deploy, mexer em env var de hospedagem, domínio, PWA ou budget de bundle.

## Onde o front roda — estado real (verificado nesta sessão)

| O que                        | Valor                                                                                                                                                                                                                         |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hospedagem declarada no CI   | **Vercel** — `cd.yml` não cita mais Lovable: `grep -n lovable .github/workflows/cd.yml` não devolve nada (02/12/2026)                                                                                                         |
| URL de produção no CI        | `https://estoki-v2.vercel.app` (`cd.yml:90`, no `environment: name: production` de `:88-90`; smoke em `:113-115`)                                                                                                             |
| URL de staging no CI         | a mesma `https://estoki-v2.vercel.app` (`cd.yml:51`, no `environment: name: staging` de `:49-51`; smoke em `:74-79`) — o CI não tem mais host de staging separado                                                             |
| Projetos Vercel              | **um** no team `promo-brindes-2027` (`team_MhzzrRgj5WOTw9VgJ1lmV9HD`): `estoki-v2` (`prj_ieFhclSWA3KUvArgWbzHYBkx2Nd8`). O `estoki-main` foi escolhido para sair pelo dono em 04/12/2026 — ver decisão abaixo                 |
| Domínios do projeto Vercel   | `estoki-v2-juca1.vercel.app`, `estoki-v2-git-main-juca1.vercel.app`                                                                                                                                                           |
| Último deploy na Vercel      | Medição antiga (`BLOCKED`/`live: false`, PR #61) **vencida**: em 02/12/2026 os dois projetos entregaram preview `Ready` para a PR #490. Estado por API da Vercel não foi relido nesta sessão (sem token) — **NÃO VERIFICADO** |
| `homepage` do repo no GitHub | `https://estoki-v2.vercel.app` — **não** consta nos domínios do projeto                                                                                                                                                       |
| Proteção na Vercel           | `ssoProtection: all_except_custom_domains` (preview exige login no time)                                                                                                                                                      |

**A contradição com o Lovable acabou no CI:** `cd.yml` aponta só para `estoki-v2.vercel.app`
(conferido em 02/12/2026). O que **sobra** é a duplicidade dentro da Vercel — e nenhuma das URLs pôde
ser testada por HTTP nesta sessão (a rede do container não alcança `*.vercel.app`), então **qual
endereço está servindo produção hoje continua NÃO VERIFICADO**. Antes de dizer "deploy confirmado",
abra a URL e cite o que viu. Decidir qual endereço é o oficial é decisão do dono.

### ✅ Decidido (04/12/2026) — um projeto Vercel só: `estoki-v2`

Até 04/12/2026 **dois** projetos do team `promo-brindes-2027` faziam build de todo commit (medido na PR #490 e pela
API da Vercel): `estoki-v2` (`prj_ieFhclSWA3KUvArgWbzHYBkx2Nd8`, 34 envs, o único citado no `cd.yml`)
e `estoki-main` (`prj_KtmFle4Fzip6JdBYGtiDN8ajAUEg`, 2 envs, sem domínio próprio). Toda PR construía
duas vezes e recebia dois pares de checks da Vercel.

**O dono escolheu `estoki-v2` como oficial** e aprovou apagar o `estoki-main`. A cópia da configuração
do projeto apagado está fora do repo (`~/projetos/_docs/vercel/arquivo-20261204/` na máquina do dono).
`https://estoki-main.vercel.app` saiu da allowlist de CORS (`supabase/functions/_shared/cors.ts`) e
`cors_test.ts` trava a volta: depois de apagado, o subdomínio `*.vercel.app` fica livre para qualquer
conta da Vercel e não pode seguir como origem confiável. Se aparecer um segundo projeto Vercel ligado a
este repo, é duplicidade de novo — avise o dono, não trate como produção.

### ✅ Verificado (13/12/2026) — produção está no HEAD da `main`

- `https://estoki-v2.vercel.app/` responde **200** e serve o mesmo **conjunto** de chunks do build do CI
  do commit `3dddeed71`: `sw.js` de produção e `sw.js` do artefato `dist-3dddeed71…` têm **260** nomes de
  chunk cada e a diferença simétrica é **vazia**.
- Hashes diferentes entre o build do Actions e o da Vercel **não** indicam código diferente: os valores de
  `VITE_*` não são iguais nos dois lados, então o conteúdo muda e o hash muda. Comparar por hash gera falso
  alarme de "produção defasada"; comparar por **nome de chunk** não.
- **Como repetir sem token da Vercel:** `gh run download <run do cd.yml> -D /tmp/b` → ler
  `dist-<sha>/sw.js`; baixar `https://estoki-v2.vercel.app/sw.js`; dos dois lados remover o hash com
  `-[A-Za-z0-9_-]{8}\.js` e comparar as listas. Diferença simétrica vazia = produção é aquele build.
- `https://estoki-main.vercel.app` responde **404** — o projeto saiu, como decidido em 04/12/2026.
- O check `Vercel` de uma PR **só de docs** chega `Canceled by Ignored Build Step`; é o Ignored Build Step
  da Vercel pulando um diff sem código, não falha de deploy.
- Em 13/12/2026 os commits `edb8f132`, `0dc1208b` e `b3b30ca8` (13:16–13:18) trouxeram
  `Canceled from the Vercel Dashboard` e o commit seguinte voltou a `Deployment has completed` — não era
  cota nem billing, era cancelamento pelo painel.
- `VERCEL_TOKEN` está **ausente**, confirmado no log do run `49140489242` (`VERCEL_TOKEN:` vazio →
  `::warning::VERCEL_TOKEN ausente`). Por isso o dispatch `environment=production` do `cd.yml` só faz
  smoke test em `https://estoki-v2.vercel.app` e cria a tag `release-*`; quem publica é a integração Git.

**Há `vercel.json` na raiz**, desde os PRs #92 e #102 — a afirmação anterior, de que não existia, não
vale mais: `framework: vite`, `buildCommand`, `outputDirectory: dist`, `installCommand: npm ci`, o
rewrite de SPA `/(.*)` → `/index.html`, headers de segurança (HSTS, CSP `frame-ancestors 'none'`, ...) e
`git.deploymentEnabled.contexto: false` (o workflow `contexto.yml` commita inventário e não pode gerar
build). Não há `netlify.toml`, e o script
`deploy:preview` que chamava `netlify deploy` já saiu do `package.json` (`grep -n netlify package.json`
não devolve nada, 02/12/2026).

**CSP:** a fonte é o header `Content-Security-Policy` do `vercel.json`. O build copia a mesma política
para um `<meta>` no `index.html` (`cspMetaPlugin`, `vite.config.ts`; o dev server fica sem) e o
`nginx.conf` repete o texto (`src/test/headers-seguranca.test.ts` trava a igualdade). Host novo de imagem,
fonte, estilo ou script entra **também no `connect-src`**: o service worker (`sw-extra.js`) refaz todo GET
com `fetch()`. Não há `'unsafe-eval'` nem `'unsafe-inline'` em script; o zod roda `jitless` (`src/lib/zodSemEval.ts`).
O único script inline é o do `public/offline.html`, liberado por hash `sha256` (mudou o script → mudar o hash
no `vercel.json` e no `nginx.conf`; o mesmo teste cobra).
`VITE_GA_ID` sozinho não basta: o Google Analytics não está liberado na política.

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
  `promo-brindes-2027`) e rodar `gh secret set VERCEL_TOKEN --repo adm01-debug/Estoki_V2`. Um token de login OAuth da
  CLI (`vca_*`, expira em ~1h) **não serve**.
- **Rollback** está documentado como comentário no fim do `cd.yml`: re-rodar o dispatch apontando para a
  tag boa anterior; a hospedagem republica aquele bundle; exige registro em `CHANGELOG.md`.
- **Edge functions não têm deploy automático.** Os workflows que rodam `supabase functions deploy`
  (ex.: `deploy-functions.yml`) só disparam por `workflow_dispatch` — ver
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
- **`npm run build` falha sem `.env`** (ou sem os secrets no workflow): `vite.config.ts:100-108` lança
  `[ESTOKI] Build sem as envs do Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)` quando falta
  qualquer uma das duas. Antes esse erro virava bundle quebrado com `pageerror` silencioso; o guard
  transformou em falha de build. `npm run dev` também precisa delas (o `createClient` de
  `src/integrations/supabase/client.ts:5-21` lança no load).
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
- **`manualChunks` é deliberadamente mínimo** (só `framer-motion`). O comentário dentro do `manualChunks`
  em `vite.config.ts` registra que separar mais causou o crash de produção
  `Cannot read properties of undefined (reading 'forwardRef')`. **Não ampliar.**
  `recharts` não volta para lá: o chunk manual levava o ReactDOM junto e punha todo o recharts na
  primeira carga (F069). O Rollup o separa sozinho em `generateCategoricalChart-*.js`, fora da carga
  inicial (o prefetch ocioso de `src/lib/prefetch.ts` ainda o baixa em seguida, até no login); o mesmo
  nome está em `workbox.globIgnores` e em `.size-limit.json`.
- PWA (`vite-plugin-pwa`) só em produção: `sw.js`, `injectRegister: null` (o registro é manual em
  `src/lib/register-sw.ts`), `NetworkFirst` para navegação HTML e para o Supabase, `CacheFirst` só para
  asset com hash.
- Sentry: plugin de build só carrega com `SENTRY_AUTH_TOKEN` + `SENTRY_ORG` + `SENTRY_PROJECT`; senão
  sourcemap fica `hidden` sem upload. Em runtime, só ativa com `PROD === true` **e** `VITE_SENTRY_DSN`.
- `visualizer` só com `ANALYZE=true` (gera `dist/stats.html`); terser com `drop_console`/`drop_debugger`.
- Budget de bundle em `.size-limit.json` (7 alvos, gzip): entry 305 KB, recharts (lazy) 110 KB,
  vendor-motion 50 KB, exceljs 270 KB, jspdf 140 KB, html2canvas 55 KB, CSS 80 KB. Bloqueante no `cd.yml`,
  no `qa:all` e no gate final do `qa.yml`.

## Container e mobile — não são caminho de deploy

- `Dockerfile` (multi-stage node:18-alpine → nginx:1.25-alpine, usuário 1001, healthcheck `/health`)
  **está quebrado**: faz `COPY nginx.conf` (`Dockerfile:43`) e **`nginx.conf` não existe no repo**; além
  disso usa Node 18 enquanto os workflows fixam Node 22 (`package.json` já declara
  `engines.node: >=22`; não há `.nvmrc`). Não há `docker-compose*`.
- `Dockerfile.dev` expõe **5173**, mas o Vite deste repo serve em **8080**.
- `capacitor.config.ts` é PoC: `appId: app.lovable.d9a2e2d9...`, `appName: cart-bloom-connect` (nem
  "estoki"), e `server.url` apontando para o sandbox `*.lovableproject.com` com `cleartext: true` e
  `allowMixedContent: true` — é config de hot-reload em device, **não** de app publicável.
