# Auditoria INV#203–INV#212 — verificação no HEAD 37217c6 (2026-11-29)

Reverificação pontual de 10 itens do inventário de scripts/observabilidade descritos em
`docs/qa/01-INVENTARIO.md:620-643`, contra o código real deste checkout (HEAD `37217c6`, 28/11/2026).
Critério "implementado" = defeito corrigido no código; "parcial" = corrigido em parte; "não implementado" =
defeito continua. Evidência sempre `arquivo:linha` lido neste HEAD.

## INV#203 — scripts/create_cadastros_{tables,rls}.sql duplicam a migration 20260520120000

**Status: não implementado.** `scripts/create_cadastros_tables.sql` (5 `CREATE TABLE` num bloco `DO $$`,
sem RLS) e `scripts/create_cadastros_rls.sql` (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY` + `CREATE
POLICY`) continuam fora de `supabase/migrations/`, duplicando o conteúdo de
`supabase/migrations/20260520120000_create_cadastros_tables.sql` (que já traz as mesmas tabelas com RLS
inline). `diff` confirma conteúdo divergente mas redundante. Nenhum commit alcançável neste checkout tocou
esses arquivos desde o corte do clone raso (52b02f6).

## INV#204 — scripts/rls-fix-users.sql e rls-fix-profile-update.sql sem migration equivalente

**Status: não implementado.** As políticas que esses scripts criam
(`profiles_select_authenticated`, `user_roles_select_authenticated`, `profiles_update_self`) não aparecem
em nenhum arquivo de `supabase/migrations/` (`grep -rl` não encontrou nenhum). Os dois `.sql` continuam
soltos em `scripts/`, sem migration correspondente.

## INV#205 — scripts/regras_negocio/publish.sh declaradamente não usado mas registrado como manual

**Status: não implementado.** `scripts/regras_negocio/README.md:21` continua afirmando "**neste repo não é
usado**"; `scripts/automation.config.json:487-488` continua registrando
`"manual": ["sh", "scripts/regras_negocio/publish.sh"]`. A contradição apontada persiste. (Risco maior do
mesmo script — push direto em `main` e caminho de regeneração inexistente — já está descrito em
`docs/qa/03-ACHADOS.md:4098-4106`, F393; não é o que este item cobra.)

## INV#206 — src/utils/logger.ts no-op em produção

**Status: não implementado.** Confirmado por dois mecanismos independentes, ambos ativos:

- `vite.config.ts:166` (`drop_console: true`) remove toda chamada `console.*` do bundle de produção —
  inclui os `console.info`/`console.warn`/`console.error` de `src/utils/logger.ts:31,39,48`.
- `src/utils/logger.ts:51` só reporta ao Sentry via `window.Sentry.captureException`, mas o app inicializa
  o Sentry com o SDK `@sentry/react` (`src/lib/sentry.ts:1,39` `Sentry.init(...)`), que não popula
  `window.Sentry`; nenhuma linha do repo faz `window.Sentry = Sentry`. Logo essa condição é sempre falsa.
  `logger.error` nunca reporta nada em produção, mesmo com `VITE_SENTRY_DSN` configurado.

## INV#207 — src/lib/logger.ts com ZERO importadores

**Status: não implementado.** `grep -rl` por `from ".../lib/logger"` em `src/` não retorna nenhum arquivo
além do próprio `src/lib/logger.ts`. O logger com máscara de PII e correlation id continua morto.

## INV#208 — src/config/environment.ts depende de VITE_APP_ENV, nunca definido fora de .env.example

**Status: parcial.** `VITE_APP_ENV` continua só em `.env.example:9`; não está em `vercel.json`, em nenhum
workflow de `.github/workflows/` nem em outro arquivo de config real — `envConfig.name`
(`src/config/environment.ts:49`) continua caindo no default `"development"` em qualquer build real.
Porém o ponto que isso quebrava foi corrigido: `isProduction()`/`isDevelopment()`
(`src/config/environment.ts:102-103`) agora caem em `import.meta.env.PROD`/`DEV` (o modo real do Vite) além
de `envConfig.name`, pelo commit `4b36eaa` ("fix(error-handler): reporta erros em produção via Sentry
(#200)"). Os consumidores vivos de `isProduction()` (ex.: `src/config/error-handler.ts`) já não dependem
de `VITE_APP_ENV`. Só `envConfig.name`/`features.debugMode` em si (usados por
`src/config/feature-flags.tsx:190`, que só é alcançável pelo _barrel_ morto do INV#212) continuam presos ao
valor nunca definido.

## INV#209 — src/lib/env.ts com ZERO importadores, divergente de config/environment.ts

**Status: não implementado.** `grep -rl` por `from ".../lib/env"` não retorna nenhum arquivo além do
próprio `src/lib/env.ts`. Divergência confirmada: `src/lib/env.ts:11` lê `VITE_GA_ID`, enquanto
`src/config/environment.ts:57` lê `VITE_GA_TRACKING_ID` — nomes de env var diferentes para o mesmo
propósito, e o arquivo continua sem nenhum chamador.

## INV#210 — src/config/error-handler.ts: logError vira função vazia no bundle

**Status: implementado — corrigido pelo commit `4b36eaa`** ("fix(error-handler): reporta erros em produção
via Sentry (#200)"). Antes, `logError` só chamava `console.error`/`logger.error`, inalcançável em produção
pelos mesmos dois motivos do INV#206. Hoje `src/config/error-handler.ts:143-156` sempre chama
`captureException(error, error.context)` (import de `src/lib/sentry.ts:63-69`), que em produção
(`import.meta.env.DEV` falso) chama `Sentry.captureException(...)` de verdade. A cadeia está integrada:
`src/main.tsx:9,12` chama `initSentry()` (que faz `Sentry.init` com o DSN real quando `PROD` e
`VITE_SENTRY_DSN` existem — `src/lib/sentry.ts:31-37`) e `setupGlobalErrorHandler()`
(`src/main.tsx:8,11`) usa `logError` em `window.onerror`/`onunhandledrejection`
(`src/config/error-handler.ts:163-192`).

## INV#211 — src/config/analytics.ts: trackEvent usado por use-export.ts sem destino real

**Status: não implementado (na prática).** O código de `trackEvent`/`flushEvents`
(`src/config/analytics.ts:67-93`) tem dois destinos implementados: Google Analytics via `window.gtag`
(gated por `envConfig.gaTrackingId`, ou seja `VITE_GA_TRACKING_ID`) e um POST para
`${envConfig.apiUrl}/api/analytics/events` (gated por `envConfig.apiUrl`, ou seja `VITE_API_URL`, e
`isProduction()`). Nenhuma das duas variáveis (`VITE_GA_TRACKING_ID`, `VITE_API_URL`) está definida em
`.env.example`, em `vercel.json` ou em qualquer workflow — só existem vazias (`envConfig.apiUrl` cai no
`""` default de `src/config/environment.ts:53`). Com as duas condições falsas, nenhum envio realmente
acontece: o destino existe em código mas não é alcançado em runtime com a configuração atual do repo.

## INV#212 — src/config/index.ts (barrel + initializeApp) morto por transitividade

**Status: não implementado.** Único importador do barrel `src/config/index.ts` é `src/lib/init.ts`
(confirmado por `grep -rl`); `src/lib/init.ts`, por sua vez, não tem nenhum importador em `src/`
(`grep -rl` vazio). A cadeia `config/index.ts -> lib/init.ts -> (nada)` confirma a morte por
transitividade, incluindo `api-client.ts`, `bitrix24-client.ts` e `feature-flags.tsx`, que só são
alcançáveis por esse barrel morto.

---

Método: leitura direta dos arquivos citados neste HEAD (`sed -n`, `grep -rn`, `diff`) e `git log --
<arquivo>` para localizar commit de correção; não foi executado `npm run build`, script de escrita, nem
acesso a banco de produção.
