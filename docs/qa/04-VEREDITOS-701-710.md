# Veredito "advogado da implementação" — F312 a F321 (idx 701–710)

Checkout: HEAD `37217c6` (main, 28/11/2026). Verificação estática nesta sessão — sem `npm run build`,
sem acesso a produção. Tentei derrubar cada status proposto (parcial/não implementado); nenhum caiu.

## idx 701 — F312 (bottom nav cobre o fim do conteúdo no mobile)

**Veredito: mantido — não implementado.**

- `src/components/layout/AppLayout.tsx:97-104` — `<main>` continua só com
  `relative z-10 flex-1 overflow-x-hidden transition-all duration-300 ease-in-out focus:outline-hidden`
  - `mainPadding`; sem `padding-bottom`.
- `src/components/layout/AppLayout.tsx:65` — `mainPadding = sidebarCollapsed ? "lg:pl-[70px]" : "lg:pl-[280px]"` (só horizontal).
- `src/components/organisms/layout/MobileNavigation.tsx:81,85` — nav `fixed right-0 bottom-0 left-0 z-40 ... pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden`, conteúdo `h-16`.
- Lacunas: correção sugerida (pb no `<main>` do AppLayout) não aplicada; compensação continua resolvida página a página (não no layout).

## idx 702 — F313 (move_stock não cobre devolução/ajuste)

**Veredito: mantido — não implementado.**

- RPC vigente: `supabase/migrations/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql:186-200` —
  `IF p_tipo_evento IN ('saida_transporte','separacao') ... ELSIF p_tipo_evento IN ('recebimento_nf') ...`
  sem ramo para `'devolucao'`/`'ajuste_estoque'` e sem `ELSE RAISE EXCEPTION`.
- Mesmo arquivo, linha 183: `UPDATE public.posicoes_estoque SET status = 'ocupado' ...` sem checar `'bloqueado'`.
- Confirmado que é a versão corrente: `grep -rl move_stock supabase/migrations/*.sql` mostra que as duas
  migrations mais recentes que citam a função (`20261124120000_SEC_revoke_anon_execute.sql`,
  `20261128100000_WMS_estoque_posicao_chave_upsert.sql`) só tocam GRANT/REVOKE e a constraint de
  `estoque_posicao`, sem `CREATE OR REPLACE FUNCTION public.move_stock` — a última a redefinir o corpo é
  a de 20260619152035 (confirmado com `grep -rl "CREATE OR REPLACE FUNCTION public.move_stock"`).
- Lacunas: `'devolucao'`/`'ajuste_estoque'` continuam fora da lista; sem guarda para evento não mapeado;
  destino `'bloqueado'` ainda é sobrescrito para `'ocupado'` silenciosamente.

## idx 703 — F314 (Dockerfile não constrói)

**Veredito: mantido — não implementado.**

- `Dockerfile:5` `FROM node:18-alpine AS deps`; `Dockerfile:13` `FROM node:18-alpine AS builder` (CI real
  usa Node 22/24, ver idx 709).
- `Dockerfile:10` `RUN npm ci --only=production`; `Dockerfile:31` `RUN npm run build` no estágio builder,
  que só tem deps de produção (vite/typescript são devDependencies).
- `Dockerfile:43` `COPY nginx.conf /etc/nginx/nginx.conf`; `nginx.conf` não existe na raiz (`ls nginx.conf`
  → No such file or directory).
- `grep -rl Dockerfile .github/workflows/` → nenhum arquivo: nenhum workflow o referencia.
- Lacunas: nenhuma das 3 correções sugeridas foi aplicada.

## idx 704 — F315 (16 services sem consumidor)

**Veredito: mantido — não implementado.**

- `src/services/` tem hoje 25 arquivos (não 24). Grep por consumidor fora do próprio arquivo/índice/testes
  confirma 0 ocorrências para os 16 do achado original: abcService, alertService, analyticsService,
  backupService, barcodeService, batchService, categoryService, customerService, gamificacaoService,
  locationService, lotService, notificacaoService, relatorioService, stockService, supplierService,
  warehouseService.
