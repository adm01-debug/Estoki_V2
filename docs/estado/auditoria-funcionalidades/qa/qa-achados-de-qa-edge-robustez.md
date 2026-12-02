# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — edge-robustez

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 3        | 13         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F049. F049 — 100 de 247 Edge Functions são stubs que devolvem success:true sem executar nada

- **Fonte:** `docs/qa/03-ACHADOS.md:472` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - a maioria dos 89 stubs restantes (incluindo os citados como exemplo no próprio achado: reserve-stock, release-stock, auth-session-revoke, export-products, dashboard-stats, abc-analysis) continua idêntica ao padrão-molde
  - nenhum guard de CI foi adicionado para detectar a assinatura do molde (`function: "<nome>"` sem `.from(`/`fetch(`)
- **Evidência no HEAD:**
  - recontagem no HEAD com a mesma assinatura do achado (`grep -l 'function: "'` + sem `.from(`/`fetch(`) dá 89 arquivos (era 100 — queda de 11, compatível com as correções de webauthn/reorder-check/stock-alert/alert-expiration que saíram da lista)
  - supabase/functions/reserve-stock/index.ts (linhas finais) ainda cria o client e nunca usa, devolvendo `{ success: true, function: "reserve-stock", ...v.data }` sem tocar em `.from(`
  - supabase/functions/auth-session-revoke/index.ts idêntico: devolve success:true sem revogar nenhuma sessão

### F050. F050 — cron-daily e cron-weekly incapazes de reportar falha (supabase-js nunca rejeita)

- **Fonte:** `docs/qa/03-ACHADOS.md:501` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma chamada passou a checar `{ data, error }` ou usar `.throwOnError()`
  - o retorno HTTP continua sempre success:true mesmo quando todas as tarefas 'falham' silenciosamente
- **Evidência no HEAD:**
  - supabase/functions/cron-daily/index.ts:15-42 mantém exatamente o padrão `try { await supabase.from(...)...; tasks.completed.push(...) } catch (e) { tasks.failed.push(...) }` nas 4 tarefas, sem checar `{ error }` nem usar `.throwOnError()`
  - supabase/functions/cron-weekly/index.ts: único catch no arquivo é o try/catch externo da linha 70 (`} catch (error) {`), não há tratamento por tarefa que verifique `error` dos retornos do supabase-js
  - `grep -rn 'throwOnError' supabase/functions/` continua sem ocorrências (comando rodado neste HEAD)

### F051. F051 — escritas no banco sem checar { error } (upsert/insert/update)

- **Fonte:** `docs/qa/03-ACHADOS.md:527` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - amostra de apenas 4 locais nesta sessão; os 75 pontos originais do achado não foram recontados integralmente
- **Evidência no HEAD:**
  - supabase/functions/reorder-check/index.ts:53-61 — upsert ainda sem desestruturar o retorno; função sempre responde success:true mesmo se a gravação falhar
  - supabase/functions/queue-process/index.ts:40,63,75 — update continua como 'await supabase...' solto, sem capturar error
  - supabase/functions/receiving-confirm/index.ts:87 — update ainda sem checar error (linha 97, audit_log, é fire-and-forget aceitável pela própria ressalva do achado)

### F181. F181 — GenericPayloadSchema aceita qualquer payload em dezenas de edge functions

- **Fonte:** `docs/qa/03-ACHADOS.md:1832` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma das ~78 funções recebeu schema específico ou .strict() no lugar do GenericPayloadSchema
  - queue-process continua ignorando o resultado da validação
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:733-737 — GenericPayloadSchema ainda é `z.record(z.unknown()).refine(len<=100_000)`, sem descrever campo nenhum
  - supabase/functions/queue-process/index.ts:19-21 — ainda desestrutura de `__raw` (não de `__v.data`) após validar com GenericPayloadSchema
  - grep -rl 'GenericPayloadSchema' supabase/functions/*/index.ts → 78 arquivos ainda usam o schema coringa

### F182. F182 — fetch externo sem timeout em todas as funções que não usam erpFetch

- **Fonte:** `docs/qa/03-ACHADOS.md:1853` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - erpFetch não foi promovido a cliente HTTP padrão; as demais ~30 funções com fetch externo continuam sem timeout/retry/circuit breaker
- **Evidência no HEAD:**
  - cd supabase/functions && grep -lE '(^\|[^.a-zA-Z])fetch\(' */index.ts → 32 arquivos; nenhum deles contém AbortController/AbortSignal/signal: (grep via xargs retornou 0 matches)
  - supabase/functions/ai-completion/index.ts:16-19 — fetch direto à OpenAI sem AbortController/timeout
  - grep -l '_shared/erp.ts' */index.ts → apenas integration-sap e integration-totvs ainda usam o cliente resiliente

### F183. F183 — Funções de IA/integração não checam response.ok e tratam erro de terceiro como sucesso

