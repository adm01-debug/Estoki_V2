# Plano de 190 etapas (front-end e contratos) — F5 · Contratos e hardening das demais funções (E-091 → E-118)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 14       | 14         | 0                |

Etapas de `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` cuja ação ou aceite **não** está implementada no HEAD.

### E-091. E-091 Inventário executável de funções × estado do contrato

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:272` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - script scripts/contract-inventory.mjs inexistente
  - documento docs/contratos/INVENTARIO.md inexistente
  - nenhuma das colunas pedidas (body/schema/status erro/withLogging/rate limit/auth/contract test/deployada) existe
- **Evidência no HEAD:**
  - find /home/user/Estoki_V2 -iname '_contract-inventory_' (fora node_modules) não retorna nada — scripts/contract-inventory.mjs não existe
  - find /home/user/Estoki_V2 -iname 'INVENTARIO.md' não retorna nada — docs/contratos/ não existe no HEAD 37217c6

### E-092. E-092 Priorização: só deployado entra em F5 (token Management)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:274` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - coluna 'deployada' não existe porque o inventário (E-091) não existe
  - sem script para consumir token Management API e classificar funções
  - status de deploy real depende de produção/token do dono — mas isso é adicional, o pré-requisito em código já está ausente
- **Evidência no HEAD:**
  - Depende do script de E-091, que não existe (ver idx 90)
  - grep por 'api.supabase.com' só aparece em scripts/db-audit/aplicar-pendentes.mjs, scripts/edge/definir-env.sh e scripts/diag/probe-*.sh — nenhum relacionado a marcar 'deployada: sim/não' em inventário de funções

### E-093. E-093 Lote A auth-* (12 funções) — schema estrito + contract tests

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:276` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - .strict() ausente em todos os schemas de auth-*
  - auth-logout sem Zod (confirmado)
  - 7/12 sem contract test: auth-2fa-setup, auth-change-password, auth-logout, auth-session-list, auth-session-revoke, auth-social-login, auth-verify-email
- **Evidência no HEAD:**
  - supabase/functions/auth-login/index.ts:4 usa LoginSchema de _shared/schemas.ts (padrão-referência confirmado)
  - supabase/functions/auth-logout/index.ts: sem nenhum import de Schema ou zod — ainda sem validação, exatamente o problema descrito no item
  - grep -c 'strict()' supabase/functions/_shared/schemas.ts = 0 — nenhum schema do arquivo usa .strict() em nenhuma das 12 funções

### E-094. E-094 Lote B inventory-* (9) + adjust-inventory

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:278` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 7/10 sem contract test (inventory-batch-adjust, inventory-count, inventory-reconcile, inventory-release, inventory-snapshot, inventory-sync, inventory-valuation)
- **Evidência no HEAD:**
  - As 10 funções (inventory-batch-adjust, inventory-count, inventory-reconcile, inventory-release, inventory-reserve, inventory-snapshot, inventory-sync, inventory-transfer, inventory-valuation, adjust-inventory) usam algum Schema (grep 'Schema' ≥2 ocorrências em cada index.ts)
  - find -iname '*contract*test*' mostra contract.test.ts só para inventory-reserve, inventory-transfer e adjust-inventory (3 de 10)

### E-095. E-095 Lote C picking-* (7) — fim da dependência da RPC inexistente

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:280` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - bug raiz (RPC decrease_location_stock inexistente) continua presente
  - 6/7 com schema genérico, não específico
  - 6/7 sem contract test
- **Evidência no HEAD:**
  - supabase/functions/picking-confirm/index.ts:43 ainda chama 'await supabase.rpc("decrease_location_stock", ...)'
  - grep -rln 'decrease_location_stock' supabase/ só retorna o próprio supabase/functions/picking-confirm/index.ts — a RPC continua inexistente em supabase/migrations/ (0 ocorrências)
  - picking-assign, picking-batch, picking-cancel, picking-optimize, picking-skip, picking-split usam GenericPayloadSchema (schema genérico, não tarefa_id/quantidade/scanned_code específicos); só picking-confirm usa schema específico (PickingConfirmSchema, _shared/schemas.ts:153)

### E-096. E-096 Lote D receiving-* (6) + nfe-* (7)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:282` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 6 receiving-* sem schema específico
  - 12/13 do lote sem contract test
