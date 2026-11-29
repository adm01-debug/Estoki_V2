# Auditoria "lente cética da mudança" — HEAD 37217c6 (28/11/2026) — idx 97-142

Reverifica 10 itens cujo status mudou (melhorou/piorou) entre o commit `1412962` e o HEAD `37217c6`,
comparando o arquivo real no HEAD com o conteúdo antigo quando necessário. Critério "implementado"
(AGENTS.md): integração ponta a ponta, sem mock/hardcode/TODO; sem chamador = parcial.

**Resultado: nenhum dos 10 vereditos foi derrubado** — todos mantidos como propostos pela análise
automática, com evidência reconfirmada linha a linha no HEAD.

## idx 97 — Edge Function performance-report

**Veredito: parcial** (mantido) — melhorou

- `supabase/functions/performance-report/` continua inexistente; `report-picking-performance/index.ts`
  tem 51 linhas (era stub de 29 em `1412962`).
- `report-picking-performance/index.ts:17-19` exige sessão (`exigirSessao`) e só aceita `POST`.
- `report-picking-performance/index.ts:24-46` valida o corpo com Zod e repassa para a função `reports`
  com `report: "picking_performance"`, devolvendo métricas reais.
- `supabase/functions/reports/index.ts:104-105` — `case "picking_performance": result = await
  pickingPerformance(supabase, params);` implementado de fato.
- `grep -rn "report-picking-performance" src/ supabase/migrations supabase/functions .github` só
  encontra a própria função citando o nome em mensagens de erro/log — **sem chamador externo**.
- `supabase/functions/report-supplier-performance/index.ts` existe mas não foi avaliado neste item.
- `grep -l withLogging` nas três funções de relatório/correios citadas não retorna nada —
  `report-picking-performance` não usa `withLogging`.

Lacunas (iguais às apontadas): nome documentado `performance-report` ainda não existe; função real sem
chamador (código morto); sem `withLogging`.

## idx 105 — public/.well-known/security.txt conforme RFC 9116

**Veredito: parcial** (mantido) — melhorou

- `public/.well-known/security.txt:4` — `Canonical: https://estoki.app/.well-known/security.txt`
  (domínio próprio; commit `0b4c930` "fix(seo): canonical e metadados no domínio próprio" fez a troca).
- `security.txt:5-6` — `Policy: https://estoki.app/security` e `Acknowledgments:
  https://estoki.app/security/hall-of-fame`.
- `src/routes/adminRoutes.tsx:195-204` — a única rota relacionada a segurança é `path="seguranca"`
  (PT-BR, `/seguranca`, protegida para `admin`, carrega `src/pages/Seguranca.tsx`) — não existem rotas
  `/security` nem `/security/hall-of-fame`.
- `grep -rn "hall-of-fame" src/` — zero ocorrências; a rota de Acknowledgments continua inexistente no
  app.

Lacunas (iguais às apontadas): `Policy` e `Acknowledgments` apontam para rotas que não existem em
`src/routes` (só há `/seguranca`, página diferente, sem programa de bug bounty); NÃO VERIFICADO se
`security@estoki.app` existe e se o arquivo é servido em produção (depende de DNS/deploy real).

## idx 107 — Job E2E de acessibilidade no qa.yml

**Veredito: parcial** (mantido) — melhorou

- `grep -rn "a11y" .github/workflows/*.yml` — nenhum resultado; não existe job/step de a11y no `qa.yml`.
- `.github/workflows/qa.yml:115-122` — step "E2E smoke" roda só `tests/e2e/routes-smoke.spec.ts`, e o
  gate final em `qa.yml:203` checa `steps.e2e.outcome` (que é esse step de `routes-smoke`, não o de
  a11y).
- `tests/e2e/a11y-smoke.spec.ts:21` — `PUBLIC_ROUTES = ["/", "/auth", "/auth/login"]` (antes só 2
  rotas); `:9-14` o comentário confirma que `/auth/login` voltou a ser auditada depois do ajuste de
  contraste da E-170.