- **Fonte:** `docs/qa/03-ACHADOS.md:1873` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma das 8 funções passou a checar !response.ok antes do .json()
- **Evidência no HEAD:**
  - grep -nE '\.ok\b\|\.status\s*[!=]==?\s*[0-9]' nos 8 arquivos citados (ai-classify, ai-completion, ai-embedding, ai-summarize, ai-translate, batch-import, integration-amazon, integration-correios) → nenhuma ocorrência em nenhum deles
  - supabase/functions/ai-completion/index.ts:27-32 — vai de `await response.json()` direto para a resposta 200, sem checar `response.ok`

### F184. F184 — Catch final devolve HTTP 400 também para falha de banco/terceiro

- **Fonte:** `docs/qa/03-ACHADOS.md:1895` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - bulk.ts e os demais catches finais citados continuam usando 400 em vez de 500/502/409 conforme a origem do erro
- **Evidência no HEAD:**
  - supabase/functions/_shared/bulk.ts:66-71 — catch ainda devolve `status: 400` para qualquer exceção (afeta as 6 funções bulk-*/batch-processor)
  - supabase/functions/queue-process/index.ts:98-102 e supabase/functions/payment-create/index.ts:80-85 — catch final ainda com `status: 400`
  - grep -c 'status: 400' */index.ts → 189 arquivos com a string, vs 'status: 500' → 62

### F185. F185 — Sem idempotência: número de documento ainda gerado com Date.now()

- **Fonte:** `docs/qa/03-ACHADOS.md:1917` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma função aceita header Idempotency-Key; números de documento continuam derivados do relógio, não de sequência/UUID
- **Evidência no HEAD:**
  - grep -rniE 'idempot\|Idempotency-Key' supabase/functions/ → só 1 ocorrência, e é um comentário em produtos-sync/index.ts:16 ('idempotente' no texto, não um mecanismo de chave)
  - supabase/functions/create-purchase-order/index.ts:21 — `const orderNumber = \`PO-${Date.now()}\`;` ainda presente
  - grep -rlE '\$\{Date\.now\(\)\}' */index.ts → ainda 12 arquivos usando Date.now() para número de documento

### F186. F186 — error.message do Postgres ainda devolvido ao cliente em quase todas as funções

- **Fonte:** `docs/qa/03-ACHADOS.md:1937` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - bulk.ts:67, queue-process:99, payment-create:81 e as demais citadas continuam devolvendo error.message cru em vez de mensagem genérica
- **Evidência no HEAD:**
  - supabase/functions/adjust-inventory/index.ts:90-94 — catch ainda devolve `{ error: 'Erro ao processar ajuste', message: error.message }`
  - grep -l '_shared/logger.ts' */index.ts → ainda só db-alert-monitor e metrics importam o módulo de redação (2 funções)
  - grep -rlE 'error\.message' */index.ts → 117 arquivos ainda interpolam a mensagem da exceção na resposta

### F187. F187 — Funções públicas (verify_jwt=false) sem limite de leitura e sem rate limit

- **Fonte:** `docs/qa/03-ACHADOS.md:1960` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - selects de stock-alert/reorder-check continuam sem .limit(500)
  - nenhuma importa _shared/rate-limit.ts
- **Evidência no HEAD:**
  - supabase/config.toml agora lista 13 funções com verify_jwt=false (não mais 2), entre elas stock-alert e reorder-check
  - supabase/functions/stock-alert/index.ts:8-12 e reorder-check/index.ts:6-11 — ambas agora chamam `exigirSessaoOuCron(req)` (supabase/functions/_shared/auth.ts:77-80), que exige sessão de usuário OU o header `x-cron-secret` comparado em tempo constante (auth.ts:62-71) — fecha o acesso anônimo descrito no achado
  - supabase/migrations/20261126120000_SEC_cron-header-x-cron-secret.sql e 20261126190000_PERF_cron_timeout_pgnet.sql — os cron jobs que chamam stock-alert/reorder-check agora enviam 'x-cron-secret' via vault.decrypted_secrets

### F335. F335 — Os mesmos 6 arquivos continuam importando validateInput/schema sem nunca chamar — validação morta

- **Fonte:** `docs/qa/03-ACHADOS.md:3419` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Substituir o if manual por validateInput com schema específico por função (ex.: schema de pagamento para payment-create)
- **Evidência no HEAD:**
  - Script de verificação (`for f in grep -l validateInput .../index.ts; [ grep -cE 'validateInput\(' $f -eq 0 ]`) no HEAD retorna exatamente os mesmos 6: edi-process, invoice-generate, payment-create, receiving-confirm, receiving-create, receiving-putaway.
  - supabase/functions/payment-create/index.ts:5 importa `GenericPayloadSchema, validateInput`; linhas 28-30 continuam com `if (!payment.amount \|\| !payment.method \|\| !payment.customer) throw ...` manual, sem chamar validateInput — `amount` negativo ou string ainda passa.

### F336. F336 — receiving-confirm continua com updates em paralelo sem transação e sem filtrar pelo receiving_id

