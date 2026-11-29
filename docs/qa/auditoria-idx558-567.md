# Auditoria (advogado da implementação) — idx 558-567 — HEAD 37217c6

Reverificação estática no checkout atual (`/home/user/Estoki_V2`, HEAD `37217c6`, 29/11/2026) dos 10
itens abaixo (`INV#121`–`INV#130`, camada edge-robustez, listados em `docs/qa/01-INVENTARIO.md`),
julgados `parcial`/`não implementado` por análise anterior. Tentativa deliberada de refutar cada
veredito (nomes alternativos, wrappers em `_shared/`, migrations recentes, funções novas desde o
inventário original) — nenhuma achou perna de implementação que derrubasse o veredito proposto. Todos
os 10 mantidos (9 `não implementado`, 1 `parcial`). Critério aplicado como defeito de QA: `implementado`
= corrigido no código; `parcial` = corrigido em parte; `nao_implementado` = defeito continua.

## idx 558 — INV#121 — 0 dos fetch externos com timeout → `nao_implementado`

- `grep -rl 'fetch(' supabase/functions/*/index.ts | grep -v _shared` → 32 arquivos / 54 ocorrências de
  `fetch(` fora de `_shared` (universo cresceu desde o inventário original).
- Nenhum desses 32 arquivos usa `AbortController` nem `signal:` perto do fetch (grep por
  `AbortController\|signal:` em cada um = 0 ocorrências em todos).
- `supabase/functions/_shared/erp.ts:76-77` — `erpFetch` usa `AbortController`/`setTimeout(() =>
  ctrl.abort(), timeoutMs)` (timeout real), mas só é importado por
  `supabase/functions/integration-sap/index.ts` e `supabase/functions/integration-totvs/index.ts`
  (`grep -rl erpFetch supabase/functions/*/index.ts`) — nenhum dos 32 arquivos com fetch bruto usa esse
  wrapper.

**Mantido**: `nao_implementado`.

## idx 559 — INV#122 — funções com fetch sem checar response.ok (8 de 16) → `nao_implementado`

- Dos 32 arquivos com `fetch(` hoje, 8 não contêm `.ok` em nenhum ponto do arquivo: `ai-classify`,
  `ai-completion`, `ai-embedding`, `ai-summarize`, `ai-translate`, `batch-import`,
  `integration-amazon`, `integration-correios` — a contagem "8" do achado original se confirma no HEAD
  atual.
- `supabase/functions/ai-completion/index.ts:16-33` — `const response = await fetch("https://api.
  openai.com/v1/chat/completions", ...)`; linha 29 já consome `response.json()` sem checar
  `response.ok`/`response.status`.
- `supabase/functions/integration-correios/index.ts:26-27` — `const response = await fetch(\`https://
  viacep.com.br/ws/${params.cep}/json/\`); const data = await response.json();` sem checagem de status
  antes de consumir o corpo.

**Mantido**: `nao_implementado`.

## idx 560 — INV#123 — 75 pontos de escrita em edge functions descartam o { error } → `nao_implementado`

- `grep -rn "await .*\.(insert|update|upsert|delete)\(" supabase/functions --include=index.ts | wc -l`
  → 48 chamadas de escrita no padrão `await supabase...insert/update/upsert/delete(`.
- Subconjunto sem `{ error` na mesma linha (heurística própria, mais conservadora que a do inventário
  original): 27 ocorrências.
- `supabase/functions/boleto-generate/index.ts:66` — `.insert({` sem atribuição de `const { error } =`
  ao redor, confirmando o padrão fire-and-forget em escrita.
- Contagem exata de 75 não reproduzida com esta heurística de grep (métodos de contagem diferem), mas o
  padrão qualitativo — escrita sem checar `{ error }` retornado — continua presente em dezenas de
  arquivos no HEAD atual.

**Mantido**: `nao_implementado`.

## idx 561 — INV#124 — 168 edge functions devolvem 400 para erro de servidor → `nao_implementado`

- `grep -rn "status: *400" supabase/functions --include=index.ts | wc -l` → 353 ocorrências; `grep -rl`
  (arquivos) → 189 arquivos.
- `supabase/functions/_shared/bulk.ts:66-71` — `catch (error) { return new Response(JSON.stringify({
  error: (error as Error).message }), { status: 400, headers }); }` dentro de `createBulkHandler`: todo
  erro capturado (incluindo falha de banco/serviço) devolve 400, padrão estrutural usado por todas as
  funções `bulk-*`.
- Não há releitura individual das 168 funções para confirmar cada catch posicional (vs. as ~10 exceções
  com `jsonResponse(body, 500, req)` já documentadas como corretas), mas o padrão estrutural e a alta
  incidência de `status: 400` em catch estão confirmados.

**Mantido**: `nao_implementado`.

## idx 562 — INV#125 — 215 edge functions vazam error.message ao cliente → `nao_implementado`

- `grep -rn "error\.message" supabase/functions --include=index.ts | wc -l` → 142 ocorrências em 117
  arquivos distintos; outros padrões de vazamento (`String(error)`, `` `${error}` ``, `err.message`,
  `e.message`) somam mais 9 arquivos.
- `supabase/functions/_shared/bulk.ts:67` — `JSON.stringify({ error: (error as Error).message })`
  devolvido direto na resposta HTTP, confirmando o padrão estrutural.
