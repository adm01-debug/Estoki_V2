# Auditoria de mudança de status — commit 1412962 → HEAD 37217c6 (2026-11-29)

Reconfirmação estática de 10 itens de `rv_imp.json` marcados como "mudou de status" entre o commit
`1412962` e o HEAD `37217c6`. Cada afirmação cita arquivo:linha lido neste checkout; aplicação efetiva
em produção (GRANT/RLS rodado, cron disparando, deploy) fica fora do alcance de uma leitura estática.

## idx 331 — refresh_dashboard_materialized_views restrita e com guard admin

**Veredito: implementado** (mantido; melhorou).

- `supabase/migrations/20260723162825_...sql:78,89,122-123` — função `SECURITY DEFINER`, guarda
  `has_role(auth.uid(),'admin')` e `REVOKE ALL ... FROM PUBLIC` / `GRANT EXECUTE ... TO authenticated`.
- `supabase/migrations/20260726161907_d9e2dad7-....sql:22-23` — reforça com
  `REVOKE ALL ... FROM PUBLIC, anon` / `GRANT EXECUTE ... TO authenticated, service_role`.
- `src/pages/admin/ObservabilidadePage.tsx:129-139` — `useMutation` chama
  `supabase.rpc("refresh_dashboard_materialized_views")`, com `onSuccess`/`onError` tratados (toast).
- `src/pages/admin/ObservabilidadePage.tsx:250-252` — botão "Recalcular agora" chama
  `refresh.mutate()`, com `disabled={refresh.isPending}` — fecha a lacuna antiga de "sem chamador".

Lacuna: aplicação efetiva do GRANT/REVOKE em produção continua NÃO VERIFICADO (estático).

## idx 358 — npm run inventario:banco

**Veredito: implementado** (mantido; melhorou).

- `package.json:54` — `"inventario:banco": "node scripts/inventario/gerar-banco.mjs"`.
- `.github/workflows/inventario-estado.yml:13` — cron `23 10 * * 1` roda o gerador semanalmente.
- `inventario/estado/banco.json` existe no HEAD (59.860 bytes, conteúdo real com `alertas` como
  `funcao_definer_sem_guarda`, `cron_sem_execucao`, `objeto_citado_sem_banco`); não existia em `1412962`
  (`git show 1412962:inventario/estado/banco.json` → `fatal: path ... exists on disk, but not in
  '1412962'`).
- `git log --oneline -- inventario/estado/banco.json` → `5a77f89 chore(estado): atualiza inventario do
  estado real (#357)` confirma o merge que criou o arquivo.

Lacuna: sucesso do cron semanal em produção (depende de secret `SUPABASE_MANAGEMENT_TOKEN`) continua
NÃO VERIFICADO.

## idx 373 — src/features módulos de domínio (analytics, inventory, picking, quality, shipping)

**Veredito: implementado** (mantido; melhorou — com ressalva já listada nas lacunas).

- `ls src/features` → `analytics, dashboard, inventory, multiWarehouse, picking, quality, receiving,
  shipping`.
- `src/features/quality/` agora tem `services/` (`components, hooks, pages, services, types`) — antes
  não tinha. `src/features/quality/services/consertoService.ts` criado pelo commit `7663d53 feat: setor
  de conserto passa a gravar de verdade (#356)`.
- Chamadores confirmados: `src/routes/wmsRoutes.tsx:9` (`@/features/inventory/pages/EstoquePage`),
  `:10` (`@/features/quality/pages/TriagemPage`), `:41-42` (`DashboardTriador`, `FormularioTriagem`);
  `src/routes/analyticsRoutes.tsx:8` (`@/features/analytics/pages/KPIsPage`).
- `src/features/inventory/` continua sem `services/` (só `components, hooks, pages, types,
  __tests__`) — gap permanece parcial, exatamente como já apontado nas lacunas do item.

## idx 389 — Romaneio de expedição

**Veredito: implementado** (mantido; melhorou).

- `src/features/shipping/hooks/useRomaneios.ts:125-139` — `registrarEntrega` chama
  `shippingService.registrarEntrega(romaneioId, itemId, status, dados)`, com `try/catch`, invalidação de
  query e `toast`.