- Vivos (consumidor real): `inventoryService` → `src/features/inventory/hooks/useEstoque.ts`;
  `movimentacaoService` → `src/hooks/useMovimentacoes.ts`; `productService` → `src/hooks/useProdutos.ts`;
  `qualityService` → `src/features/quality/hooks/useTriagens.ts`; `receivingService` →
  `src/features/receiving/hooks/useRecebimentos.ts`; `authService` → `src/contexts/AuthContext.tsx`;
  `orderService` → `src/pages/orders/OrderDetailPage.tsx` e `OrdersPage.tsx`; `auditService` → 3
  consumidores (`DashboardActivityFeed.tsx`, `useAuditLog.ts`, `AuditLogPage.tsx`).
- Novo desde o achado original: `fornecedorScoreService.ts` — vivo, com consumidor em
  `src/hooks/useFornecedores.ts` e `src/pages/FornecedoresAvancado.tsx`; não afeta a correção do achado,
  só desatualiza o denominador original (24→25).
- Lacunas: nenhum dos 16 services mortos foi removido.

## idx 705 — F316 (quatro docs com números divergentes)

**Veredito: mantido — não implementado** (com uma correção de evidência, ver nota).

- Edge functions: real = 249 diretórios / 247 `index.ts` (`find supabase/functions -mindepth 2 -maxdepth 2
-name index.ts | wc -l` = 247; dirs exceto `_shared` = 248, + `_shared` = 249). `AGENTS.md:102` e
  `docs/agentes/mapa-repo.md:33` ainda dizem "248 funções"; `README.md:11` ainda diz "245". _Nota de
  precisão_: `docs/agentes/edge-functions.md:7` na verdade diz "**248 diretórios**: **246 funções**", não
  "248 funções" como a evidência original citava — mas esse número também está errado frente ao real
  (249/247), então o achado (docs divergentes e não corrigidos) se mantém.
- Migrations: real = 209 arquivos (`ls supabase/migrations/*.sql | wc -l`), última
  `20261130130000_UI_setor_conserto.sql`. `AGENTS.md:91` ainda diz "163 hoje"; `docs/agentes/banco.md:39`
  ainda diz "163 arquivos".
- Páginas: real = 92 `.tsx` em `src/pages` (`find src/pages -name '*.tsx' | wc -l`).
  `docs/agentes/mapa-repo.md:24` ainda diz "108 arquivos: 53 na raiz + 25 subpastas"; `ESTADO_ATUAL.md:37`
  ainda diz "76 arquivos".
- i18n baseline: `.i18n-hardcoded-baseline.json` → `"total": 1578`. `AGENTS.md:141` ainda diz "739
  ocorrências".
- Testes unitários: real = 84 arquivos `*.test.ts(x)` em `src/` (`find src -name "*.test.ts" -o -name
"*.test.tsx" | wc -l`). `docs/agentes/mapa-repo.md:54` ainda diz "14 arquivos".
- `_shared/`: real = 30 arquivos (`ls supabase/functions/_shared | wc -l`). `docs/agentes/edge-functions.md:68`
  e `docs/agentes/mapa-repo.md:33` ainda dizem "(20 arquivos)".
- Lacunas: nenhum dos quatro documentos foi corrigido ou apontado para fonte única; divergência aumentou
  desde o achado original; nenhum guard dinâmico de contagem foi acrescentado.

## idx 706 — F317 (âncoras erradas para a regra do manualChunks)

**Veredito: mantido — não implementado.**

- `vite.config.ts:176` `manualChunks(id: string) {`; comentário do crash `forwardRef` em `vite.config.ts:181`
  (bloco real 170-189 nesta revisão).
- `vite.config.ts:59` `port: 8080,`; a linha 40 é `aliasSupabaseEnv({ ...loadEnv(mode, process.cwd(), "")
, ...process.env })` — não a porta.
- `AGENTS.md:127` ainda cita `vite.config.ts:189-194` para o comentário manualChunks/forwardRef;
  `AGENTS.md:119` ainda cita `vite.config.ts:40` para a porta 8080.
- `docs/agentes/deploy.md:82` repete a mesma âncora errada (`vite.config.ts:189-194`/`:188-202`).
- Lacunas: nenhuma reancoragem foi feita em `AGENTS.md` nem em `deploy.md`.

