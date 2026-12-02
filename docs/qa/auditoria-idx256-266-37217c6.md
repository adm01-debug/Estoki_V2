# 04 — Verificação cética: FNREADME#17-21 e DIAG#1-6 (idx 256-266)

> Segunda leitura adversarial dos 10 itens marcados `implementado` no lote referente ao
> `supabase/functions/README.md` (idx 256, 257, 259, 260) e aos scripts de diagnóstico de produção
> em `scripts/diag/` (idx 261-266). Checkout verificado: HEAD `37217c6` (main, 28/11/2026). Todos os
> 10 itens se sustentam — nenhum foi derrubado pela leitura cética. Nenhum arquivo de código foi
> alterado nesta verificação; apenas leitura.

| idx | Item                                                                               | Veredito | Status final                                                                    |
| --- | ---------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------- |
| 256 | FNREADME#17 — `auth-login` valida payload, rate limit e chama `signInWithPassword` | mantido  | implementado                                                                    |
| 257 | FNREADME#18 — `auth-2fa-*` exige sessão (401 sem ela)                              | mantido  | implementado                                                                    |
| 259 | FNREADME#20 — App autentica via GoTrue, nunca via `/functions/v1/auth-*`           | mantido  | implementado                                                                    |
| 260 | FNREADME#21 — heurística grep dá falso-positivo em `auth-login`                    | mantido  | implementado                                                                    |
| 261 | DIAG#1 — scripts recuperados dos branches `claude/diag-*`                          | mantido  | implementado (proveniência dos branches citados: não_verificavel_estaticamente) |
| 262 | DIAG#2 — scripts rodam pelo workflow manual `diag-producao.yml` ou à mão           | mantido  | implementado                                                                    |
| 263 | DIAG#3 — `probe-refs.sh` mostra referência de projeto, nunca a chave               | mantido  | implementado                                                                    |
| 264 | DIAG#4 — `probe-anon.sh` prova RPCs públicas e RLS de `system_settings`            | mantido  | implementado                                                                    |
| 265 | DIAG#5 — `probe-auth.sh` faz login real e lê com JWT de usuário                    | mantido  | implementado                                                                    |
| 266 | DIAG#6 — `probe-db.sh` lê catálogo, grants, RLS, policies e migrations             | mantido  | implementado                                                                    |

---

## idx 256 — FNREADME#17

**Evidência lida nesta verificação:**

- `supabase/functions/README.md:55-59` — claim original: "`auth-login` valida o payload com rate
  limit e chama `supabase.auth.signInWithPassword` de verdade".
- `supabase/functions/auth-login/index.ts:5,19-20` — `rateLimit(req, { key: "auth-login",
...RateLimitPresets.auth })` + `rateLimitResponse(rl, req)` antes de qualquer parsing do body.
- `supabase/functions/auth-login/index.ts:4,22-29` — `LoginSchema` + `validateInput(LoginSchema,
body)`; payload inválido devolve `400` com `{error, details}`.
- `supabase/functions/auth-login/index.ts:31-37` — `supabase.auth.signInWithPassword({ email,
password })` chamado de verdade; erro do GoTrue é relançado (`if (error) throw error`) e cai no
  `catch` que devolve `400`.

**Veredito: mantido, implementado.** Não há mock nem stub — a chamada ao GoTrue é real e o rate
limit/validação de fato bloqueiam antes dela.

---

## idx 257 — FNREADME#18

**Evidência lida nesta verificação:**

- `supabase/functions/README.md:56-57` — claim original.
- `supabase/functions/auth-2fa-setup/index.ts:16-32` — cria client Supabase com o header
  `Authorization` do próprio request, chama `supabaseClient.auth.getUser()`; sem usuário válido
  devolve `status: 401`, `{"error":"Unauthorized"}` (linhas 26-32).
- `supabase/functions/auth-2fa-verify/index.ts:16-32` — mesmo padrão: client com `Authorization`
  de entrada, `auth.getUser()`, 401 sem sessão.

**Veredito: mantido, implementado.** As duas funções exigem sessão de fato antes de qualquer ação
de MFA (`enroll`/`list`/`unenroll` em `-setup`; `verify-enrollment`/`verify-login` em `-verify`).