- `src/features/shipping/services/shippingService.ts:276-291` — `registrarEntrega` consulta
  `comprovantes_entrega` existente antes de gravar, com tratamento de erro via `logger.error`.
- `git log 1412962..HEAD -- shippingService.ts useRomaneios.ts` → `ce7924f feat(romaneios): registra
  entrega real e reflete o progresso no romaneio (#216)` e `b88ceba (#215)` fecharam o gap.

Lacunas confirmadas:
- `src/routes/wmsRoutes.tsx:277-286` — rota `romaneios` sem prop de `allowedRoles` no `<Route>`.
- `src/features/shipping/services/shippingService.ts:52-60` — `getRomaneios` continua sem `.limit()`.

## idx 397 — scripts/i18n-hardcoded-check.mjs / script i18n:hardcoded

**Veredito: implementado** (mantido; melhorou).

- `.github/workflows/qa.yml:92-95` — step `id: i18n_hard` roda `scripts/i18n-hardcoded-check.mjs`
  (ainda com `continue-on-error: true` no step).
- `.github/workflows/qa.yml:199` — bloco final "Falhar se qualquer verificação crítica quebrou" agora
  inclui `[ "${{ steps.i18n_hard.outcome }}" = "success" ] || fail "i18n hardcoded"` — passou a barrar a
  PR.
- `git log 1412962..HEAD -- .github/workflows/qa.yml` → `326ffe1 chore: torna i18n hardcoded obrigatorio
  no quality gate (#129)` adicionou essa linha.
- `.i18n-hardcoded-baseline.json:2-3` — `"total": 1578`, `"generatedAt": "2026-11-26T19:12:01.279Z"`
  (era 739 em `AGENTS.md:141` / ~759 na evidência antiga).
- `AGENTS.md:134` ainda lista `i18n:hardcoded` entre os que "rodam e não barram" — ficou desatualizado em
  relação ao `qa.yml` real.

Lacuna (qualidade, não do gate): baseline saltou de 739/759 para 1578 — regressão de hardcoded strings,
mas o gate em si funciona e bloqueia.

## idx 402 — Helper SQL current_tenant_id() lendo request.jwt.claims.tenant_id

**Veredito: implementado** (mantido; melhorou).

- `supabase/migrations/20260723151620_f5a04e04-....sql:64-94` — `current_tenant_id()` inalterada.
- `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:33-40` — cria
  `effective_tenant_id() = COALESCE(current_tenant_id(), default_tenant_id())`.
- Mesmo arquivo, linha do `DO $do$` com `v_tabelas` — array com 72 tabelas de negócio (contagem manual
  confirma 72, não 71 como dito na evidência original, mas a ordem de grandeza se sustenta) recebem
  `ALTER TABLE ... ADD COLUMN tenant_id ... DEFAULT effective_tenant_id()` e
  `CREATE POLICY tenant_isolation ... AS RESTRICTIVE FOR ALL USING (tenant_id IS NULL OR tenant_id =
  effective_tenant_id())`.
- `supabase/migrations/20261122132000_WMS9_fix_tenant_trigger_e_backfill.sql:1-4` — corrige o trigger de
  vínculo ao tenant default que fazia `current_tenant_id()` devolver `NULL`.

Lacuna: aplicação efetiva das ~72 `ALTER TABLE`/`CREATE POLICY` em produção continua NÃO VERIFICADO (sem
ledger de migrations neste repo).

## idx 460 — Auditores próprios RLS/Zod/i18n/dependências

**Veredito: implementado** (mantido; melhorou).

- Scripts ainda existem: `scripts/rls-audit.mjs`, `scripts/audit-zod.mjs`, `scripts/i18n-check.mjs`,
  `scripts/i18n-hardcoded-check.mjs`, `scripts/dep-audit.mjs`.
- `.github/workflows/qa.yml` — steps `id: rls` (:78), `id: zod` (:83), `id: i18n` (:88), `id: i18n_hard`
  (:93), `id: deps` (ao redor de :130).
- `.github/workflows/qa.yml:189-203` — bloco final de gate agora cobre `agents_md, lint, typecheck,
  test, build, rls, i18n_hard, deno, deps, e2e` — i18n hardcoded, testes Deno das edge functions e E2E
  smoke passaram a barrar, o que antes não ocorria.
