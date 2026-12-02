# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — modulos-nao-cobertos

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 1                  | 3        | 9          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F059. F059 — logger da aplicação compila para no-op em produção

- **Fonte:** `docs/qa/03-ACHADOS.md:625` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - drop_console:true continua removendo console.warn/console.error de src/utils/logger.ts no build de produção
  - window.Sentry nunca é populado (src/lib/sentry.ts usa só o Sentry importado, não expõe window.Sentry), então o branch de report do logger.error() nunca executa
  - logger.ts não foi substituído pelo src/lib/logger.ts com mascaramento de PII
- **Evidência no HEAD:**
  - src/config/environment.ts:101-102 — comentário 'mesmo que VITE_APP_ENV não esteja definido (é o que derrubava o reporte de erro em prod)' + `isProduction = () => envConfig.name === "production" \|\| import.meta.env.PROD` — corrige a causa raiz 1 (isDev deixa de ser sempre true no build de produção)
  - vite.config.ts:166 — `drop_console: true` AINDA presente no terserOptions.compress; a linha 168 (`pure_funcs: ["console.log","console.debug","console.info"]`) é redundante porque drop_console já remove todo `console.*`, incluindo warn/error — causa raiz 2 não corrigida
  - src/utils/logger.ts:50-56 — `error()` continua testando `if (window.Sentry)` antes de reportar; `grep -n 'window.Sentry' src` só encontra essas linhas, dentro do próprio logger — causa raiz 3 não corrigida

### F217. F217 — VITE_APP_ENV ainda nunca definida; isProduction() foi corrigido mas envConfig.name não

- **Fonte:** `docs/qa/03-ACHADOS.md:2276` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - env/envConfig.name em loadEnvConfig ainda não reflete produção real
  - feature-flags.tsx ainda serve o conjunto de flags de development em build de produção
  - cacheExpiry ainda fica em 5min em produção em vez de 15min
- **Evidência no HEAD:**
  - src/config/environment.ts:97-98 — `isProduction = () => envConfig.name === "production" \|\| import.meta.env.PROD` (antes dependia só de envConfig.name/VITE_APP_ENV); comentário na linha 100-101 confirma a correção
  - git log -- environment.ts → 4b36eaa 'fix(error-handler): reporta erros em produção via Sentry (#200)' é o commit que adicionou o fallback `import.meta.env.PROD`
  - Consumidores de isProduction() (src/utils/logger.ts:21,33,50; src/config/error-handler.ts:183,187; src/config/analytics.ts:87,132; src/config/feature-flags.tsx:241) agora recebem o valor correto em build de produção — logger e Sentry deixam de ficar silenciosos

### F218. F218 — Pipeline de analytics continua sem destino funcional

- **Fonte:** `docs/qa/03-ACHADOS.md:2286` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - decidir destino (GA4 real via initAnalytics, ou tabela Supabase) e ligar
  - mover eventQueue = [] para depois do envio bem-sucedido
- **Evidência no HEAD:**
  - src/config/analytics.ts:66-68 — flushEvents ainda faz `eventQueue=[]` antes de tentar enviar (eventsToSend copiado, depois fila zerada, só depois o try)
  - `grep -rn 'lib/analytics' src` → nenhum importador de src/lib/analytics.ts fora dele mesmo: initAnalytics() continua nunca chamado, window.gtag nunca é criado
  - src/config/analytics.ts:87 `if (envConfig.apiUrl && isProduction())` — isProduction() já foi corrigido (achado 606), mas `envConfig.apiUrl` continua vazio (VITE_API_URL não definido em .env.example), então o branch do backend próprio continua morto na prática

### F219. F219 — Web Vitals ainda enviados para /api/vitals inexistente, engolido pelo rewrite da Vercel

