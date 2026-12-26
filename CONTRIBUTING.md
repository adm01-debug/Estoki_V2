# Contribuindo com o ESTOKI WMS

Obrigado por contribuir. Este guia resume o fluxo, os padrões de código e o
quality gate que todo Pull Request precisa atravessar.

## 1. Ambiente

```bash
node -v          # 22+
npm ci
cp .env.example .env.local
npm run dev
```

Nunca comite `.env*` reais. Segredos de servidor (service_role, tokens de
integração) vivem apenas nos secrets das Edge Functions.

## 2. Fluxo de trabalho

1. Crie a branch a partir de `main`: `feat/<escopo>`, `fix/<escopo>`, `chore/<escopo>`.
2. Commits seguem [Conventional Commits](https://www.conventionalcommits.org/):
   `feat:`, `fix:`, `perf:`, `refactor:`, `test:`, `docs:`, `chore:`, `ci:`.
3. Abra o PR descrevendo **o quê**, **por quê** e **como validar**.
4. O workflow `qa.yml` roda automaticamente e comenta o relatório no PR.

## 3. Quality gate (bloqueante)

Rode localmente antes de abrir o PR (`qa:all` sozinho não cobre o CI):

```bash
npm run qa:all          # lint, typecheck, cobertura, build, size, qa:rls, audit:deps
npm run format:check
npm run i18n:hardcoded
npm run qa:edge-stub
node scripts/check-agents-integrity.mjs
npm run automation:test
node scripts/ci/f068-queries-sem-limite.mjs
node scripts/ci/f153-controles-sem-nome.mjs
npx playwright test tests/e2e/routes-smoke.spec.ts tests/e2e/a11y-smoke.spec.ts --project=chromium
# se mexeu em supabase/functions/:
deno check --no-lock supabase/functions/<nome>/index.ts
deno test --config supabase/functions/deno.json --allow-all --node-modules-dir=none --no-lock \
  $(find supabase/functions -name 'contract*.ts' -o -name '*_test.ts' -o -name '*.test.ts')
# se mexeu em supabase/migrations/ (PG* apontando para um Postgres 17 descartável):
npm run qa:migrations
```

A `main` exige quatro checks verdes:

| Check                                          | Workflow               | O que barra                                                               |
| ---------------------------------------------- | ---------------------- | ------------------------------------------------------------------------- |
| `Quality Gate`                                 | `qa.yml`               | lista abaixo                                                              |
| `Validate Codebase`                            | `ci.yml`               | `format:check`, lint, typecheck, `deno check` das edges, testes e build   |
| `Replay das migrations (Postgres descartável)` | `qa.yml`               | migration nova que não replaya em banco vazio                             |
| `Contratos da automação local`                 | `automation-local.yml` | contratos da automação, queries sem limite e controles sem nome acessível |

No `Quality Gate` **falham** o PR: integridade das instruções de agentes, `lint`,
`typecheck`, testes unitários, `build`, size-limit, `qa:rls`, casca de edge
function, `i18n:hardcoded`, `deno check` + `deno test` das edges, `audit:deps`,
E2E smoke e acessibilidade (axe-core). Informativos: Zod coverage, `i18n:check`,
guarda de TODO em migrations e npm audit.

## 4. Padrões de código

- **TypeScript strict.** Sem `any`, sem `@ts-ignore`. Props com `interface` exportada.
- **Tokens semânticos.** Use `bg-background`, `text-foreground`, `bg-primary`.
  Cores fixas (`bg-blue-500`, `text-white`, `bg-[#...]`) são proibidas — quebram o dark mode.
- **Componentes ≤ 150 linhas.** Passou disso, extraia subcomponentes.
- **Mobile-first**: `grid-cols-1` → `md:` → `lg:`.
- **Estado derivado** é variável computada, nunca `useEffect`.
- **Data fetching** via TanStack Query, com `.limit(500)` em consultas genéricas.
- **i18n**: todo texto visível passa por `t()`. `npm run i18n:hardcoded` trava regressões.
- **Acessibilidade**: HTML semântico, `aria-label`, foco visível, alvos de toque ≥ 48px.

## 5. Banco de dados

- Toda alteração de schema é uma **migration** versionada em `supabase/migrations/`.
- Todo `CREATE TABLE` no schema `public` exige, na mesma migration:
  `GRANT` → `ENABLE ROW LEVEL SECURITY` → `CREATE POLICY`.
- Policies escopadas por `auth.uid()` ou `has_role()`; sem acesso `anon` salvo tabela pública.
- Funções `SECURITY DEFINER` precisam de `SET search_path` e guarda de autorização no corpo.

## 6. Edge Functions

- `index.ts` por função (módulos auxiliares e testes ao lado), sem subpastas.
- Sempre: CORS, validação Zod do body (erro de validação é **422**, pelo envelope de
  `_shared/http.ts`: `corpoValidado`, `parseBody`, `parseQuery`), `try/catch` e log
  estruturado com `withLogging()`.
- Segredos via `Deno.env.get()`. Nunca execute SQL cru vindo do cliente.
- Funções sensíveis usam `_shared/rate-limit.ts`.

## 7. Testes

- Unitários com Vitest 5 em `*.test.ts(x)`, ao lado do código ou em `__tests__/`.
- Componentes com Testing Library; envolva em `HelmetProvider` quando usarem `<SEO />`.
- E2E com Playwright em `tests/e2e/`.
- Bug corrigido = teste que reproduz o bug primeiro (TDD).

## 8. Segurança

Não abra issue pública para vulnerabilidades — siga
[`public/.well-known/security.txt`](public/.well-known/security.txt).
