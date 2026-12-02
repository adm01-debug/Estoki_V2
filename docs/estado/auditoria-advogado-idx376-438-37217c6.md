# Auditoria — lente "advogado da implementação", idx 376–438, HEAD `37217c6`

> Verificação estática, lida diretamente no checkout em `37217c6` (main de 28/11/2026; o remoto já
> avançou até `6061585` no momento deste commit, mas a medição abaixo é sobre `37217c6`, como pedido).
> Cada item chegou com status proposto por análise automática; a tarefa era tentar provar que o status
> estava ERRADO, só derrubando com evidência arquivo:linha. Nenhum arquivo de código foi alterado por
> esta auditoria — nenhum comando grava no repo além deste documento.

## Resumo

| idx | Título                                                                   | Status proposto               | Status final                      | Mantido |
| --- | ------------------------------------------------------------------------ | ----------------------------- | --------------------------------- | ------- |
| 376 | DP#11 — 2 checks da Vercel por PR                                        | não_verificável_estaticamente | **não_verificável_estaticamente** | sim     |
| 377 | EF#1 — 248 diretórios (246 funções + `_shared/` + `tests/`)              | parcial                       | **parcial**                       | sim     |
| 382 | EF#6 — "as outras 247 funções herdam verify_jwt=true"                    | não_implementado              | **não_implementado**              | sim     |
| 386 | EF#10 — 207/247 importam `_shared/schemas.ts` ou `_shared/validation.ts` | não_implementado              | **não_implementado**              | sim     |
| 387 | EF#11 — 201/247 usam `SUPABASE_SERVICE_ROLE_KEY`                         | parcial                       | **parcial**                       | sim     |
| 388 | EF#12 — 36/247 casam `auth.getUser`/`Authorization`                      | não_implementado              | **não_implementado**              | sim     |
| 397 | EV#2 — deltas de 21/11 (migrations, CI, cobertura, crons, EST01)         | parcial                       | **parcial**                       | sim     |
| 412 | ZC#12 — `invoice-generate` usa `GenericPayloadSchema`                    | parcial                       | **parcial**                       | sim     |
| 419 | ZC#19 — `payment-create` usa `GenericPayloadSchema`                      | parcial                       | **parcial**                       | sim     |
| 438 | INV#001 — `src/stores/` sem store criada, camada sem uso                 | parcial                       | **parcial**                       | sim     |

Nenhum status proposto foi derrubado. Em todos os 10 itens a medição direta no HEAD `37217c6` reproduz
exatamente os números/trechos citados nas evidências originais.

## Detalhe por item

### idx 376 — DP#11 (checks de Vercel no PR) — **não_verificável_estaticamente**

- Os dois checks (`Vercel Agent Review`, `Vercel Preview Comments`) são status de PR na API do GitHub,
  não um artefato presente no checkout. Não há como confirmá-los lendo arquivos do repositório; a tarefa
  também veda acesso a produção/CI externo nesta rodada.
- `docs/agentes/deploy.md:52-53` só registra a observação histórica — não é prova por si, mas também não
  há como contradizê-la estaticamente. Mantido como estava.

### idx 377 — EF#1 (contagem de diretórios em `supabase/functions/`) — **parcial**

- `find supabase/functions -maxdepth 1 -mindepth 1 -type d | wc -l` → **249** (não 248).
- `find supabase/functions -maxdepth 2 -name index.ts | wc -l` → **247** (não 246).
- `find supabase/functions -maxdepth 1 -mindepth 1 -type f` → só `supabase/functions/README.md` (o único
  arquivo não-diretório na raiz, confirmando a diferença entre `ls | wc -l` incluindo o README e
  `ls -d */ | wc -l` só com diretórios).
- `docs/agentes/edge-functions.md:7` ainda afirma "248 diretórios... 246 funções" — número desatualizado
  frente ao HEAD `37217c6`. A estrutura descrita (funções + `_shared/` + `tests/`) está correta; só os
  números do doc estão velhos.

### idx 382 — EF#6 ("as outras 247 funções herdam verify_jwt=true") — **não_implementado**