- **Fonte:** `docs/qa/03-ACHADOS.md:3442` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar .eq("receiving_id", receiving_id) no update de receiving_items (linha ~69)
  - Checar erro nos updates/insert sem error-check (linhas 87-94, 97-103)
  - Trocar os N updates por uma RPC transacional — DDL em produção, decisão do dono
- **Evidência no HEAD:**
  - supabase/functions/receiving-confirm/index.ts:57-71 (update de receiving_items dentro do `items.map` + `Promise.all`) ainda só tem `.eq("id", item.item_id)`, sem `.eq("receiving_id", receiving_id)`.
  - supabase/functions/receiving-confirm/index.ts:84-91 (update de `receivings`) e :94-100 (insert em `audit_log`) continuam sem checar `{ error }`.
  - Import de validateInput (linha 5) continua sem uso — mesmo problema do F335 neste mesmo arquivo.

### F337. F337 — queue-process continua sem lock atômico no claim do job; handlers com Math.random seguem fictícios

- **Fonte:** `docs/qa/03-ACHADOS.md:3467` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar .eq("status","pending") ao update que faz o claim do job (linha ~42)
  - Implementar handlers reais ou marcar failed com motivo no default em vez de Math.random()/completed
- **Evidência no HEAD:**
  - supabase/functions/queue-process/index.ts: o update que marca `status: "processing"` continua só com `.eq("id", job.id)` (sem `.eq("status","pending")`); o `.eq("status","pending")` que existe no arquivo é da query de SELECT (linha 27), não do UPDATE de claim — dois workers concorrentes ainda podem pegar o mesmo job.
  - O case `sync_inventory` continua `result = { synced_items: Math.floor(Math.random() * 100) }` — dado fictício preservado.
  - Agora há validateInput chamado (linhas novas) e um try/catch por job que marca `failed`, mas como nenhuma operação no bloco lança (updates não lançam, switch é só atribuição), o catch segue praticamente inalcançável como no achado original.

### F338. F338 — erpFetch ainda não registra falha no ramo de retry (408/429/5xx); circuito continua demorando a abrir

- **Fonte:** `docs/qa/03-ACHADOS.md:3495` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Chamar recordFailure(host) antes do continue no ramo de retry (linha ~82)
- **Evidência no HEAD:**
  - supabase/functions/_shared/erp.ts: bloco `if (retryOn.includes(res.status) && attempt < retries) { await sleep(backoff(attempt)); continue; }` continua sem chamar `recordFailure(host)` antes do `continue`.
  - BREAKER_THRESHOLD ainda é 5 (linha ~29); `recordFailure` só é chamado no catch de exceção e no `else recordFailure(host)` do caminho não-retryável — o caminho de retry (o mais comum) continua sem contabilizar.

### F339. F339 — db-alert-monitor e health continuam sem try/catch no handler; adoção de withLogging continua 2/247

- **Fonte:** `docs/qa/03-ACHADOS.md:3519` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Envolver os handlers de db-alert-monitor e health em try/catch que devolva 500 com getCorsHeaders(req), mantendo withLogging por fora
- **Evidência no HEAD:**
  - supabase/functions/db-alert-monitor/index.ts: `grep -n 'try\\|catch'` não retorna nenhum try/catch dentro do handler; linha 94 continua `Deno.serve(withLogging("db-alert-monitor", handler))` sem proteção.
  - supabase/functions/health/index.ts (5-21): handler inteiro sem try/catch, segue igual.
  - `grep -l withLogging supabase/functions/*/index.ts` retorna 2 arquivos (db-alert-monitor, metrics) — mesma contagem 2/247 do achado original; metrics/index.ts:209 é o Deno.serve, linha igual à citada.

### F340. F340 — Edge functions continuam fora do lint/typecheck; agora há deno test bloqueante, mas só sobre _shared/, não sobre os 247 index.ts

- **Fonte:** `docs/qa/03-ACHADOS.md:3540` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Adicionar um passo que rode deno check (ou deno lint) sobre supabase/functions/**/index.ts, não apenas sobre _shared/
- **Evidência no HEAD:**
  - eslint.config.js:17 continua ignorando `supabase/functions/**`; tsconfig.app.json:23 `include: ["src"]` e tsconfig.node.json:10 não cobrem supabase/functions — igual ao achado.
  - Mudança desde o achado: .github/workflows/qa.yml agora tem step 'Instalar Deno' + 'Testes das Edge Functions (deno)' (`deno test --allow-all --node-modules-dir=none supabase/functions/_shared/`, id `deno`) e o bloco final `Falhar se qualquer verificação crítica quebrou` exige `steps.deno.outcome == success` — ou seja, já existe uma guarda Deno que barra a PR. Commit: `ad723f5` — "ci: roda os 49 te
  - Mas esse step roda `deno test` apenas sobre `supabase/functions/_shared/` (comentário no próprio workflow linhas ~102-104: "9 arquivos supabase/functions/_shared/*_test.ts"), não `deno check`/lint sobre os 247 `index.ts` das funções — então o núcleo do achado (as funções em si, 247 arquivos index.ts, sem lint/typecheck) continua verdadeiro.