- `id: zod` (linha 83) continua fora da lista do gate final — Zod não barra a PR.

Lacunas confirmadas: `rls-audit` continua estático (lê migrations, não o banco); `audit-zod` continua
informativo e fora do gate.

## idx 478 — Guardas locais pré-PR (lint, typecheck, test, qa:rls, audit:deps, check-agents-integrity)

**Veredito: implementado** (mantido; melhorou).

- `package.json:10,12,24,31,45` — `lint`, `test`, `typecheck`, `qa:rls`, `audit:deps` presentes.
- `package.json:24` — `"typecheck": "tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p
  tsconfig.node.json"`; `tsconfig.app.json:23` `"include": ["src"]`; `tsconfig.node.json:10`
  `"include": ["vite.config.ts", "src/config/supabaseEnvAlias.ts"]` — agora compila de fato (antes,
  `tsc --noEmit` sozinho seguia `tsconfig.json`, que tem `files: []` e não compilava nada).
- `git log --oneline --all | grep ffabe15` → `ffabe15 fix(ci): typecheck compila de verdade e corrige 21
  erros herdados (#183)` confirma a correção.
- `scripts/check-agents-integrity.mjs` existe; `.github/workflows/qa.yml:34` roda com
  `AGENTS_MD_BASE=FETCH_HEAD`.

## idx 480 — Item #2: Zod nas 20 Edge Functions críticas, depois expandir

**Veredito: parcial** (mantido; piorou).

- `scripts/audit-zod.mjs:41-50` — separa `GenericPayloadSchema` (`z.record(z.unknown())`, contrato
  vazio) de Zod real via `usaGenerico = /GenericPayloadSchema/.test(src)` e só conta como "com Zod" se
  `!usaGenerico || /\.safeParse\(/.test(src)`.
- Rodando `node scripts/audit-zod.mjs` neste HEAD, `.qa-report/zod-coverage.md` reproduz exatamente os
  números citados: **Total de functions: 247**, **Com body: 182**, **Com Zod: 103**, **Schema genérico:
  78**, **Faltando Zod: 1**.
- `supabase/functions/_shared/schemas.ts:4` — ainda em `zod@v3.22.4` (deno.land); `package.json:175` —
  front em `"zod": "^4.6.6"` — divergência de versão mantida.

Lacunas confirmadas: 78 funções usam `GenericPayloadSchema` (aceita qualquer objeto, não valida campo
nenhum — stub que ecoa validação); 1 função sem Zod algum; `audit-zod.mjs` continua informativo
(`continue-on-error: true` no step `id: zod`, fora do gate final).

## idx 489 — Playwright E2E

**Veredito: implementado** (mantido; melhorou).

- `tests/e2e/` tem specs reais: `routes-smoke.spec.ts`, `auth-flow.spec.ts`, `auth-navigation.spec.ts`,
  `wms-flow.spec.ts`, etc. + `fixtures/`.
- `package.json:15,183` — `"test:e2e": "playwright test"`, `"@playwright/test": "^1.65.1"`.
- `.github/workflows/qa.yml:115-122` — step "E2E smoke (Playwright)" `id: e2e`, sem
  `continue-on-error` no step.
- `.github/workflows/qa.yml:203` — `[ "${{ steps.e2e.outcome }}" = "success" ] || fail "e2e smoke"` no
  gate final.
- `.github/workflows/ci.yml:25,68,74` — o E2E completo do `ci.yml` (`test:e2e:build`) continua atrás de
  `npm ci`, documentado como quebrado em `ESTADO_ATUAL.md`.

Lacuna: só o smoke test do `qa.yml` passou a ser gate; o E2E completo do `ci.yml` segue bloqueado pelo
`npm ci` quebrado (falha herdada, não deste item).

---

Metodologia: leitura direta dos arquivos citados neste checkout (HEAD `37217c6`), `git log`/`git show`
para confirmar autoria e ausência no commit `1412962`, e uma execução local de `node
scripts/audit-zod.mjs` (saída idêntica ao `.qa-report/zod-coverage.md` já versionado, sem diff em
`git status`). Nenhum item teve o veredito proposto revertido; todos os 10 se sustentaram com evidência
direta no código.