- **Evidência no HEAD:**
  - _shared/schemas.ts:64-74 NfeImportSchema valida access_key com regex /^\d{44}$/ (44 dígitos) e exige xml_content ou access_key — usado em supabase/functions/nfe-import/index.ts:5,23
  - nfe-cancel, nfe-correct, nfe-distribution, nfe-manifest, nfe-process, nfe-validate usam NfeActionSchema genérico, não schema específico de XML malformado
  - receiving-cancel, receiving-confirm, receiving-create, receiving-inspect, receiving-putaway, receiving-reject: todas usam GenericPayloadSchema (import confirmado em cada index.ts), não schema próprio

### E-097. E-097 Lote E shipping-* (6) + carrier-* (9)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:284` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 502/upstream_error não implementado em nenhuma das 15 funções
  - nenhuma das 6 shipping-* tem contract test
- **Evidência no HEAD:**
  - supabase/functions/_shared/correios.ts existe (referência usada pelo item)
  - grep -rln '502' supabase/functions/carrier-* supabase/functions/shipping-* não retorna nenhum arquivo — nenhuma função devolve 502/upstream_error
  - supabase/functions/carrier-quote-correios/index.ts:14 ainda devolve status 400 em erro — exatamente o comportamento que o item pede para trocar e que continua como estava

### E-098. E-098 Lote F report-* (14) — ReportQuerySchema comum

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:286` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - schema comum ReportQuerySchema inexistente
  - validação de intervalo/422 inexistente
  - report-valuation sem validação
  - zero contract test nas 14 funções
- **Evidência no HEAD:**
  - ls supabase/functions/_shared/contracts/ não existe — não há _shared/contracts/reports.ts nem ReportQuerySchema em nenhum arquivo do repo (grep sem ocorrências)
  - Cada função (report-daily/index.ts:13, report-monthly, report-inventory etc.) define seu PRÓPRIO schema local RelatorioPeriodoSchema/RelatorioExportSchema com campos start_date/end_date/limit — não o schema comum pedido (periodo{from,to}, warehouse_id, format enum json\|csv\|xlsx\|pdf, limit≤5000)
  - grep por 'refine\|status: 422' em report-daily/index.ts e report-monthly/index.ts não retorna nada — não há validação de intervalo invertido nem 422 com fields[].path='periodo'

### E-099. E-099 Lote G alert-* (7) + check-* + cleanup-* — autorização de cron

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:288` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 10/11 funções do lote ainda sem autorização de cron (alert-monitor, alert-pending-orders, alert-productivity, alert-quality, alert-sla-breach, alert-stock-low, check-permission, check-reorder, cleanup-old-data, cleanup-sessions)
  - check-reorder e alert-stock-low (nomes que o item cita) continuam abertos — só os irmãos reorder-check/stock-alert foram fechados
  - demais funções sem contract test
- **Evidência no HEAD:**
  - grep -n 'X-Cron-Key\|CRON_KEY\|cron' nos 7 alert-* (expiration, monitor, pending-orders, productivity, quality, sla-breach, stock-low), check-permission, check-reorder, cleanup-old-data e cleanup-sessions: nenhuma ocorrência de autenticação por cron — a única linha encontrada é cleanup-sessions/index.ts:75 'cron_logs' (tabela de log, não autenticação)
  - contract.test.ts existe só para alert-monitor (1 de ~12 funções do lote)
- **Contestação adversarial mudou o status:** O veredito original usa grep case-sensitive 'X-Cron-Key\|CRON_KEY\|cron' que FALHA em detectar autenticação de cron real por causa de capitalização. supabase/functions/alert-expiration/index.ts:6,13 importa e chama `exigirSessaoOuCron` de _shared/auth.ts:77-80, que por sua vez chama `veioDoCron` (auth.ts:62-71): compara header 'x-cron-secret' contra Deno.env CRON_SECRET em tempo constante. Isso é

### E-100. E-100 Lote H ai-* (8)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:290` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - model hardcoded nas 8 funções
  - 502 upstream_error ausente
  - rate limit 'ai' inexistente
  - 7/8 sem contract test
- **Evidência no HEAD:**
  - supabase/functions/ai-assistant/index.ts:4,15 usa AiAssistantSchema (_shared/schemas.ts) e exigirSessao — há validação e auth
  - supabase/functions/ai-assistant/index.ts linha com 'model: "google/gemini-2.5-flash"' — model é hardcoded, não um enum configurável
  - supabase/functions/ai-assistant/index.ts: '!response.ok' lança Error genérico, capturado no catch final que devolve status 500 — não 502 upstream_error

