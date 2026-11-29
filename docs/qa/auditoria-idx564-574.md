# Auditoria (advogado da implementação) — idx 564-574 — HEAD 37217c6

Reverificação estática no checkout atual (`/home/user/Estoki_V2`, HEAD `37217c6`, 2026-11-28) dos 10 itens
abaixo, julgados `parcial`/`não implementado` por análise anterior. Tentativa deliberada de refutar cada
veredito (nomes alternativos, `features/` vs `pages/`, hooks, `_shared/`, migrations recentes,
`cron.schedule`, `invoke<T>(` multi-linha) — nenhum achou perna de implementação que derrubasse o
veredito proposto. Todos os 10 mantidos.

## idx 564 — F175 — 65 funções deployadas sem chamador → `nao_implementado`

- 9 das pastas citadas como prioritárias para despublicar continuam existindo:
  `ls supabase/functions/{bulk-delete,cleanup-old-data,data-migration,external-db-bridge,delete-file,
  create-payment-intent,create-subscription,auth-login,auth-register}` — todas as 9 presentes.
- `supabase/functions/` tem 249 pastas no total; nenhuma baixa documentada em
  `docs/agentes/edge-functions.md` (grep por `despublicad`, `órfã`, `65 funç` sem ocorrência).
- Status de deploy real (200 vs 404) é NÃO VERIFICÁVEL estaticamente — exigiria probe em produção,
  fora do escopo desta tarefa.

**Mantido**: `nao_implementado`.

## idx 566 — F177 — 7 das 25 funções chamadas pelo front só usadas pela SimulationPage → `nao_implementado`

- `src/pages/admin/SimulationPage.tsx:40-61` lista exatamente os cenários health-check, dashboard-stats,
  calculate-kpis, abc-analysis, check-reorder, nfe-import (x2), export-data.
- Grep direcionado por nome de função em `src/` (excluindo a própria SimulationPage) para cada uma das 7:
  `health-check` → 0 hits fora da página; `dashboard-stats` → só `queryKey: ["dashboard-stats"]` em
  `src/features/dashboard/hooks/useDashboard.ts:87` e invalidações de cache em
  `src/features/analytics/hooks/useRealtimeKPIs.ts:86,91,101,129,144`, nenhum `.invoke("dashboard-stats")`;
  `calculate-kpis`, `abc-analysis` (`src/hooks/useABCAnalysis.ts:12`, só `queryKey`), `check-reorder`,
  `nfe-import`, `export-data` → mesmo padrão, zero `.invoke(...)` real fora da SimulationPage.

**Mantido**: `nao_implementado`.

## idx 567 — F178 — cron-daily e batch-import não deployadas, matando queue-process/expiration-check/stock-movement → `nao_implementado`

- `ls supabase/functions/{cron-daily,cron-weekly,batch-import,queue-process,stock-movement}` — as 5
  pastas continuam existindo.
- `supabase/functions/cron-daily/index.ts:24,32,40` continua invocando
  `supabase.functions.invoke("stock-alert")`, `invoke("expiration-check", ...)` e
  `invoke("queue-process", ...)`.
- `git log --oneline -- supabase/functions/cron-daily supabase/functions/batch-import
  supabase/functions/queue-process` → commit mais recente é `52b02f6` (bump de dependência), anterior ao
  achado; nenhuma remoção/depreciação registrada.

**Mantido**: `nao_implementado`.

## idx 568 — F179 — reorder-check (cron) e check-reorder duplicam regra sobre tabela não populada → `parcial`

- `supabase/functions/check-reorder/index.ts:4,7` — ganhou `exigirSessao` (não é mais pública), mas a
  linha 17 continua `.lte("stock_quantity", supabase.rpc("get_reorder_point"))`, passando uma Promise
  como valor de filtro — mesmo bug do achado original.
- `supabase/functions/reorder-check/index.ts:5,10` — ganhou `exigirSessaoOuCron`, mas segue existindo como
  função redundante com `check-reorder`, sem ter sido removida nem reescrita para usar
  `estoque_posicao`/`lotes`.
- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:7-16` — colunas `current_stock`,
  `reorder_point` etc. em `products` nascem com `DEFAULT 0`, sem INSERT populando com dados reais.
- `grep -rc '.from("produtos")' src` soma 23 ocorrências vs `grep -rc '.from("products")' src` soma 0 —
  divergência de schema PT/EN entre UI e as edges de reposição inalterada.

**Mantido**: `parcial` (ganhou autenticação, não a correção de fundo).

## idx 569 — F180 — 12 funções auth-* deployadas sem chamador → `nao_implementado`

- As 12 pastas (`auth-2fa-setup`, `auth-2fa-verify`, `auth-change-password`, `auth-login`, `auth-logout`,
  `auth-refresh-token`, `auth-register`, `auth-reset-password`, `auth-session-list`,
  `auth-session-revoke`, `auth-social-login`, `auth-verify-email`) continuam em `supabase/functions/`.
- `grep -rl` pelos 12 nomes em `src/` → nenhum arquivo retornado.
- `src/hooks/useWebAuthn.ts:93,144,185,236` continua sendo o único consumidor de auth próprio (as 4
  `webauthn-*`), confirmando que o restante segue órfão.

**Mantido**: `nao_implementado`.

## idx 570 — F181 — GenericPayloadSchema aceita qualquer payload → `nao_implementado`

- `supabase/functions/_shared/schemas.ts:733` — `GenericPayloadSchema` ainda é um `z.record(z.unknown())`
  genérico, sem campo descrito.
- `supabase/functions/queue-process/index.ts:19-21` — valida com `GenericPayloadSchema` mas desestrutura
  de `__raw` (não de `__v.data`), ignorando o resultado da validação.
- `grep -rl 'GenericPayloadSchema' supabase/functions/*/index.ts` → 78 arquivos ainda usam o schema
  coringa.

**Mantido**: `nao_implementado`.

## idx 571 — F182 — fetch externo sem timeout fora do erpFetch → `nao_implementado`

- `cd supabase/functions && grep -lE '(^|[^.a-zA-Z])fetch\(' */index.ts` → 32 arquivos; nenhum contém
  `AbortController`/`AbortSignal`/`signal:` (0 matches no grep combinado).
- `supabase/functions/ai-completion/index.ts:17` — `fetch("https://api.openai.com/...")` direto, sem
  timeout.
- `grep -l '_shared/erp' */index.ts` → só `integration-sap` e `integration-totvs` usam o cliente
  resiliente.

**Mantido**: `nao_implementado`.

## idx 572 — F183 — Funções de IA/integração não checam response.ok → `nao_implementado`

- `grep -nE '\.ok\b|\.status\s*[!=]==?\s*[0-9]'` nos 8 arquivos citados (`ai-classify`, `ai-completion`,
  `ai-embedding`, `ai-summarize`, `ai-translate`, `batch-import`, `integration-amazon`,
  `integration-correios`) → zero ocorrências em todos os 8.

**Mantido**: `nao_implementado`.

## idx 573 — F184 — Catch final devolve HTTP 400 também para falha de banco/terceiro → `nao_implementado`

- `supabase/functions/_shared/bulk.ts:66-68` — catch ainda devolve `status: 400` para qualquer exceção.
- `supabase/functions/queue-process/index.ts:98-102` e `supabase/functions/payment-create/index.ts`
  (mesmo padrão) — catch final ainda com `status: 400`.
- `grep -c 'status: 400' */index.ts` soma 189 arquivos com a string vs `status: 500` soma 62.

**Mantido**: `nao_implementado`.

## idx 574 — F185 — Sem idempotência: número de documento gerado com Date.now() → `nao_implementado`

- `grep -rniE 'idempot|Idempotency-Key' supabase/functions/` → só 1 ocorrência, comentário em
  `produtos-sync/index.ts:16` ("idempotente" em texto, não mecanismo de chave).
- `supabase/functions/create-purchase-order/index.ts:21` — `const orderNumber = \`PO-${Date.now()}\`;`
  ainda presente.
- `grep -rlE '\$\{Date\.now\(\)\}' */index.ts` → 12 arquivos ainda derivam número de documento do relógio
  (`carrier-label`, `create-purchase-order`, `create-sales-order`, `invoice-generate`, `merge-pdfs`,
  `packing-start`, `receiving-create`, `shipping-label`, `upload-file`, `upload-image`,
  `upload-multiple`, `wave-planning`).

**Mantido**: `nao_implementado`.

---

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_014nTibV9CSKZddCUv2wsoXf