---

## idx 259 — FNREADME#20

**Evidência lida nesta verificação:**

- `supabase/functions/README.md:58-59` — claim original.
- `grep -rn 'auth-login\|auth-register\|auth-logout\|auth-session-list\|auth-session-revoke\|
auth-2fa\|auth-reset-password\|auth-change-password\|auth-refresh-token\|auth-verify-email\|
auth-social-login' src/` → **0 ocorrências** (rodado nesta verificação).
- `src/services/authService.ts:16-17` — `authService.signIn` chama
  `supabase.auth.signInWithPassword({ email, password })` diretamente, sem passar por edge
  function.
- `src/hooks/useWebAuthn.ts:93,144,185,236` — as únicas chamadas `supabase.functions.invoke`
  relacionadas a autenticação alternativa são para `webauthn-register-options`,
  `webauthn-register-verify`, `webauthn-auth-options`, `webauthn-auth-verify` (prefixo `webauthn-`,
  distinto de `auth-*`, consistente com a ressalva do próprio README).

**Veredito: mantido, implementado.** O app autentica só via GoTrue (`supabase.auth.*`); nenhum
caminho do front chama `/functions/v1/auth-*`.

---

## idx 260 — FNREADME#21

**Evidência lida nesta verificação:**

- `supabase/functions/README.md:61-63` — claim original sobre a heurística `grep '.from(' |
'.rpc(' | 'fetch('` dar falso-positivo em `auth-login`.
- `supabase/functions/auth-login/index.ts` (43 linhas, lido na íntegra) — único acesso a dado é
  `supabase.auth.signInWithPassword(...)` na linha 36; não há `.from(`, `.rpc(` nem `fetch(` em
  nenhuma linha do arquivo.
- `supabase/functions/auth-login/index.ts:19-20` — tem rate limit (`rateLimit`/
  `RateLimitPresets.auth`), como o próprio README também afirma nas linhas 55-56.

**Veredito: mantido, implementado.** O comportamento descrito (função real que a heurística
classificaria erroneamente como "sem acesso a dados") está confirmado linha a linha.

---

## idx 261 — DIAG#1

**Evidência lida nesta verificação:**

- `scripts/diag/README.md:3-4` — "Recuperado dos branches `claude/diag-probe-seguranca` e
  `claude/diag-e2e-real-261124-1745`".
- `ls scripts/diag/` → 6 arquivos de fato versionados em HEAD: `README.md`,
  `dryrun-migration.sh`, `probe-anon.sh`, `probe-auth.sh`, `probe-db.sh`, `probe-edge-env.sh`,
  `probe-refs.sh`.