- `supabase/functions/ai-completion/index.ts:33-34` — `catch (error) { return new Response(JSON.
  stringify({ error: error.message }), { status: 400, ... }); }` — mesmo padrão.
- Contagem própria (117/142) não bate com os 215 do inventário (grep literal não cobre todas as
  variantes de vazamento); o padrão em si continua confirmado em >100 arquivos.

**Mantido**: `nao_implementado`.

## idx 563 — INV#126 — 44 edge functions com select() sem limit → `nao_implementado`

- `grep -rl "\.select\(" supabase/functions --include=index.ts | wc -l` → 82 arquivos usam `.select(`.
- `grep -rl "\.limit\(" supabase/functions --include=index.ts | wc -l` → 20 arquivos usam `.limit(` —
  ou seja, pelo menos 62 arquivos com `.select()` nunca chamam `.limit()` em nenhum lugar do arquivo.
- 62 (heurística por arquivo) é maior que os 44 do inventário porque o critério real deve ser "select
  sem limit NA MESMA query", não "arquivo nunca usa limit" — não refiz o pareamento query-a-query. Em
  qualquer leitura, o problema (selects sem paginação) continua presente em dezenas de funções.

**Mantido**: `nao_implementado`.

## idx 564 — INV#127 — 0 ocorrências de idempotência em supabase/functions → `parcial`

- `grep -rli idempoten supabase/functions` → 1 arquivo: `supabase/functions/produtos-sync/index.ts`.
- `supabase/functions/produtos-sync/index.ts:16` — comentário explícito "upsert por `sku` (UNIQUE em
  produtos), idempotente"; confirmado no código real nas linhas 289 e 313:
  `admin.from("produtos").upsert(lote, { onConflict: "sku" })` e
  `admin.from("produtos_sync_estado").upsert(...)`.
- `git log --oneline -- supabase/functions/produtos-sync/index.ts` → commit `42085c4` ("feat: replica o
  catalogo mestre de produtos (20.785 SKUs) para produtos (#306)") — função nova, não existia quando o
  achado original (0 ocorrências) foi escrito.
- A idempotência em `produtos-sync` cobre só essa função (upsert por SKU único); as demais ~246 funções
  (`bulk-*`, `payment-create`, webhooks etc.) continuam sem nenhum mecanismo de idempotência (chave de
  idempotência, dedupe de retry etc.).

**Mantido**: `parcial`.

## idx 565 — INV#128 — 100 funções stub devolvendo success:true (18 em produção), diverge de 107/26 → `nao_implementado`

- `docs/qa/01-INVENTARIO.md:126-127` — tabela cita "**107 de 247**" funções stub e "**26**" deployadas
  (lista nominal de 26).
- `docs/qa/01-INVENTARIO.md:475` (parágrafo da mesma camada) — cita "100 funções que são stubs
  devolvendo `success: true` sem executar nada (18 em produção)" — confirma, no próprio documento, a
  divergência interna de contagem (107/26 na tabela vs. 100/18 no texto) apontada pelo item.
- `grep -rl 'success: true' supabase/functions --include=index.ts | wc -l` → 188 arquivos; destes, 117
  não têm `.from(`/`.rpc(`/`.storage` em nenhum ponto do arquivo (padrão de função-stub) — confirma que
  o padrão de base (muitas funções-stub) continua amplamente presente no HEAD atual.
- Recontagem de produção (quantas das 117 estão deployadas hoje) exigiria probe HTTP contra o projeto
  oficial, vedado por esta auditoria. A divergência 107/26 vs. 100/18 é um problema do próprio documento
  (duas passadas de contagem diferentes), não corrigível no código.

**Mantido**: `nao_implementado`.

## idx 566 — INV#129 — _shared/validation.ts é módulo morto (zero funções importam) → `nao_implementado`

- `supabase/functions/_shared/validation.ts:1-56` — define `methodGuard`/`errorResponse`/
  `successResponse`/`parseJsonBody`/`checkRateLimit`, confirmados por leitura integral.
- `grep -rl "_shared/validation" supabase/functions --include=index.ts | wc -l` → 0 — nenhum `index.ts`
  importa este módulo. Nenhuma função nova (ex.: `produtos-sync`) passou a usá-lo.

**Mantido**: `nao_implementado`.

## idx 567 — INV#130 — _shared/cors.ts: handleCors importado por 115 funções e chamado por 0 → `nao_implementado`

- `supabase/functions/_shared/cors.ts:43-48` — define `handleCors(request)`, que devolve `Response` só
  se `method === "OPTIONS"`.
- `grep -rl "handleCors" supabase/functions --include=index.ts | wc -l` → 98 arquivos importam o
  símbolo (inventário citava 115; diferença provável de metodologia de grep).
- `grep -rn "handleCors\(" supabase/functions --include=index.ts | wc -l` → 0 — nenhum `index.ts`
  efetivamente CHAMA `handleCors(...)`.
- `supabase/functions/boleto-generate/index.ts:4` importa `handleCors`, mas nas linhas 38-39 trata
  `OPTIONS` manualmente com `getCorsHeaders(req)`, nunca invocando a função importada — exemplo concreto
  do padrão.
- O núcleo do achado (handleCors importado mas nunca chamado — código morto de fato) está confirmado no
  HEAD atual (0 chamadas).

**Mantido**: `nao_implementado`.
