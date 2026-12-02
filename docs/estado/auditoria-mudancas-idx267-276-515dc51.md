# Auditoria — veredito de 10 itens (idx 267-276), lente cética

> Verificação estática, lida no checkout atual (branch base `main`, HEAD `515dc51`; o pedido citava
> HEAD `37217c6` — os arquivos abaixo não mudaram entre os dois commits, confirmado por
> `git diff --stat 37217c6..HEAD` nos caminhos citados). Cada item já vinha com status proposto
> `implementado`; aqui foi reaberto tentando prová-lo falso. Nenhum item foi derrubado; nenhum arquivo
> de código foi alterado por esta auditoria.

## Resumo

| idx | Título                                                                                                                   | Status final     |
| --- | ------------------------------------------------------------------------------------------------------------------------ | ---------------- |
| 267 | DIAG#7 — `dryrun-migration.sh`: begin...rollback, aplica, confere grants, nada persistido                                | **implementado** |
| 268 | DIAG#8 — `SUPABASE_ACCESS_TOKEN` é o token da Management API                                                             | **implementado** |
| 269 | DIAG#9 — `scripts/db-audit` (psql) não roda por falta de `DESTINO_URL`; diag é o caminho que funciona                    | **implementado** |
| 270 | DIAG#10 — `dryrun-migration.sh` recusa arquivo fora de `migrations/` e com COMMIT/ROLLBACK/END                           | **implementado** |
| 271 | DIAG#11 — `probe-signup.sh` não versionado; caminho vivo `E2E_USER_EMAIL`/`PASSWORD` + `auth-real.spec.ts`               | **implementado** |
| 272 | DIAG#12 — `_mig_teste.sql` não versionado de propósito (fixture de teste)                                                | **implementado** |
| 273 | DIAG#13 — `migrate-helper` removida em #182 por expor `service_role`; AGENTS.md ainda cita como única `verify_jwt=false` | **implementado** |
| 274 | EA-00#1 — nova seção "Atualização 21/11/2026" anexada ao `ESTADO_ATUAL.md`                                               | **implementado** |
| 275 | EA-00#2 — seção afirma refletir medição da sessão 20–21/11/2026 sobre main + banco de produção                           | **implementado** |
| 276 | EA-00#3 — fonte de verdade declarada: seção + `docs/pendencias/_linha-de-base.md` + `_ordem.md`                          | **implementado** |

## Detalhe por item

### idx 267 — `dryrun-migration.sh`: begin...rollback — **implementado**

- `scripts/diag/dryrun-migration.sh:5-6` — `TOKEN="${SUPABASE_ACCESS_TOKEN:?}"`, `SB_URL="${SB_URL:?}"`:
  falha fechado sem as duas env vars.
- `scripts/diag/dryrun-migration.sh:9-15` — exige argumento, recusa arquivo fora de
  `supabase/migrations/*.sql` (linhas 11-13) e recusa se o arquivo não existe (linha 15).
- `scripts/diag/dryrun-migration.sh:72` — `run "Dry-run: aplica $MIG + privilegios das 24 (ROLLBACK)"
"begin; $(cat "$MIG") $KEEPERS; $VERIFY; rollback;"`: a migration é aplicada dentro de uma transação
  via Management API e a mesma string sempre termina em `rollback;` — nada é persistido mesmo se a
  migration tiver sucesso.
