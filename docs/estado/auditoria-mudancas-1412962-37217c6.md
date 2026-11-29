# Auditoria de mudança — commit 1412962 → HEAD 37217c6 (28/11/2026)

Reverificação cética de 10 achados do relatório de QA (`rv_neg.json`) que a análise automática marcou
como tendo mudado de status entre o commit `1412962` e o HEAD `37217c6`. Cada item foi reaberto no
HEAD e, quando necessário, comparado com `git show 1412962:<arquivo>`. Critério de "implementado":
AGENTS.md (integração ponta a ponta, sem mock/hardcode/TODO).

## idx 501 — Páginas órfãs src/pages/auth/ (Profile, Settings)

**Veredito: implementado** (mudou: melhorou)

- `src/pages/auth/Profile.tsx` e `src/pages/auth/Settings.tsx` não existem no checkout (`ls
  src/pages/auth/` lista apenas `ForgotPassword.tsx`, `Login.tsx`, `ResetPassword.tsx`,
  `VerifyEmail.tsx`, `__tests__`).
- `git log --follow --oneline` para os dois arquivos aponta o mesmo commit `50bad1a` "docs: FRONT-01
  executado - 34 paginas orfas removidas com prova byte-a-byte (#134)" como o último a tocá-los.

Sem lacuna: as duas páginas órfãs foram removidas.

## idx 502 — Painel de auditoria de ações críticas

**Veredito: parcial** (mudou: melhorou)

- `src/routes/adminRoutes.tsx:123` registra a rota `admin/auditoria-critica` → `AuditoriaCriticaPage`.
- `src/components/layout/sidebar/sidebarNavData.ts:162-172` (`sidebarAdminItems`) continua só com
  `/admin/auditoria` (linha 166, rótulo "Auditoria"); nenhuma entrada para `/admin/auditoria-critica`
  — grep por `auditoria-critica` em `src/components/` só acha a própria página
  (`src/pages/admin/AuditoriaCriticaPage.tsx`), não um item de menu.
- `src/pages/admin/AuditoriaCriticaPage.tsx:30` agora importa `ErrorState` de
  `@/components/common/AsyncStates` e renderiza `query.isError ? <ErrorState ... onRetry={...} /> :
  ...` em pelo menos duas queries (linhas 161-168 e 278-285) — antes o erro não tinha estado visível.
- Arquivo tem hoje 571 linhas (`wc -l`), acima do limite de 150 linhas da convenção
  (`.claude/skills/estoki-v2/SKILL.md`).

Lacunas: (1) continua inalcançável pelo menu/sidebar/busca global, só por URL direta; (2) componente
muito acima do limite de 150 linhas da convenção.

## idx 503 — Passkey/WebAuthn sem dados: passkey_credentials, webauthn_challenges, user_devices

**Veredito: parcial** (mudou: melhorou)

- `grep "CREATE TABLE.*user_devices" supabase/migrations/*.sql` — zero resultados; `user_devices`
  continua sem `CREATE TABLE` versionado.
- `grep -E "GRANT .*(passkey_credentials|webauthn_challenges|user_devices)"
  supabase/migrations/*.sql` — zero resultados.
- `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:14-18` lista de novo
  `user_devices`, `passkey_credentials`, `webauthn_challenges` como "identidade e plataforma" fora do
  escopo das migrations novas.
- Nas 4 edges `webauthn-auth-options`, `webauthn-auth-verify`, `webauthn-register-options`,
  `webauthn-register-verify` (`index.ts:6` em cada): todas agora importam `GenericPayloadSchema,
  validateInput` de `../_shared/schemas.ts` e chamam `validateInput(GenericPayloadSchema, __raw)` —
  Zod foi adicionado nas 4 (confirmado por grep, antes nenhuma tinha).
- `grep rateLimit` nas mesmas 4 edges — zero resultados; continuam sem rate limit.

Lacunas: `user_devices` sem `CREATE TABLE`; nenhuma das 3 tabelas tem `GRANT` explícito; as 4 edges
`webauthn-*` continuam sem rate limit.

## idx 509 — Regra: função sensível usa `_shared/rate-limit.ts`

**Veredito: parcial** (mudou: melhorou)

- `supabase/functions/_shared/rate-limit.ts:4-8` ainda descreve um limiter "Per-instance in-memory
  sliding-window" — soft limit, não global.
- `grep -rl "_shared/rate-limit" supabase/functions/*/index.ts` retorna exatamente as mesmas 11
  funções (`auth-2fa-setup`, `auth-2fa-verify`, `auth-change-password`, `auth-login`,
  `auth-refresh-token`, `auth-register`, `auth-reset-password`, `boleto-generate`,
  `create-payment-intent`, `pix-generate`, `webhook-handler`).
- `supabase/functions/migrate-helper/` não existe mais no checkout (`ls supabase/functions/` não
  lista o diretório); removida pelo commit `e8f9298` "fix(seguranca): remove edge function
  migrate-helper (expunha service_role)" (#182) — era o exemplo citado de função sensível sem rate
  limit.

Lacunas: limiter continua em memória por instância (soft limit); cobertura ainda 11/248 funções.

## idx 510 — Regra: segredos só por `Deno.env.get`; sem SQL cru do cliente

**Veredito: implementado** (mudou: melhorou)

- `supabase/functions/migrate-helper/` não existe mais no checkout; removida pelo commit `e8f9298`
  (#182), que eliminava a `ACCESS_KEY` hardcoded e a action `credentials` que devolvia
  `SUPABASE_SERVICE_ROLE_KEY`/`SUPABASE_DB_URL`.
- `grep -rE "execute_sql|rawSql|exec_sql" supabase/functions/` — zero ocorrências.

Sem lacuna encontrada para este item.

## idx 511 — Rotação periódica de chaves

**Veredito: não_implementado** (mudou: melhorou — duas evidências que contradiziam o ✅ foram
corrigidas, mas o mecanismo pedido continua ausente)

- `docs/SECURITY.md:27` ainda marca "✅ Rotação periódica de chaves".
- `grep -li rotat .github/workflows/ scripts/` só acha `scripts/ci/issue-rotativa.mjs` (e seu teste) e
  `scripts/automation.config.json`/`scripts/seed-aprovacoes.cjs` — nada sobre rotação de
  chave/segredo; nenhum `cron.schedule` em migration nem workflow dedicado a isso.
- As duas evidências concretas que contradiziam o ✅ foram de fato corrigidas: `scripts/apply_rls_helper.cjs:6`
  agora lê `process.env.DATABASE_URL` (arquivo caiu para 21 linhas, sem senha em texto claro — commit
  `4df3f7b` "fix(seguranca): remove senha DB exposta + bloqueia webauthn sem JWT" #191, confirmado por
  `git show --stat`) e `migrate-helper` (ACCESS_KEY hardcoded) foi removida (commit `e8f9298`, #182).
- `AGENTS.md:26-27` (deste repo) ainda alega que `scripts/apply_rls_helper.cjs:18` tem senha de
  produção: confirmado desatualizado — `git log -1 -- AGENTS.md` mostra o último commit em
  12/11/2026 (`52b02f6`), enquanto o fix da senha (`4df3f7b`) é de 23/11/2026.

Lacuna: nenhum mecanismo real de rotação periódica de chaves existe; o ✅ em `docs/SECURITY.md:27`
continua sem base.

## idx 513 — Secrets em variáveis de ambiente / segredos não chegam ao cliente

**Veredito: parcial** (mudou: melhorou)

- `scripts/apply_rls_helper.cjs:6` usa `process.env.DATABASE_URL` (sem senha em claro); corrigido pelo
  commit `4df3f7b` (#191).
- `migrate-helper` (ACCESS_KEY hardcoded que devolvia `service_role`/`db_url`) foi removida (commit
  `e8f9298`, #182).
- `src/config/environment.ts:66-78` continua declarando `VITE_BITRIX24_WEBHOOK_URL`,
  `VITE_CORREIOS_API_KEY`, `VITE_NFE_CERTIFICATE_PATH` como `import.meta.env.VITE_*` (bundle público) —
  risco latente mantido, sem consumidor adicional identificado. Correção à evidência original: em
  `.env.example` as linhas 28-30 hoje declaram `VITE_CORREIOS_API_KEY`, `VITE_NFE_CERTIFICATE_PATH` e
  `VITE_BITRIX=""` (não `VITE_BITRIX24_WEBHOOK_URL` — nome diferente do lido por
  `environment.ts:68`); o ponto central (três integrações configuradas via `VITE_*` público) se
  confirma por `environment.ts`, não pelo texto exato citado para `.env.example`.

Lacuna: config de Correios/Bitrix24/NFe continua como `VITE_*` no bundle público (risco latente, não
exposição ativa confirmada).

## idx 515 — Segurança de login sem dados: login_attempts, password_reset_requests, geo_whitelist, ip_whitelist

**Veredito: parcial** (mudou: melhorou)

- `password_reset_requests` tem consumidor completo: `src/hooks/usePasswordResetRequests.ts` (CRUD
  real) usado em `src/components/security/PasswordResetApproval.tsx`, montado em
  `src/components/security/AccessControl.tsx:258` (aba "reset"), carregado pela rota `seguranca` em
  `src/routes/adminRoutes.tsx:14,200` (`Seguranca.tsx`).
- `geo_whitelist` tem consumidor: `src/hooks/useGeoWhitelist.ts` (CRUD) usado em
  `src/components/security/GeoBlockingManager.tsx`, montado na mesma `AccessControl.tsx:255` (aba
  "geo") → mesma rota `seguranca`.
- `geo_whitelist` não tem enforcement: `grep geo_whitelist supabase/functions/` — zero ocorrências;
  nenhuma edge function bloqueia login por país.
- `login_attempts` e `ip_whitelist` continuam sem qualquer chamador: `src/services/authService.ts:16-23`
  (`signIn`) chama `supabase.auth.signInWithPassword` direto; `grep -rl
  "login_attempts|ip_whitelist|check_login_lockout|record_failed_login|reset_login_attempts" src/
  supabase/functions/` (excluindo `types.ts`) — zero resultados.
- `grep "CREATE TABLE.*ip_whitelist" supabase/migrations/*.sql` — zero resultados; `ip_whitelist`
  continua sem `CREATE TABLE` (drift mantido).

Lacunas: `login_attempts` e `ip_whitelist` seguem sem qualquer chamador; `geo_whitelist` tem UI de
gestão mas nenhum bloqueio é aplicado em lugar nenhum.

## idx 524 — 43 tabelas usadas por edge functions sem migration

**Veredito: parcial** (mudou: melhorou)

- Recontagem no HEAD (`grep` de `.from('...')` em `supabase/functions/*/index.ts` vs `CREATE TABLE` em
  `supabase/migrations/*.sql`): 34 tabelas usadas sem `CREATE TABLE` correspondente (confere a lista:
  `users`, `sales_orders`, `pick_lists`, `invoices`, `payments`, `picking_waves`, `stock_transfers`,
  `sessions`, `nfe`, `categories`, `units_of_measure`, `location_stock`, `cache_entries`, `cron_logs`,
  `activity_logs` e mais 19 outras).
- `suppliers` agora criada em `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:19`
  (commit `79577c0`, #138); `shipments` agora em
  `supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3` (commit `5cdd8ec`, #167) —
  ambos os commits confirmados por `git log`.
- `stock_balances` e `lots` não aparecem mais em nenhum `.from()` de `supabase/functions/`.
- `ESTADO_ATUAL.md:124` e `docs/agentes/edge-functions.md:112-114` continuam citando "43 tabelas",
  número não atualizado.

Lacunas: ainda 34 tabelas usadas sem `CREATE TABLE` em migration; docs (`ESTADO_ATUAL.md`,
`edge-functions.md`) citam o número antigo.

## idx 525 — 5 RPCs chamadas por edge functions inexistentes

**Veredito: parcial** (mudou: melhorou)

- `get_reorder_point` e `get_min_stock_threshold` agora definidas (`CREATE OR REPLACE FUNCTION` +
  `GRANT EXECUTE`) em `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:57,75,103-104`
  (commit `79577c0`, #138); `get_reorder_point` chamada em
  `supabase/functions/check-reorder/index.ts:17`.
- `get_inventory_summary`: `grep ".rpc(" supabase/functions/reports/index.ts
  supabase/functions/stock-alert/index.ts` não retorna nenhuma chamada — a chamada quebrada foi
  removida.
- `decrease_location_stock`: sem `CREATE FUNCTION` em `supabase/migrations/*.sql`; ainda chamada em
  `supabase/functions/picking-confirm/index.ts:43`.
- `recalculate_weekly_stats`: sem `CREATE FUNCTION` em `supabase/migrations/*.sql`; ainda chamada em
  `supabase/functions/cron-weekly/index.ts:39`.

Lacunas: `decrease_location_stock` continua inexistente (`picking-confirm` falha em runtime ao
chamá-la); `recalculate_weekly_stats` continua inexistente (`cron-weekly` falha em runtime ao
chamá-la).