- **Fonte:** `docs/qa/03-ACHADOS.md:2296` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - trocar destino por edge function do Supabase (ex.: /functions/v1/metrics) ou gravação em tabela com RLS
- **Evidência no HEAD:**
  - src/lib/web-vitals.ts:171-186 — `navigator.sendBeacon("/api/vitals", ...)` dentro de try/catch vazio, inalterado
  - `ls api` e `ls supabase/functions \| grep -i vital` → nenhum destino existe
  - vercel.json:6 — `"rewrites":[{"source":"/(.*)","destination":"/index.html"}]` continua catch-all, sem exceção para /api/*

### F220. F220 — 68 arquivos mortos continuam, incluindo src/guards/, src/hoc/ e src/middleware/ 100% sem consumidor

- **Fonte:** `docs/qa/03-ACHADOS.md:2306` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Remover ou plugar src/guards/, src/hoc/, src/middleware/, src/lib/init.ts e os stubs vazios de src/lib/
- **Evidência no HEAD:**
  - src/guards/{AuthGuard,RoleGuard,PermissionGuard,index}.tsx/.ts e src/hoc/{withAuth,withLoading,withErrorHandler,withAnalytics,index}.tsx/.ts e src/middleware/index.ts continuam presentes no checkout
  - `grep -rn 'AuthGuard\|RoleGuard\|PermissionGuard\|AdminGuard\|SupervisorGuard\|OperatorGuard' src tests \| grep -v src/guards/` → vazio; mesmo padrão vazio para withAuth/withLoading/withErrorHandler/withAnalytics fora de src/hoc/ e para authMiddleware/adminMiddleware fora de src/middleware/
  - `grep -rn 'from "@/guards"\|from "@/hoc"\|from "@/middleware"' src` → vazio: nenhum barrel importado

### F221. F221 — Máquina de estados do WMS (state-machines.ts) sem nenhum consumidor

- **Fonte:** `docs/qa/03-ACHADOS.md:2316` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos 4 pontos de update de status chama assertTransition/canTransition
  - Nenhum trigger BEFORE UPDATE no banco cobrindo a regra
- **Evidência no HEAD:**
  - grep -rln 'state-machines\|canTransition\|assertTransition\|getNextStatuses\|isTerminal' src supabase -> só src/lib/state-machines.ts (142 linhas), zero chamadores
  - src/hooks/useQualityControl.ts:49 `await supabase.from("lotes").update({ status: "divergencia" })` sem checar transição
  - src/hooks/useTarefas.ts:40-42 `.update({ status: "concluida" })` direto

### F360. F360 — Três implementações de feature flags, nenhuma ligada

- **Fonte:** `docs/qa/03-ACHADOS.md:3771` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - as três implementações antigas não foram consolidadas/apagadas
  - a nova 4ª implementação (tabela + admin) tem persistência real mas nenhum código de produto lê featureFlags.isEnabled() para de fato ligar/desligar uma funcionalidade — o propósito original (trocar comportamento sem deploy) ainda não é alcançado ponta a ponta
- **Evidência no HEAD:**
  - src/config/feature-flags.tsx, src/lib/featureFlags.ts e src/hooks/useFeatureFlag.ts continuam todos existindo; useFeatureFlag.ts ainda é o stub de 7 linhas com `const flags: Record<string, boolean> = {}` (conteúdo idêntico ao achado)
  - NOVO: supabase/migrations/20261130090000_FLAGS_feature_flags.sql cria tabela feature_flags; src/pages/admin/FeatureFlagsPage.tsx (roteada em src/routes/adminRoutes.tsx:22,164) usa src/lib/featureFlags.ts (featureFlags.isEnabled, linha 107) com UI de admin — commit 82528aa 'feat: painel de funcionalidades (feature flags) com tabela, RLS e tela admin (#350)'
  - grep -rn "featureFlags\." src/ fora de lib/featureFlags.ts e FeatureFlagsPage.tsx → nenhum resultado: nenhuma outra tela/feature consulta featureFlags.isEnabled para se ligar/desligar

### F361. F361 — Duas configurações de ambiente divergentes e .env.example que não corresponde ao código

- **Fonte:** `docs/qa/03-ACHADOS.md:3781` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - src/lib/env.ts ainda não foi apagado
  - .env.example ainda lista nomes que o código não lê (VITE_BITRIX) e nomes duplicados/divergentes (VITE_GA_ID vs VITE_GA_TRACKING_ID)
  - validateConfig() ainda não avisa fora da guarda de produção
- **Evidência no HEAD:**
  - src/config/environment.ts:49 lê VITE_APP_ENV; src/lib/env.ts:3-11 lê isDev/isProd via import.meta.env.DEV/PROD — dois módulos de ambiente coexistem, nenhum importa o outro
  - grep -rn "lib/env'" src: 0 importadores de src/lib/env.ts (confirma módulo morto)
  - .env.example:21-22 lista VITE_GA_ID="" e VITE_GA_TRACKING_ID=""; src/config/environment.ts:57 lê VITE_GA_TRACKING_ID, src/lib/analytics.ts:4 lê VITE_GA_ID — nomes divergentes continuam

### F362. F362 — src/lib/sanitize.ts morto; cada ponto de HTML dinâmico reimplementa sanitização

- **Fonte:** `docs/qa/03-ACHADOS.md:3791` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - MarkdownEditor.tsx não foi migrado para usar sanitizeHTML de src/lib/sanitize.ts
  - as 5 implementações de impressão não foram unificadas em usePrint.ts
  - src/lib/sanitize.ts continua sem consumidor
- **Evidência no HEAD:**
  - grep -rln "lib/sanitize" src: nenhum resultado — zero importadores de src/lib/sanitize.ts
  - src/components/forms/MarkdownEditor.tsx:2 importa DOMPurify direto; linhas 22-25 definem allowlist própria (ALLOWED_TAGS/ALLOWED_ATTR), diferente da de sanitize.ts
  - src/lib/print.ts, src/lib/export.ts, src/hooks/usePrint.ts, src/hooks/use-export.ts, src/components/print/PrintButton.tsx ainda existem (ls confirmado), as 5 cópias de impressão não foram consolidadas

### F363. F363 — Duplicação sistemática src/lib/ vs src/utils/; validação de CPF/CNPJ inline em componente

- **Fonte:** `docs/qa/03-ACHADOS.md:3801` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - fronteira lib/ vs utils/ não foi decidida; duplicados não foram consolidados
  - CPFInput/CNPJInput ainda não importam de um módulo único de validação
- **Evidência no HEAD:**
  - src/lib/validators.ts, src/lib/security.ts, src/utils/validators.ts, src/lib/a11y.ts, src/utils/accessibility.ts, src/utils/formatters.ts todos presentes (ls confirmado)
  - grep -rln "lib/validators" src: 0 importadores (ainda morto)
  - grep -rln "utils/formatters" src: 0 importadores (ainda morto)

### F364. F364 — src/plugins/ é esqueleto sem integração com o host

- **Fonte:** `docs/qa/03-ACHADOS.md:3811` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - setContextFactory nunca é chamado fora de registry.ts
  - nenhuma rota/nav monta a partir de plugins ativos
  - tabela plugins_instalados com RLS não foi criada
- **Evidência no HEAD:**
  - ls src/plugins/: **tests**, example-plugin.ts, registry.ts, sdk.ts — mesmos 4 arquivos do achado
  - grep -rn "plugins/registry\|plugins/sdk\|plugins/example\|pluginRegistry\|registerPlugin\|setContextFactory" src tests (excluindo src/plugins/): 0 resultados — nenhum chamador fora do próprio diretório
  - grep -rln "plugins_instalados" supabase/migrations: nenhum resultado — tabela ainda não existe

### F420. F420 — src/constants/app.ts define papéis de usuário que não existem no banco

- **Fonte:** `docs/qa/03-ACHADOS.md:4391` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - USER_ROLES/api.ts/routes.ts não foram apagados nem corrigidos; armadilha para agente futuro continua ativa
- **Evidência no HEAD:**
  - src/constants/app.ts:31-36 — USER_ROLES ainda = { ADMIN: 'admin', MANAGER: 'manager', OPERATOR: 'operator', VIEWER: 'viewer' }
  - supabase/migrations/20251216141003_be18c84e-38e4-4274-bec8-f15d12e7fefe.sql:2 — CREATE TYPE public.app_role AS ENUM ('operador', 'supervisor', 'admin') — mesmo enum real, sem 'manager/operator/viewer' e sem 'supervisor' nas constantes
  - src/utils/role.ts:1 — AppRoleValue continua 'operador'\|'supervisor'\|'admin', é a fonte de verdade usada de fato