- `supabase/config.toml:18-58` tem **14** blocos `[functions.<nome>]` com `verify_jwt = false`
  (`alert-expiration`, `carrier-track`, `nfe-import`, `previsao-demanda`, `produtos-sync`,
  `reorder-check`, `safety-stock`, `scanner-ocr`, `send-email-alert`, `stock-alert`,
  `webauthn-auth-options`, `webauthn-auth-verify`, `webauthn-register-options`,
  `webauthn-register-verify`) — contando literalmente as linhas `verify_jwt = false` fora dos comentários
  (linhas 6 e 12, que são texto, não declaração).
- Correção sobre o item original: são **14**, não 13 — nem o comentário do próprio arquivo
  (`supabase/config.toml:6`, "13 das 94 funcoes") bate com a contagem real das 14 declarações abaixo
  dele. A matemática de "247-13=234" também fica "247-14=233".
- `docs/agentes/edge-functions.md:23-33` ainda mostra só `reorder-check` e `stock-alert` e conclui
  "Só isso. Logo: as outras 247 funções herdam `verify_jwt = true`" — afirmação falsa: há 12 outras
  funções com `verify_jwt = false` fora das duas citadas. O bloco de código do doc está desatualizado
  frente ao `config.toml` real.

### idx 386 — EF#10 (import de `_shared/schemas.ts`/`_shared/validation.ts`) — **não_implementado**

- `grep -rlE "_shared/(schemas|validation)" supabase/functions --include=index.ts | wc -l` → **185** (não
  207).
- `grep -rl "_shared/validation" supabase/functions --include=index.ts | wc -l` → **0** — nenhuma função
  importa `_shared/validation.ts`; as 185 importam só `_shared/schemas.ts`.
- `docs/agentes/edge-functions.md:42` cita 207/247 — divergência de 22 funções frente ao código atual.

### idx 387 — EF#11 (uso de `SUPABASE_SERVICE_ROLE_KEY`) — **parcial**

- `grep -rl "SUPABASE_SERVICE_ROLE_KEY" supabase/functions --include=index.ts | wc -l` → **198** (não
  201).
- `docs/agentes/edge-functions.md:44` cita 201/247. Divergência pequena (3 funções), padrão confirmado
  (service_role é majoritário), mas o número exato do doc não bate com o código atual.

### idx 388 — EF#12 (`auth.getUser`/`Authorization` no texto) — **não_implementado**

- `grep -lE "auth\.getUser|Authorization" supabase/functions --include=index.ts -r | wc -l` → **50** (não
  36).
- `docs/agentes/edge-functions.md:45` cita 36/247 — divergência grande (+39%), número defasado frente ao
  código atual.

### idx 397 — EV#2 (deltas de 21/11: migrations, CI, cobertura, crons, EST01) — **parcial**