- `scripts/diag/README.md:13` descreve o mesmo contrato (`begin ... rollback`, "a migration aplica, os
  grants resultantes e que nada ficou persistido").
- Tentativa de derrubar: o script poderia "esquecer" de rollback em caso de erro de rede antes do
  `run()` terminar — mas o `rollback;` está dentro da MESMA string SQL enviada em uma única chamada
  HTTP (linha 72), não é um passo separado que possa ser pulado.
- Sem lacuna.

### idx 268 — `SUPABASE_ACCESS_TOKEN` é o token da Management API — **implementado**

- `scripts/diag/README.md:17` — "`SUPABASE_ACCESS_TOKEN` e o token da Management API
  (`secrets.SUPABASE_MANAGEMENT_TOKEN`)."
- `.github/workflows/diag-producao.yml:85,122,141` — jobs `db` e `migracao` (e um terceiro job) definem
  `SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_MANAGEMENT_TOKEN || secrets.SUPABASE_ACCESS_TOKEN }}`.
- `scripts/diag/probe-db.sh` usa `$TOKEN` em `Authorization: Bearer $TOKEN` contra
  `https://api.supabase.com/v1/projects/$REF/database/query` — o endpoint da Management API — mesmo
  padrão usado em `dryrun-migration.sh:44`.
- Lacuna (não derruba o item, é limite declarado): se o secret `SUPABASE_MANAGEMENT_TOKEN` está de fato
  cadastrado no GitHub é **não_verificavel_estaticamente** (settings do repo não são lidos daqui); o
  workflow trata a ausência com `::warning::` (`.github/workflows/diag-producao.yml:95,133,152`) em vez
  de falhar.

### idx 269 — `scripts/db-audit` (psql) não roda por falta de `DESTINO_URL` — **implementado**

- `scripts/diag/README.md:17-19` — "`scripts/db-audit` (psql) ainda nao roda porque `DESTINO_URL` nao
  existe no repositorio ... este e o caminho que funciona hoje para provar 'repo = banco'."
- `scripts/db-audit/psql-safe.mjs:17-20` — `const url = process.env.DESTINO_URL; if (!url) {
console.error('ERRO: DESTINO_URL nao definido no ambiente.'); process.exit(2); }` — todo o pipeline
  psql depende dessa env var e falha fechado sem ela.
- `scripts/db-audit/check-manifest-fresh.test.mjs:176-179` e
  `scripts/db-audit/check-catalog-fresh.test.mjs:165-168` testam exatamente esse caminho ("falha fechado
  sem `DESTINO_URL`").
- `.github/workflows/db-manifesto.yml:53,56-60` — só esse workflow referencia `secrets.DESTINO_URL`, e
  trata a ausência com `::warning::` (ou `::error::` se disparo explícito, linha 58), confirmando que
  depende de um secret cuja existência real no GitHub é não_verificavel_estaticamente.
- `.github/workflows/diag-producao.yml:41-42` — ao contrário, `SB_URL`/`SB_ANON` têm defaults
  (`vars.VITE_SUPABASE_URL || 'https://ookjbflsnoefnsixrspc.supabase.co'`), então os jobs de diag rodam
  mesmo sem nenhum secret configurado — suporta a afirmação de que diag é "o caminho que funciona".
- Lacuna (limite declarado, não derruba): a existência do secret `DESTINO_URL` no GitHub é
  não_verificavel_estaticamente; o que se confirma no código é que `scripts/db-audit` exige
  `DESTINO_URL` e falha fechado sem ela.

### idx 270 — `dryrun-migration.sh` recusa arquivo fora de `migrations/` e com COMMIT/ROLLBACK/END — **implementado**

- `scripts/diag/dryrun-migration.sh:11-14` — `case "$MIG" in supabase/migrations/*.sql|
./supabase/migrations/*.sql) ;; *) echo "recusa: $MIG precisa estar em supabase/migrations/"; exit 2
;; esac`.
- `scripts/diag/dryrun-migration.sh:20-34` — função `fora_dollar()` (awk) isola trechos fora de bloco
  dollar-quoted; `grep -qiE '^[[:space:]]*(commit|end|rollback|start[[:space:]]+transaction)[[:space:]]*;
|^[[:space:]]*\\(c|i|copy|connect)[[:space:]]'` dispara `"recusa: $MIG tem COMMIT/ROLLBACK/END ou
meta-comando psql, o que anularia o ROLLBACK"` e `exit 2` (linha 33).
- Comentário em `scripts/diag/dryrun-migration.sh:17-19` documenta por que um `end;` dentro de um bloco
  PL/pgSQL (`do $tag$ ... end; ... $tag$`) não é pego pelo filtro — está dentro do dollar-quote, e a
  lógica de `fora_dollar()` existe exatamente para não derrubar falso-positivo de PL/pgSQL legítimo.
- `scripts/diag/README.md:20-21` confirma a mesma descrição.
- Sem lacuna.

### idx 271 — `probe-signup.sh` não versionado; caminho vivo `E2E_USER_EMAIL`/`PASSWORD` + `auth-real.spec.ts` — **implementado**

- `find . -iname '*probe-signup*'` em todo o checkout não retorna nenhum arquivo.
- `scripts/diag/` contém apenas `README.md`, `dryrun-migration.sh`, `probe-anon.sh`, `probe-auth.sh`,
  `probe-db.sh`, `probe-edge-env.sh`, `probe-refs.sh` — sem `probe-signup.sh`.
- `scripts/diag/README.md:22-23` declara a ausência como intencional: "`probe-signup.sh` (cria usuario
  em `auth.users` de producao e nao limpa; o caminho vivo e `E2E_USER_EMAIL`/`E2E_USER_PASSWORD` +
  `tests/e2e/auth-real.spec.ts`)".
- `tests/e2e/auth-real.spec.ts:14-15` — `const EMAIL = process.env.E2E_USER_EMAIL ?? ""; const PASSWORD
= process.env.E2E_USER_PASSWORD ?? "";`.
- `tests/e2e/auth-real.spec.ts:19` — `test.skip(!EMAIL || !PASSWORD, "E2E_USER_EMAIL/E2E_USER_PASSWORD
não definidos")` — sem as duas env vars o arquivo inteiro é pulado, não muda o gate padrão do CI.
- Sem lacuna.

### idx 272 — `_mig_teste.sql` não versionado de propósito — **implementado**

- `find . -iname '*_mig_teste*'` em todo o checkout não retorna nenhum arquivo.
- `scripts/diag/README.md:24` declara a ausência como intencional, listada junto com `probe-signup.sh` e
  `migrate-helper` sob "Nao versionados de proposito".
- Lacuna (limite declarado, não derruba): como o arquivo não existe no repo, não há como inspecionar no
  código se algum workflow de fato "já recebe o script" como instrumento de teste — a afirmação de uso é
  textual (README), não verificável por grep de chamador.

### idx 273 — `migrate-helper` removida em #182; AGENTS.md ainda cita como única `verify_jwt=false` — **implementado**

- `find . -ipath '*migrate-helper*'` não retorna nada — `supabase/functions/migrate-helper` não existe
  no HEAD atual.
- `git log --all --oneline | grep migrate-helper` → commit `e8f9298` "fix(seguranca): remove edge
  function migrate-helper (expunha service_role) (#182)"; `git show --stat e8f9298` confirma o commit e
  a mensagem completa ("A funcao migrate-helper era temporaria...").
- `AGENTS.md:103-104` (linha atual, texto idêntico ao citado) — "só `migrate-helper` tem
  `verify_jwt = false`; 201/248 usam `service_role`..." — ainda não atualizado, confirmando a
  inconsistência que o item aponta: a função foi removida mas o texto de regras continua citando-a.
- A lacuna que o item documenta (AGENTS.md desatualizado) é o próprio achado, não uma lacuna da
  verificação.

### idx 274 — nova seção "Atualização 21/11/2026" anexada ao `ESTADO_ATUAL.md` — **implementado**

- `ESTADO_ATUAL.md:37` (HEAD atual `515dc51`; era linha 12 no HEAD `37217c6` citado pelo pedido — o
  deslocamento de 25 linhas vem de uma seção "Atualização 29/11/2026" inserida por commit posterior
  entre os dois HEADs, confirmado por `git diff 37217c6..HEAD -- ESTADO_ATUAL.md`; o texto da seção
  21/11 em si não mudou) — `## 🔄 Atualização 21/11/2026 — estado real medido (Fase 1 do backlog)`
  presente.
- `git log -S"Atualização 21/11/2026" -- ESTADO_ATUAL.md` aponta o commit `4f1a984` "docs: DOC-01
  executado - estado real medido (21/11/2026) (#145)" como o que introduziu a seção.
- Sem lacuna.

### idx 275 — seção afirma refletir medição da sessão 20–21/11/2026 sobre main + banco de produção — **implementado**

- `ESTADO_ATUAL.md:39-40` (era 14-15 no HEAD `37217c6`, mesmo deslocamento do idx 274) — "Esta seção
  anexa o estado real medido na sessão de 20–21/11/2026 (código `main` + banco de produção, verificado
  em vez de presumido)."
- `docs/pendencias/` contém os docs de execução linkados pela própria tabela de origem da seção
  (`AUTO-01-cron-automacao.md`, `BANCO-01-functions-tabelas-inexistentes.md`,
  `CICD-01-cobertura-gate.md`, `DOC-01-estado-defasado.md`, `EST01-stock-alert-backbone.md`,
  `FRONT-01-paginas-orfas.md`, `QUAL-01-mathrandom-todo-mock.md`) — a existência desses arquivos é
  consistente com a afirmação de que há registro de execução por trás da seção.
- Lacuna (limite declarado, não derruba): não é possível confirmar, sem acesso live ao banco (fora do
  escopo desta verificação estática), que toda medição citada foi de fato feita contra "banco de
  produção"; a afirmação textual existe e é consistente com os docs de prova presentes no repo.

### idx 276 — fonte de verdade declarada: seção + `_linha-de-base.md` + `_ordem.md` — **implementado**

- `ESTADO_ATUAL.md:41-43` (era 16-18 no HEAD `37217c6`, mesmo deslocamento) — declara
  `docs/pendencias/_linha-de-base.md` e `docs/pendencias/_ordem.md` como fonte de verdade para agentes
  futuros, junto com a própria seção.
- `ls docs/pendencias/` confirma que ambos os arquivos existem: `_linha-de-base.md` e `_ordem.md`
  (ao lado de `_regras-de-negocio.md` e dos demais docs de execução).
- Sem lacuna.