- `git show --stat 5b4eb73` (commit real no histórico, PR #305 — "infra: versiona probes de
  producao e dry-run de migration") — mensagem do commit confirma a recuperação do trabalho dos
  dois branches citados.
- `git branch -a | grep -i 'diag-probe-seguranca\|diag-e2e-real'` → **nenhum resultado**: os
  branches de origem não existem mais neste checkout.

**Veredito: mantido, status final `implementado`**, com a mesma lacuna já apontada pelo auditor
original: a proveniência exata (que aqueles dois branches tinham esse conteúdo) é
`não_verificavel_estaticamente` neste checkout — só o resultado (scripts presentes, funcionais e com
a mensagem de commit que afirma a origem) pôde ser confirmado.

---

## idx 262 — DIAG#2

**Evidência lida nesta verificação:**

- `scripts/diag/README.md:4-5` — "Rodar pelo workflow manual `.github/workflows/diag-producao.yml`
  ou a mao."
- `.github/workflows/diag-producao.yml:13-14` — gatilho é só `on: workflow_dispatch:` (sem `push`,
  sem `schedule`), com input `alvo` (`todos`/`refs`/`anon`/`db`/`auth`/`edges`/`migracao`).
- Jobs `refs` (linha 65), `anon` (linha 77), `db` (linha 92), `auth` (linha 111), `migracao` (linha 130) chamam, respectivamente, `bash scripts/diag/probe-refs.sh`, `probe-anon.sh`, `probe-db.sh`,
  `probe-auth.sh`, `dryrun-migration.sh "$MIG"` — exatamente os scripts do diretório.

**Veredito: mantido, implementado.**

---

## idx 263 — DIAG#3

**Evidência lida nesta verificação:**

- `scripts/diag/README.md:9` — descrição de `probe-refs.sh`.
- `scripts/diag/probe-refs.sh:1-2` — comentário "Mostra apenas a REFERENCIA de projeto de cada
  secret (nunca a chave em claro)".
- `scripts/diag/probe-refs.sh:20-24` — usa `${S_URL:-}`, `${S_KEY:-}`, `${V_URL:-}`, `${V_KEY:-}`,
  `${V_PID:-}` (default vazio, opcionais — não `:?`); `claim_of()` (linhas 7-18) decodifica só o
  campo `ref` do payload do JWT via `jq`, nunca ecoa a chave inteira.
- `.github/workflows/diag-producao.yml:58-64` — job `refs` injeta `S_URL`/`S_KEY`/`V_URL`/`V_KEY`/
  `V_PID` com exatamente esses nomes.

**Veredito: mantido, implementado.**

---

## idx 264 — DIAG#4

**Evidência lida nesta verificação:**

- `scripts/diag/README.md:10` — descrição de `probe-anon.sh`.
- `scripts/diag/probe-anon.sh:6-7` — `SB_URL="${SB_URL:?}"` e `SB_ANON="${SB_ANON:?}"`
  (obrigatórios, exatamente esses nomes).
- `scripts/diag/probe-anon.sh:19-20` — chama `iniciar_tarefa_picking` e `concluir_tarefa_picking`
  via REST só com `apikey`/`Authorization: Bearer $SB_ANON` (sem JWT de usuário).
- `scripts/diag/probe-anon.sh:23-27` — bloco "system_settings como anon" lê a tabela só com a chave
  anônima, provando o RLS. O script lido nesta verificação também cobre (não citado no idx original,
  mas confirma o mesmo escopo) leitura/escrita anônima nas tabelas de negócio (linhas 29-48).

**Veredito: mantido, implementado.**

---

## idx 265 — DIAG#5

**Evidência lida nesta verificação:**

- `scripts/diag/README.md:11` — descrição de `probe-auth.sh`.
- `scripts/diag/probe-auth.sh:7-10` — `SB_URL`, `SB_ANON`, `EU`, `EP` obrigatórios (`:?`),
  exatamente esses nomes.
- `scripts/diag/probe-auth.sh:14-19` — `POST .../auth/v1/token?grant_type=password` com `EU`/`EP`
  (login real), extrai `access_token` via `jq`.
- `scripts/diag/probe-auth.sh:36-47` — com o JWT do usuário chama `iniciar_tarefa_picking`,
  `concluir_tarefa_picking`, lê `system_settings` e `user_roles`.

**Veredito: mantido, implementado.**

---

## idx 266 — DIAG#6

**Evidência lida nesta verificação:**

- `scripts/diag/README.md:12` — descrição de `probe-db.sh`.
- `scripts/diag/probe-db.sh:5-6` — `TOKEN="${SUPABASE_ACCESS_TOKEN:?}"`, `SB_URL="${SB_URL:?}"`.
- `scripts/diag/probe-db.sh:21,23,27,29,33,35` — consultas a `pg_proc`/
  `pg_get_function_identity_arguments` (catálogo), `has_function_privilege('anon'/'authenticated',
...)` (grants), `c.relrowsecurity`/`pg_policies` (RLS/policies) e, nas linhas 33 e 35, `select
count(*) from supabase_migrations.schema_migrations` e `order by version desc limit 8`
  (migrations aplicadas).
- O arquivo lido nesta verificação tem 187 linhas e cobre bem mais que o descrito no idx (RBAC,
  CRON, HTTP/pg_net, SEC, TEN, INV) — não contradiz a afirmação original, apenas confirma que o
  escopo citado é um subconjunto real do script.

**Veredito: mantido, implementado.**