## idx 707 — F318 (deploy.md nega vercel.json que existe)

**Veredito: mantido — não implementado.**

- `vercel.json` (raiz, 189 B) presente: `{"framework":"vite","buildCommand":"npm run build",
"outputDirectory":"dist","installCommand":"npm ci","rewrites":[{"source":"/(.*)",
"destination":"/index.html"}]}`.
- `docs/agentes/deploy.md:24` ainda diz "Não há `vercel.json` nem `netlify.toml` no repo." (a parte sobre
  `netlify.toml` inexistente está correta — confirmado `ls netlify.toml` falha).
- Lacunas: a linha falsa sobre vercel.json não foi corrigida.

## idx 708 — F319 (guard de env não documentado)

**Veredito: mantido — não implementado.**

- `vite.config.ts:46-54` — guard continua: `if (command === "build" && (!process.env.VITE_SUPABASE_URL ||
!process.env.VITE_SUPABASE_ANON_KEY)) throw new Error("[ESTOKI] Build sem as envs do Supabase...")`.
- `AGENTS.md:116-121` ("Stack e comandos") não menciona o guard nem a exigência de env para `build`/`qa:all`.
- `docs/agentes/deploy.md:78-92` ("Build (vite.config.ts) — o que não mexer") detalha manualChunks, PWA,
  Sentry, visualizer e size-limit, mas não cita o guard de env.
- Lacunas: nenhuma linha foi acrescentada em `AGENTS.md` ou `mapa-repo.md`. Verificação estática (código do
  guard lido); não executei `npm run build` nesta sessão (fora do escopo autorizado: não rodar scripts que
  gravem no repo / fora do pedido).

## idx 709 — F320 (docs dizem Node 20, workflows fixam 22/24)

**Veredito: mantido — não implementado.**

- `grep -rn node-version .github/workflows/`: Node 22 em 13 workflows (`ci.yml:21,64`; `qa.yml:24`;
  `cd.yml:31`; `e2e-real.yml:24`; `edges-guarda-cron.yml:61`; `db-manifesto.yml:45`;
  `edges-produtos-sync.yml:75`; `contexto.yml:100`; `tipos-supabase.yml:43`; `inventario-estado.yml:37`;
  `deploy-functions.yml:54`; `migrations-producao.yml:45`) e Node 24 em `automation-local.yml:35`.
- `AGENTS.md:118` ainda diz "**Node 20+**, `npm ci` no CI".
- `docs/agentes/github-ci.md:81` ainda diz "O CI usa `npm ci` com `cache: npm` e Node **20**".
- `docs/agentes/deploy.md:98` ainda compara Dockerfile (Node 18) com "os 3 workflows fixam Node 20".
- `Dockerfile:5,13` ainda `node:18-alpine`; `package.json` não declara `engines`; `.nvmrc` ausente
  (confirmado `ls .nvmrc` falha).
- Lacunas: nenhum dos três docs foi corrigido para Node 22/24; `engines.node` continua não declarado.

## idx 710 — F321 (metrics tratado como endpoint em operação, sem aviso de deploy)

**Veredito: mantido — não implementado.**

- `AGENTS.md:108-109` ainda diz "`/functions/v1/metrics` exige `Bearer METRICS_TOKEN` ou JWT `admin`;
  painel `/admin/saude-backend`" — sem ressalva sobre não estar deployada.
- `docs/agentes/edge-functions.md:101-103` idêntico, sem a ressalva.
- `README.md:84` ainda fala do "Prometheus endpoint ... documented" sem status de deploy.
- `src/routes/adminRoutes.tsx` carrega `path="admin/saude-backend"` normalmente (rota ativa na UI).
- `supabase/functions/metrics/index.ts` existe (fonte); nenhum arquivo documenta que não está no ar.
- Lacunas: nenhum dos três docs foi editado para distinguir "contrato de fonte" de "estado publicado";
  não há como confirmar nesta sessão se a function está de fato deployada hoje (sem acesso a produção) —
  mas a ausência de edição nos docs já configura o achado como não corrigido.

## Resumo

10/10 mantidos como **não implementado**. Nenhuma das correções sugeridas em F312–F321 foi aplicada no
HEAD `37217c6`.