- `docs/estado/EVIDENCIAS.md:6` contém o texto exatamente como citado ("migrations sob controle, CI
  verde, 0 páginas órfãs, cobertura 6/8/5/6, 2 crons ativos, EST01 aplicado em produção").
- `vitest.config.ts:30-33` — thresholds `lines:6, branches:8, functions:5, statements:6` → bate
  exatamente com "cobertura 6/8/5/6".
- `ESTADO_ATUAL.md:30` (linha 🔴3) registra, com data de 21/11/2026, só 2 crons ativos em produção
  (`db-health-check` e `reorder-check-daily`).
- Migrations posteriores a 21/11/2026 já definem mais jobs no código:
  `supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:33,51,69,87` agenda
  `produtos-sync-catalogo` (`*/30 * * * *`), `reorder-check-daily` (`30 6 * * *`), `stock-alert-daily`
  (`45 6 * * *`) e `alert-expiration-daily` (`0 7 * * *`);
  `supabase/migrations/20261126194000_OBS_refresh_mv_dashboard_cron.sql:30` agenda um 5º job
  (`dashboard-mv-refresh`).
- Lacuna confirmada: "2 crons ativos" é uma medição datada de 21/11; o próprio código de migrations de
  26/11 já define 4-5 jobs distintos. Se esses `cron.schedule` foram de fato aplicados em produção é
  **não verificável estaticamente** (migration é arquivo manual, sem ledger neste repo — AGENTS.md).
  "Migrations sob controle", "CI verde" e "EST01 aplicado em produção" também dependem do estado real do
  banco/CI em produção, fora do escopo desta verificação (acesso a produção vedado na tarefa). "0 páginas
  órfãs" não foi reconferido nesta rodada.

### idx 412 — ZC#12 (`invoice-generate` usa `GenericPayloadSchema`) — **parcial**

- `supabase/functions/invoice-generate/index.ts:5` — `import { GenericPayloadSchema, validateInput }
from "../_shared/schemas.ts";` (único uso do nome no arquivo).
- `supabase/functions/invoice-generate/index.ts:33` — `const invoice: InvoiceRequest = await
req.json();`: corpo lido direto, sem passar por `validateInput`/`GenericPayloadSchema`.
- `grep -n "validateInput" supabase/functions/invoice-generate/index.ts` → nenhuma chamada.
- Nota adicional (fora do pedido, mas relevante): no `origin/main` atual (commit `f1249f5`, posterior a
  `37217c6`) a função ganhou `exigirSessao(req)` (guarda de sessão), mas o import morto de
  `GenericPayloadSchema`/`validateInput` continua sem uso — a lacuna de validação não foi corrigida nem
  na versão mais nova do remoto.

### idx 419 — ZC#19 (`payment-create` usa `GenericPayloadSchema`) — **parcial**

- `supabase/functions/payment-create/index.ts:5` — mesmo import morto de `GenericPayloadSchema`/
  `validateInput`.
- `supabase/functions/payment-create/index.ts:27` — `const payment: PaymentRequest = await
req.json();`: corpo lido direto, sem validação.
- `grep -n "validateInput" supabase/functions/payment-create/index.ts` → nenhuma chamada.
- Mesma nota: em `f1249f5` (origin/main) a função ganhou `exigirSessao(req)`, mas a validação continua
  ausente.

### idx 438 — INV#001 (`src/stores/` sem store, camada sem uso) — **parcial**

- `src/stores/index.ts:1-31` — existe `createStore` genérico e uma instância `appStore` (linhas 25-29),
  exportada em `export default { createStore, appStore }` (linha 31).
- `grep -rn "appStore" src/ --include="*.ts" --include="*.tsx"` fora de `src/stores/index.ts` → nenhum
  resultado: `appStore` nunca é importado/usado em componente, hook ou página.
- `git log --all --oneline -- src/stores/index.ts` → `52b02f6` (bump de dependência, toca o arquivo por
  tabela) e `745c9f2` (commit de auditoria anterior que reintroduziu o arquivo idêntico, sem mudar
  conteúdo). Correção sobre o item original: não é só "um commit original" — há um segundo commit no
  histórico, mas o diff dele é idêntico ao conteúdo atual (confirmado via `git show 745c9f2 --
src/stores/index.ts`), então a conclusão não muda: o arquivo nunca teve edição de conteúdo desde a
  criação.
- A frase "nenhuma store criada" do inventário original é imprecisa: HÁ uma store criada (`appStore`), só
  que morta/sem consumidor — o achado real e ainda válido é "camada sem consumidor", não "camada vazia".

## Comandos usados (reprodutíveis no HEAD `37217c6`)

```
find supabase/functions -maxdepth 1 -mindepth 1 -type d | wc -l            # 249
find supabase/functions -maxdepth 2 -name index.ts | wc -l                 # 247
grep -n "verify_jwt = false" supabase/config.toml | wc -l                  # 14 declarações (+ 2 comentários)
grep -rlE "_shared/(schemas|validation)" supabase/functions --include=index.ts | wc -l   # 185
grep -rl "_shared/validation" supabase/functions --include=index.ts | wc -l             # 0
grep -rl "SUPABASE_SERVICE_ROLE_KEY" supabase/functions --include=index.ts | wc -l       # 198
grep -lE "auth\.getUser|Authorization" supabase/functions --include=index.ts -r | wc -l  # 50
grep -rn "cron.schedule" supabase/migrations/*.sql | tail -10
grep -rn "appStore" src/ --include="*.ts" --include="*.tsx"                # só a declaração
```