- `git log` confirma o commit `b2df526` "fix: contraste WCAG AA nos tokens e nos paineis escuros
  (E-170) (#238)", que corrige o bug de contraste citado na lacuna antiga.
- `package.json:221` — `"vitest": "^5.1.0"` (não mais `5.0.3`) — a versão que causava o peer conflict
  relatado como razão de "ci quebrado" já não está no `package.json`.

Lacunas (iguais às apontadas): ainda não há job/step dedicado de a11y no `qa.yml` — o `a11y-smoke` só
roda fora do gate de PR; o escopo de rotas públicas cobertas ainda é pequeno (3 rotas).

## idx 109 — Script scripts/dep-audit.mjs + job deps bloqueante no qa.yml

**Veredito: parcial** (mantido) — melhorou

- `.github/workflows/qa.yml:129-132` — step "Auditoria de dependências" (`id: deps`) continua dentro do
  job `qa` (não é job dedicado), mas agora é checado no gate final (`qa.yml:202`: `[
  "${{ steps.deps.outcome }}" = "success" ] || fail "dep-audit"`).
- `scripts/dep-audit.mjs:31-32` — sem `package-lock.json` ainda sai `process.exit(0)`.
- `scripts/dep-audit.mjs:63-65` — sem rede ainda sai `process.exit(0)` com o comentário "sem rede: não
  bloqueia o build" — falso-verde inalterado.
- `package.json` não lista `semver` em `dependencies`/`devDependencies`; só aparece transitivo em
  `package-lock.json:259,316,358` (`"semver": "^6.3.1"`).
- `package.json:221` — `vitest` já é `^5.1.0`, então a causa de "depende do npm ci quebrado" apontada
  na auditoria antiga não se reproduz mais no `package.json` (não executei `npm ci`/`npm install`, só
  conferi a versão declarada).

Lacunas (iguais às apontadas): continua step do job `qa`, não job `deps` separado (questão nominal, já
que bloqueia pelo gate); falso-verde sem rede ou sem `package-lock.json` continua idêntico; `semver`
continua só transitivo.

## idx 111 — Script npm i18n:hardcoded + job no qa.yml

**Veredito: implementado** (mantido) — melhorou

- `package.json:44` — `"i18n:hardcoded": "node scripts/i18n-hardcoded-check.mjs"` (inalterado).
- `.github/workflows/qa.yml:92-95` — step "i18n hardcoded (anti-regressão)" (`id: i18n_hard`),
  `continue-on-error: true` (continua como step, não job dedicado).
- `.github/workflows/qa.yml:200` — o gate final checa explicitamente `[
  "${{ steps.i18n_hard.outcome }}" = "success" ] || fail "i18n hardcoded"` — confirmado no HEAD.
- `scripts/i18n-hardcoded-check.mjs:85-99` — compara com baseline `.i18n-hardcoded-baseline.json` e
  sai `process.exit(1)` em regressão por arquivo (novo ou piorado).

Lacuna (igual à apontada): tecnicamente ainda é um step dentro do job `qa`, não um job GitHub Actions
separado chamado `i18n-hardcoded` — mas isso não impede o bloqueio: o job `qa` falha e vira required
check via o gate final.

## idx 119 — Integração completa com Correios API

**Veredito: parcial** (mantido) — melhorou

- `src/hooks/useCarrierIntegration.ts` não existe mais; `git log` confirma o commit `beb469c` "fix:
  apaga hooks simulados, remove leitura falsa da balanca e usa a fila real de armazenagem (E-161)
  (#235)", que lista `useCarrierIntegration` entre os hooks removidos ("devolviam dado aleatorio e nao
  tinham consumidor").
- `src/pages/IntegracaoTransportadoras.tsx:91-113` — `buscarRastreio` chama
  `supabase.functions.invoke("carrier-track", { body: { tracking_number, carrier: "auto" } })` de
  verdade, sem simular no front.
- `supabase/functions/carrier-track/index.ts:34-43` — usa `correiosTrack` real quando
  `carrier === "correios" && hasCredentials()`; só cai no fallback fixo de `:45-71` sem credencial, e
  esse fallback não usa `Math.random`.
- `supabase/functions/carrier-quote-correios/index.ts:34-50` — modo real via `correiosQuote` quando
  `hasCredentials()`; fallback simulado (`:53-64`) ainda usa `Math.random` na linha `60` para calcular
  prazo de entrega.
- `grep -l withLogging` em `carrier-track`, `carrier-quote-correios` e `integration-correios` não
  retorna nada nas três.
- `grep -rn "integration-correios\|carrier-quote-correios"` fora dos próprios arquivos só encontra o
  `contract.test.ts` de `carrier-quote-correios` — nenhuma das duas tem chamador real em `src/`,
  migrations, outras edges ou workflows.

Lacunas (iguais às apontadas): `integration-correios` e `carrier-quote-correios` continuam código morto
(sem chamador); nenhuma das três edges tem `withLogging`; `carrier-quote-correios` ainda cai em
fallback com `Math.random` sem credencial; modo real depende de
`CORREIOS_USER`/`TOKEN`/`CARTAO` em produção — NÃO VERIFICÁVEL ESTATICAMENTE.

## idx 137 — Estado Atômico Jotai ^2.6.0

**Veredito: parcial** (mantido) — piorou

- `package.json:137` — `"jotai": "^3.0.2"`; `git log -p -- package.json` mostra que a versão anterior
  era `"^2.20.2"` (já divergente do documentado `^2.6.0`) e subiu de major para `^3.0.2` — ainda mais
  distante do documentado.
- `grep -rn "from ['\"]jotai" src/ supabase/ scripts/ tests/` — zero ocorrências.

Lacunas (iguais às apontadas): continua nunca importada — não há estado atômico no app; a divergência
de major com o documentado aumentou (era `^2.20.2`, agora `^3.0.2`, vs doc `^2.6.0`).

## idx 140 — Alertas de saúde do banco gravados em alertas_historico com anti-flapping de 6h

**Veredito: parcial** (mantido) — melhorou

- `supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:1-17` — migration nova:
  remove job `db-health-check` existente (se houver) e recria via `cron.schedule('db-health-check',
  '@hourly', ... select public.check_db_alert_thresholds(500, 0.05); ...)` — resolve a lacuna antiga
  "sem agendamento no repo".
- `supabase/migrations/20260317222353_...sql:6-10` e `20260531125120_...sql:4-10` — a policy de
  `alertas_historico` já é `"Admins and supervisors can manage alerts"` com
  `USING/WITH CHECK (has_role(auth.uid(),'admin') OR has_role(auth.uid(),'supervisor'))` — resolve a
  lacuna antiga de policy permissiva `USING(true)` sem `has_role`.
- `supabase/functions/db-alert-monitor/index.ts:72-75` continua chamando a RPC
  `check_db_alert_thresholds`; `supabase/functions/db-alert-monitor/contract_test.ts` existe, mas
  `.github/workflows/qa.yml:112` só roda `deno test` sobre `supabase/functions/_shared/` — o
  `contract_test.ts` continua fora do que o CI roda.
- `supabase/migrations/20260726161300_...sql:78-82` — dedupe do alerta `wal_size` continua checando
  apenas `status = 'ativo' AND created_at > now() - interval '6 hours'` (mesmo padrão nos blocos de
  `rollback_ratio` e `deadlocks`) — inalterado.

Lacunas (iguais às apontadas): dedupe ainda só considera `status='ativo'` — um alerta
reconhecido/resolvido libera novo alerta antes de 6h; aplicação efetiva do cron job em produção é NÃO
VERIFICÁVEL ESTATICAMENTE (migrations são apply manual, sem ledger); `20260317222353_...sql:11-13`
ainda mantém a policy separada `"Authenticated users can insert alerts"` (INSERT, `WITH CHECK
auth.uid() IS NOT NULL`) — qualquer usuário autenticado ainda pode inserir alertas diretamente;
`contract_test.ts` de `db-alert-monitor` continua fora do CI.

## idx 141 — Regra deadlocks (aviso)

**Veredito: parcial** (mantido) — melhorou

- `supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:1-17` — mesmo
  `cron.schedule` `@hourly` do idx 140, resolvendo a lacuna "não há agendamento nem chamador no repo"
  também para a regra de deadlocks.
- `supabase/migrations/20260726161300_...sql:109-122` — regra inalterada: `IF v_d_deadlocks > 0` insere
  em `alertas_historico` com `severidade = 'aviso'`, `codigo = 'deadlocks'`, dedupe de 6h.
- Mesma migration, `:63-67` — `v_d_deadlocks` só é calculado se `v_prev.id IS NOT NULL AND v_rollback >=
  v_prev.xact_rollback`; senão o delta fica `0` (comportamento inalterado).

Lacunas (iguais às apontadas): na primeira execução (sem snapshot anterior) ou após reset de
estatísticas do Postgres, o delta de deadlocks fica `0` e a regra não alerta — não corrigido; aplicação
efetiva do job em produção não verificável estaticamente.

## idx 142 — Regra rollback_ratio (crítico, piso de 100 transações)

**Veredito: implementado** (mantido) — melhorou

- `supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:1-17` — mesmo
  `cron.schedule('db-health-check', '@hourly', ...)` chamando `check_db_alert_thresholds(500, 0.05)`,
  resolvendo a única lacuna listada ("sem agendamento nem chamador no repo").
- `supabase/migrations/20260726161300_...sql:93` — `IF v_ratio > p_rollback_ratio AND (v_d_commit +
  v_d_rollback) >= 100 THEN` — regra inalterada e agora com chamador periódico real.
- Mesma migration, `:99-106` — `INSERT INTO alertas_historico` com `severidade = 'critico'`, `codigo =
  'rollback_ratio'`, dedupe de 6h.
- Mesma migration, `:24` — `p_rollback_ratio numeric DEFAULT 0.05`; o `cron.schedule` da migration nova
  passa `0.05` — valores consistentes.

Lacuna (igual à apontada): aplicação efetiva do cron job em produção não verificável estaticamente
(migrations são apply manual, sem ledger neste repo); compartilha com a regra de deadlocks a mesma
limitação de delta `0` na primeira execução/pós-reset de stats, o que não muda o piso de 100 transações
exigido.