### E-101. E-101 — Lote I: integration-* restantes (5) + generate-* (8)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:292` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - integration-* (6) usam schema genérico IntegrationActionSchema, não discriminated union por ação
  - zero contract test nas 14 funções (Aceite pede 78 casos)
- **Evidência no HEAD:**
  - supabase/functions/integration-amazon/index.ts:26-97 — usa `const { action, ... } = __raw` e `switch(action)` manual, sem Zod, sem `z.discriminatedUnion`
  - grep "zod" nos 13 index.ts (integration-amazon, integration-correios, integration-ifood, integration-rappi, integration-sap, integration-totvs, generate-barcode, generate-csv, generate-excel, generate-pdf-report, generate-pick-list, generate-putaway-list, generate-report, generate-sku) → 0 ocorrências em todos
  - nenhum dos 14 diretórios tem pasta `tests/` (ls supabase/functions/<fn>/tests → vazio em todos)
- **Contestação adversarial mudou o status:** O veredito original se apoia em grep -ci 'zod' == 0 nos 14 arquivos, mas isso só prova ausência de import direto de 'zod' no texto do arquivo — não ausência de validação. As 8 generate-* IMPORTAM schemas específicos de _shared/schemas.ts com validação real por campo: GenerateBarcodeSchema (schemas.ts:528-533, enum de formatos CODE128/EAN13/etc, width/height limitados), GenerateCsvSchema (535-540,

### E-102. E-102 — Lote J: wave-* (6) + create-* (7)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:294` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - nenhum schema tem .strict()
  - nenhuma idempotência por chave natural / 409 em nenhuma das 13 funções
  - 5/6 wave-* ainda usam schema genérico sem validação de campo (wave-cancel, wave-merge, wave-planning, wave-release, wave-split)
- **Evidência no HEAD:**
  - grep '.strict()' e grep '409\|conflict' nos 13 index.ts (wave-cancel, wave-merge, wave-optimize, wave-planning, wave-release, wave-split, create-customer, create-lot, create-payment-intent, create-purchase-order, create-sales-order, create-shipment, create-subscription) → 0 ocorrências em todos
  - supabase/functions/create-lot/index.ts só trata 42501 (RLS) em erro, nada de duplicata/409 (grep -in '409\|idempot\|duplicat' → vazio)
- **Contestação adversarial mudou o status:** Confirmado grep '.strict()' e grep -i '409\|conflict' = 0 em todos os 13 arquivos, e create-lot/index.ts só trata 42501 (RLS), sem 409/idempotência — essa parte do veredito original está certa. Mas a conclusão 'nao_implementado' ignora que 6 das 7 create-* JÁ TÊM schema específico com validação real por campo: CreateLotSchema (schemas.ts:468-475: lotNumber, productId uuid, quantity positive), além

### E-103. E-103 — 8 stubs integration-{accounting,ecommerce,erp,marketplace} e notification-{email,push,sms,whatsapp}

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:296` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - integration-accounting, integration-ecommerce, integration-erp, integration-marketplace, notification-push, notification-sms, notification-whatsapp seguem stub sem validação Zod, sem try/catch útil além de genérico, sem lógica de negócio
  - nota do Aceite com grep de aspas em 'ok: true' continua válida — sintaxe JS sem aspas no código real
- **Evidência no HEAD:**
  - supabase/functions/notification-email/index.ts:1-68 — reimplementado de verdade (Zod, exigirSessao, Resend via fetch), confirmado no commit 602f804 (PR #366, 'notification-email dispara via Resend')
  - supabase/functions/integration-accounting/index.ts:1-20, integration-ecommerce, integration-erp, integration-marketplace — ainda 20 linhas, só `return new Response(JSON.stringify({ ok: true, fn: "<nome>" }))`
  - supabase/functions/notification-push/index.ts:1-20 e notification-sms, notification-whatsapp — mesmo stub de 20 linhas com `{ ok: true, fn: ... }`

### E-104. E-104 — Pares redundantes PT/EN de edge functions

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:298` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma remoção dos 3 pares redundantes; nenhum registro de decisão/inventário encontrado
- **Evidência no HEAD:**
  - ls supabase/functions mostra os dois lados ainda existindo: demand-forecast E previsao-demanda; reorder-check E check-reorder; rate-limit E rate-limiter
  - supabase/config.toml:27 ([functions.previsao-demanda]) e :33 ([functions.reorder-check]) — ambos os nomes de cada par ainda configurados/deployados
  - expiration-check existe mas check-expiration não existe no checkout (só há alert-expiration) — esse par específico do texto já não se aplica tal como descrito

### E-105. E-105 — _shared/cors.ts: recusar origem desconhecida

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:300` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - comportamento ainda não é 'sem header de CORS' para origem desconhecida, só 'não reflete a origem do atacante'
  - log cors_origin_rejected inexistente
- **Evidência no HEAD:**
  - supabase/functions/_shared/cors.ts:20-26 — `origensPermitidas()` já lê `APP_ORIGINS` do env além da lista estática (parte do Ação feita, commit d755443)
  - supabase/functions/_shared/cors.ts:32 — `const allowedOrigin = permitidas.includes(origin) ? origin : permitidas[0];` continua devolvendo um header `Access-Control-Allow-Origin` (o primeiro da lista) para origem desconhecida, em vez de omitir o header
  - supabase/functions/_shared/cors_test.ts:25-30 — teste 'origem desconhecida nao e refletida' confirma explicitamente que o comportamento atual é devolver `origensPermitidas()[0]`, não ausência de header

### E-106. E-106 — methodGuard em todas as funções

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:302` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - utilitário methodGuard citado no texto da etapa continua com 0 uso real
  - mesmo somando o padrão equivalente, cobertura é de só ~12% das funções
- **Evidência no HEAD:**
  - supabase/functions/_shared/validation.ts:6 — função `methodGuard` existe mas grep -rn 'methodGuard' em supabase/ (fora da própria definição) → 0 chamadores
  - grep -rl 'metodoNaoPermitido' supabase/functions --include=index.ts \| wc -l → 30 (de ~249 funções) usam o padrão equivalente (via envelope.ts), não `methodGuard`

### E-107. E-107 — Timeout e AbortController em toda chamada externa

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:304` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - _shared/http.ts com fetchWithTimeout não existe
  - nenhuma função com fetch externo direto tem timeout
  - sem resposta 504 upstream_timeout em nenhum lugar
- **Evidência no HEAD:**
  - supabase/functions/_shared/ não contém arquivo http.ts (ls _shared completo não lista http.ts)
  - grep -rn 'fetchWithTimeout' supabase/functions --include=index.ts → 0 ocorrências
  - supabase/functions/integration-mercado-livre/index.ts:47,52,61,66,76,86,100 — chamadas `fetch(...)` diretas ao Mercado Livre, nenhuma com AbortController/timeout

### E-108. E-108 — Idempotência em funções que escrevem

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:306` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum utilitário de idempotência; nenhuma função create-_/wave-_/inventory-* aceita Idempotency-Key; nenhuma migration de tabela idempotency_keys
- **Evidência no HEAD:**
  - grep -rni 'idempotency\|Idempotency-Key\|withIdempotency\|idempotency_keys' supabase/functions --include=*.ts → 0 ocorrências em todo o repositório

### E-109. E-109 — Erros de banco mapeados para status

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:308` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - mapPgError(error) em _shared/http.ts não existe (arquivo nem existe)
  - tratamento de código Postgres ad hoc em só 2 das ~249 funções, sem cobrir outros códigos (23514/PGRST116/404/422)
- **Evidência no HEAD:**
  - grep -rn 'mapPgError' supabase/functions → 0 ocorrências (utilitário compartilhado não existe)
  - supabase/functions/webauthn-register-verify/index.ts:111 — trata `insertError.code === "23505"` isoladamente, sem utilitário compartilhado
  - supabase/functions/create-lot/index.ts:59 — trata `code === "42501"` (RLS) isoladamente, só nessa função

### E-110. E-110 — "Linha afetada" obrigatória em update/delete

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:310` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - os dois call sites citados (pickingService.ts e ConferenciaRecebimento.tsx) não foram migrados
  - utilitário Deno equivalente (_shared/db.ts) não existe
  - sem lint rule (E-111) cobrando o uso
- **Evidência no HEAD:**
  - src/lib/exigirLinhaAfetada.ts + src/lib/**tests**/exigirLinhaAfetada.test.ts — utilitário e teste existem (citados no texto da etapa, confirmados em disco)
  - grep -rl 'exigirLinhaAfetada' src → usado em src/services/orderService.ts, src/pages/customers/CustomersPage.tsx, src/pages/warehouses/WarehousesPage.tsx, src/pages/categories/CategoriesPage.tsx
  - src/features/picking/services/pickingService.ts:70 — `supabase.from("tarefas").update(updates).eq("id", taskId)` ainda sem `.select()` nem `exigirLinhaAfetada` (o caso citado no texto como causa do 'sucesso falso')

### E-111. E-111 — Regra de ESLint: .update(/.delete( exigem .select(

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:312` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma regra de lint criada; npx eslint src não sinalizaria esse caso hoje
- **Evidência no HEAD:**
  - eslint.config.js:1-47 (lido integralmente): nenhuma regra `no-restricted-syntax`/plugin local sobre `.update(`/`.delete(`/`.select(`
  - scripts/eslint-rules/ não existe: `find` não retornou nada

### E-112. E-112 — Regra de ESLint: .from( fora de services/

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:314` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - baseline e regra inexistentes; arquivo novo com .from( em components/ não falharia no lint hoje
- **Evidência no HEAD:**
  - eslint.config.js:1-47: nenhuma regra `no-restricted-imports`/`no-restricted-syntax` proibindo `supabase.from(`
  - .eslint-from-baseline.json não existe no repo (find vazio)

### E-113. E-113 — Regra/guarda: .limit() obrigatório em listagem

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:316` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Script, baseline e wiring no qa.yml inexistentes
- **Evidência no HEAD:**
  - scripts/audit-queries.mjs não existe (find vazio)
  - .query-audit-baseline.json não existe
  - .github/workflows/qa.yml (lido 1-230): não há step de audit de `.limit()`

### E-114. E-114 — Deno lint/fmt no CI

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:318` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum job de deno lint/fmt --check presente, informativo ou bloqueante
- **Evidência no HEAD:**
  - grep -n 'deno lint\|deno fmt' .github/workflows/*.yml → nenhum resultado
  - .github/workflows/qa.yml:104-112 só tem 'Testes das Edge Functions (deno)' (`deno test`), não lint/fmt

### E-115. E-115 — Cobertura de contrato no qa-report

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:320` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Relatório não mede % com schema específico, contract test, 422 ou auth
- **Evidência no HEAD:**
  - scripts/qa-report.mjs tem 55 linhas; grep por 'schema\|422\|auth\|contract\|contrato' não retornou nada (exit 1)

### E-116. E-116 — Padronizar serve e versão da std

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:322` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - 229 arquivos ainda em deno.land/std@0.168.0 (não migrados para Deno.serve), sem import map único
- **Evidência no HEAD:**
  - grep -rln 'deno.land/std@0.168.0' supabase/functions → 229 arquivos
  - grep -rln 'Deno.serve' supabase/functions --include=index.ts → 22 arquivos
  - find supabase/functions -maxdepth 1 -iname 'deno.json*' → vazio (sem import map único)

### E-117. E-117 — verify_jwt auditado por função

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:324` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - verify_jwt permanece false em reorder-check/stock-alert, protegido por guarda em código (caminho diferente do pedido original de voltar a true)
  - docs/agentes/edge-functions.md:21-35 desatualizado e inconsistente com supabase/config.toml real
- **Evidência no HEAD:**
  - supabase/functions/reorder-check/index.ts:9-11 e stock-alert/index.ts:9-11 chamam `exigirSessaoOuCron(req)`
  - supabase/functions/_shared/auth.ts:42-48 `exigirSessao` devolve 401 'sessao obrigatoria' quando não há sessão nem service role; `exigirSessaoOuCron` (auth.ts:77-80) só libera com `x-cron-secret` válido — chamada anônima a reorder-check/stock-alert → 401 (código confere com o Aceite)
  - supabase/migrations/20261126090000_SEC_edges-cron-com-credencial.sql: cron agora manda Bearer com service_role via `cron.schedule`+`net.http_post` para as 3 funções (reorder-check, stock-alert, alert-expiration)

### E-118. E-118 — Arquivar funções sem chamador e sem deploy

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:326` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma função movida para _archive/; docs/contratos/INVENTARIO.md não existe
- **Evidência no HEAD:**
  - find supabase/functions -maxdepth 1 -iname '_archive' → vazio; `ls supabase/functions \| grep -i archive` → vazio
  - find . -iname 'INVENTARIO.md' (fora node_modules) → vazio
  - ls supabase/functions \| wc -l → 250 diretórios (nenhuma redução/arquivamento)
