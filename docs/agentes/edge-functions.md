# Edge Functions e integrações externas — referência para agentes

Ler antes de criar, alterar ou debugar qualquer função em `supabase/functions/`.

## Panorama

- `supabase/functions/` tem **216 diretórios**: **214 funções** (as que têm `index.ts`) + `_shared/` +
  `tests/`. Contado em 14/12/2026 com
  `find supabase/functions -mindepth 2 -maxdepth 2 -name index.ts | wc -l` → 214 (216 diretórios de
  primeiro nível menos `_shared/` e `tests/`). Histórico: 247 até `check-permission` sair (PR #487),
  246 em 02/12/2026, 222 até a etapa 066 remover 9 `auth-*` órfãs em 12/12/2026; se o número que você
  medir for outro, vale o seu.
- **`auth-*` hoje são 2** (`auth-session-list`, `auth-session-revoke`, ambas chamadas por
  `src/pages/admin/UsersPage.tsx`). As outras 9 saíram do repo na etapa 066 (12/12/2026) por não terem
  chamador em `src/`, `.github/`, `scripts/` nem em outra edge; `auth-social-login`, que o plano da etapa
  lista, nunca existiu. Os números abaixo são medições de 02/12/2026 — valem como histórico, não como
  contagem atual.
- Maiores grupos por prefixo: `report-*` 14 · `auth-*` 12 (2 hoje) · `integration-*` 11 · `inventory-*` 9 ·
  `carrier-*` 9 · `generate-*` 8 · `ai-*` 8 · `picking-*` 7 · `nfe-*` 7 · `create-*` 7 · `alert-*` 7 ·
  `wave-*`/`shipping-*`/`receiving-*` 6 cada. **Não existe prefixo `wms-*`.**
- Há **pares redundantes PT/EN** que fazem a mesma coisa: `demand-forecast`/`previsao-demanda`,
  `expiration-check`/`check-expiration` (`check-expiration` removida em 26/11/2026 — F436 em
  `docs/qa/03-ACHADOS.md`; a oficial e `alert-expiration`), `reorder-check`/`check-reorder`,
  `rate-limit`/`rate-limiter`.
  Antes de criar função nova, procure o par que já existe.
- **Função ≠ função em uso.** `ESTADO_ATUAL.md` mediu, em 16/08/2026, 18 funções com chamador conhecido
  (7,3%) e 52 quebradas (21%); `docs/estado/EVIDENCIAS.md` §3.4 (`:127`) lista 51 delas. Isso é medição
  datada: confirme no código antes de tratar uma função como viva ou morta.

## `config.toml` — tudo que ele declara

O arquivo tem **88 linhas** e declara `verify_jwt = false` para **21 funções** (`config.toml:19-88`,
medido em 13/12/2026 — `grep -c '^verify_jwt = false$' supabase/config.toml` devolve 21; sobe com o
tempo, o `grep -B1` que contava blocos `[functions.*]` dava 14/15 e perdia `calculate-kpis`, cujo bloco
tem uma linha extra antes do `verify_jwt = false`).

As 21, na ordem do arquivo — cada uma com seu próprio bloco `[functions.<nome>]` seguido (direto ou com
uma linha extra no meio) de `verify_jwt = false`: `alert-expiration`, `calculate-kpis`, `carrier-track`,
`nfe-import`, `previsao-demanda`, `produtos-sync`, `mestres-sync`, `reorder-check`, `safety-stock`,
`scanner-ocr`, `send-email-alert`, `stock-alert`, `webauthn-auth-options`, `webauthn-auth-verify`,
`webauthn-register-options`, `webhook-handler`, `webhook-receiver`, `carrier-webhooks`,
`shipping-track-webhook`, `stripe-webhook` e `webauthn-register-verify`. As quatro de webhook
(`webhook-handler`, `webhook-receiver`, `carrier-webhooks`, `shipping-track-webhook`) e a de pagamento
(`stripe-webhook`) autenticam por assinatura/HMAC no corpo, não por JWT. O `project_id` é
`ookjbflsnoefnsixrspc` (`config.toml:1`).
**Não copie trecho deste doc para o `config.toml`** — abra o arquivo: perder um bloco liga o JWT da
plataforma no deploy seguinte e quebra o chamador.

Logo: **as outras 193 funções herdam `verify_jwt = true`** — e isso **não** significa usuário
autenticado, porque o gateway aceita a chave publicável que vai no bundle do front. Quem decide é a
guarda no código (`_shared/auth.ts`). As 21 com `false` são as que rodam antes do login (cerimônia
WebAuthn) ou são chamadas por cron/webhook sem sessão; as 3 de cron (`reorder-check`, `stock-alert`,
`alert-expiration`) passaram a exigir credencial na migration
`20261126090000_SEC_edges-cron-com-credencial.sql`.

## Padrão canônico (medido sobre os 214 `index.ts` em 14/12/2026)

| Traço                                                    | Quantas       | Comando (de dentro de `supabase/functions/`)              |
| -------------------------------------------------------- | ------------- | --------------------------------------------------------- |
| importam `../_shared/cors.ts`                            | 211 / 214     | `grep -l '_shared/cors.ts' */index.ts \| wc -l`           |
| importam `_shared/schemas.ts` ou `_shared/validation.ts` | 150 / 214     | `grep -lE '_shared/(schemas\|validation)\.ts' */index.ts` |
| importam Zod direto de `deno.land`/`esm.sh`              | 54            | `grep -lE 'from .https://(deno.land\|esm.sh)[^"]*zod'`    |
| usam `SERVICE_ROLE`                                      | **162 / 214** | `grep -l SERVICE_ROLE */index.ts \| wc -l`                |
| casam `auth.getUser` ou `Authorization` no texto         | **57 / 214**  | `grep -lE 'auth\.getUser\|Authorization' */index.ts`      |
| **leem o header `Authorization` da requisição**          | **21 / 214**  | `grep -lEi 'headers\.get\(.authorization' */index.ts`     |

Referência mais completa: `supabase/functions/adjust-inventory/index.ts:1-16` (a `auth-login` que este
doc citava foi removida do repo na etapa 066 em 12/12/2026). A sequência é:

1. `serve()` de `https://deno.land/std@0.168.0/http/server.ts` + `createClient` de
   `https://esm.sh/@supabase/supabase-js@2` — imports por URL; **não há `import_map.json` nem `deno.json`**.
2. Preflight: `if (req.method === "OPTIONS")` devolvendo `getCorsHeaders(req)`.
3. Method guard manual → 405.
4. Rate limit onde é sensível: `rateLimit(req, { key, ...RateLimitPresets.auth })`.
5. `await req.json()` → `validateInput(XSchema, body)` → 400 com `{ error, details }`.
6. Cliente Supabase criado **por request**.
7. `try/catch` devolvendo `{ error: error.message }`.

**Risco estrutural a respeitar — remedido em 14/12/2026:** autenticação de usuário é a regra —
**189/214** `index.ts` casam `exigirSessao`, `usuarioDaSessao`, `auth.getUser` ou `veioDoCron`
(`grep -lE 'exigirSessao|usuarioDaSessao|auth\.getUser|veioDoCron' */index.ts | wc -l`). As sem guarda
direta no `index.ts` incluem as `auth-*` públicas por desenho (`auth-login`, `auth-refresh-token`,
`auth-reset-password`, `auth-verify-email`, `auth-change-password`), `health`, `batch-processor` e as 4
`bulk-*` — estas últimas guardadas no handler compartilhado (`_shared/bulk.ts:60`, `exigirAdmin`).
**A guarda de papel já existe** (PR #487): `_shared/auth.ts:197` `exigirPapel`, `:234` `exigirAdmin`,
`:242` `exigirSupervisao`, sobre `papeisDoUsuario`/`papelSuficiente` — a afirmação anterior, de que
não existia `exigirPapel`/`requireRole` em `_shared/`, não vale mais. Mas ela ainda é minoria:
**20** `index.ts` citam `exigirAdmin` ou `exigirSupervisao`
(`grep -lE 'exigirAdmin|exigirSupervisao' */index.ts | wc -l` → 20, medido em 13/12/2026), e
`exigirPapel` genérico é usado em **0** `index.ts` (só em `_shared/auth_test.ts`), então em boa parte
das administrativas sessão de qualquer usuário ainda passa. `service_role`, que **bypassa RLS**,
segue sendo a regra (**162/214**).
`adjust-inventory` **já está guardada** (`index.ts:55` `exigirSessao`, `:70` `usuarioDaSessao`).
Ao tocar numa função que usa service_role, confira se existe guard de papel/tenant no
corpo; se não existir, não piore — e registre na PR.

`_shared/cors.ts` tem allowlist estática de **7** origens (`cors.ts:9-17` — `estoki.app`,
`estoki-v2.vercel.app`, três `*.lovable.app` e dois `localhost`; `estoki-main.vercel.app` saiu em
04/12/2026 junto com o projeto Vercel),
sobrescritível pela env `APP_ORIGINS` (`cors.ts:19-25`); para origem desconhecida devolve a primeira
da lista em vez de recusar (`cors.ts:31`).

## `_shared/` — 69 arquivos

| Arquivo               | Exporta                                                                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cors.ts`             | `getCorsHeaders(req)`, `handleCors(req)`                                                                                                               |
| `schemas.ts` (≈27 KB) | catálogo Zod (`LoginSchema`, `RegisterSchema`, `InventoryAdjustSchema`, `CarrierQuoteRequestSchema`, `NfeImportSchema`…) + `validateInput()`           |
| `validation.ts`       | `methodGuard`, `errorResponse`, `successResponse`, `parseJsonBody`, `checkRateLimit`                                                                   |
| `rate-limit.ts`       | `rateLimit()`, `rateLimitResponse()`, `RateLimitPresets`                                                                                               |
| `logger.ts`           | `Logger`, `createLogger`, `withLogging`, `redact`, `requestIdFrom`                                                                                     |
| `bulk.ts`             | `getServiceClient()`, `mapWithConcurrency()`, `createBulkHandler()` (concorrência 10)                                                                  |
| `prometheus.ts`       | `PrometheusRegistry`, `PROM_CONTENT_TYPE`, `sanitizeName`, `escapeLabelValue`                                                                          |
| `telemetry.ts`        | `trace(name, fn)`                                                                                                                                      |
| `correios.ts`         | `quote()`, `track()`, `prepostagem()`, `hasCredentials()`, `MissingCredentialsError`                                                                   |
| `erp.ts`              | `erpFetch()` com circuit breaker, `sapLogin`, `sapHeaders`, `totvsHeaders`, `isSimulationMode`, `MissingErpCredentialsError`, `ErpCircuitOpenError`    |
| `forecast.ts`         | `naiveForecast`, `smaForecast`, `sesForecast`, `holtForecast`, `holtWintersAdditive`, `accuracy`, `walkForwardBacktest`, `autoForecast`, `bucketDaily` |
| `tsp.ts`              | `nearestNeighbor`, `twoOpt`, `optimizeRoute`, `routeLength`, `manhattan`, `euclidean`, `locationToPoint`                                               |
| `agv.ts`              | `buildVda5050Order()`, `dispatchOrder()` + tipos VDA 5050 (subset v2.0.0)                                                                              |
| `xp.ts`               | `BONUS_XP`, `bonusPorTipo(tipo)` — a quantidade de XP é decidida no servidor, nunca pelo cliente                                                       |

Testes Deno ao lado: `agv_test.ts`, `erp_test.ts`, `forecast_test.ts`, `inventory_test.ts`,
`prometheus_test.ts`, `shared_test.ts`, `tsp_test.ts`. **Ficam fora do Vitest** (`vitest.config.ts`
exclui `supabase/**`) e **não rodam em nenhum workflow** — rode à mão com `deno test` ao tocar em
`_shared/`.

## Regras ao escrever função (do `CONTRIBUTING.md`, seção "Edge Functions")

- `index.ts` por função (módulos auxiliares e testes ao lado), sem subpastas.
- Sempre: CORS + validação Zod do body devolvendo **422** pelo envelope de `_shared/http.ts` +
  `try/catch` + log estruturado.
- Segredos só por `Deno.env.get()`. Nunca SQL cru vindo do cliente.
- Função sensível usa `_shared/rate-limit.ts`.
- Log: JSON de uma linha via `_shared/logger.ts` + `withLogging("<nome-da-fn>", handler)`; campos
  `ts level msg fn requestId duration_ms status`; `redact()` mascara
  `pass|token|secret|apikey|authorization|cookie|cpf|cnpj`; resposta sempre com `x-request-id`, e o
  envelope de erro repete o mesmo id em `request_id` no corpo (é o que o front lê; o header não é
  exposto pelo CORS).

## Superfícies que exigem cuidado extra

- **`metrics` e `external-db-bridge` NÃO ESTÃO PUBLICADAS.** As duas constam em
  `inventario/estado/banco.json`, `edge_functions.no_repo_sem_deploy` (148 funções com código no
  repo e sem deploy, medido 14/12/2026). O contrato abaixo é o do **código no repo**, não de rota
  no ar: chamar `/functions/v1/metrics` ou `/functions/v1/external-db-bridge` hoje não encontra
  função. Vale ao editar o código ou depois de publicar.
- **`/functions/v1/metrics` nunca é público** (no código, não publicado): exige
  `Bearer METRICS_TOKEN` **ou** JWT de `admin`, senão 401; cardinalidade capada em 20 séries por
  operação. **15** famílias `estoki_*`.
- **`external-db-bridge`** (no código, não publicado) tem contrato fixo
  (`docs/ARCHITECTURE.md:198-230`): `POST` com
  `{action: emit_telemetry|query_telemetry|cleanup_telemetry, payload}`; resposta
  `{success, severity: normal|slow|very_slow|error, persisted}`; 400 payload/ação inválida, 401 JWT,
  403 RLS, 500 interno.
- **RPC que a função chama pode não existir.** `ESTADO_ATUAL.md:77-80` lista 5 de 8 RPCs chamadas por
  edge functions como inexistentes (`decrease_location_stock`, `get_inventory_summary`,
  `get_min_stock_threshold`, `get_reorder_point`, `recalculate_weekly_stats`), quebrando
  `picking-confirm`, `reports`, `stock-alert`, `cron-weekly`, `check-reorder`. Da mesma forma, nome de
  tabela usado em edge function **não é fonte de verdade**: 43 tabelas pressupostas pelo backend nunca
  foram declaradas em migration. Confira no banco antes de assumir.
- **Agendamento: `pg_cron` está no ar, com 6 jobs ativos.** `inventario/estado/banco.json` (chave
  `cron`, medido em produção 29/11/2026) lista os **6**, todos `ativo: true`:
  `alert-expiration-daily` (`0 7 * * *`), `dashboard-mv-refresh` (`20 7 * * *`), `db-health-check`
  (`@hourly`), `produtos-sync-catalogo` (`*/30 * * * *`), `reorder-check-daily` (`30 6 * * *`) e
  `stock-alert-daily` (`45 6 * * *`); **402** linhas de histórico (a mais antiga de 14/08/2026) e
  `cron.max_running_jobs=32`. Quatro deles chamam `net.http_post` — ou seja, `pg_net` também está
  no ar. As duas afirmações anteriores estão **erradas**: `docs/OBSERVABILIDADE.md:181-183` diz que
  `pg_cron`/`pg_net` não estão habilitados e que o agendamento é externo, e o job
  `update-profile-nome-daily-v3` que o `ESTADO_ATUAL.md` citava como o único ativo **não existe**
  entre os 6 medidos. Antes de criar função que presuma cron, confira a chave `cron` do JSON (ou o
  banco), não esses dois documentos.
- **Deploy é manual para quase tudo.** `.github/workflows/deploy-functions.yml` publica uma lista fixa
  de 26 slugs em `PADRAO`; toda outra função só vale em produção depois de publicada à mão — diga na PR
  se publicou ou não.
- **`--use-api` é obrigatório no deploy manual.** Sem ele o CLI falha com `error: Integrity check failed
for remote specifier` (há `deno.lock` na raiz e em `supabase/functions/`). O caminho que
  funciona é `supabase functions deploy <slugs> --project-ref ookjbflsnoefnsixrspc --use-api --yes`
  (bundling no servidor). Medido em 14/12/2026: 70 funções com fonte mais novo que o deploy foram
  republicadas assim, 0 falhas.

## Contract test por função (`contract_test.ts`)

Toda função com schema em `_shared/schemas.ts` pode ganhar um contract test que prova o schema
sozinho — sem subir servidor, sem banco, sem segredo.

```bash
node scripts/gen-contract-test.mjs <nome-da-funcao>      # cria supabase/functions/<fn>/contract_test.ts
node scripts/gen-contract-test.mjs <fn> --dry            # imprime sem gravar
node scripts/gen-contract-test.mjs <fn> --force          # sobrescreve o existente
```

O gerador escolhe o schema pelo que o próprio `index.ts` importa (fonte da verdade) e, quando não há
import, infere pelo nome da função. Se não existir schema para a função, ele **falha com exit 1** em vez
de inventar um teste — função sem schema não pode ganhar contract test de schema.

O teste nasce verde: a amostra do payload é extraída dos campos obrigatórios do schema (uuid, regex,
enum, números com `positive`/`min`, arrays de objeto, `.optional()`/`.default()`). Os testes de
rejeição (corpo vazio, campo obrigatório ausente, tipo errado) só são emitidos quando existe ao menos
um campo obrigatório — schema todo opcional ou `GenericPayloadSchema` aceita `{}` por definição.

Medido em 29/11: **150 funções geradas, 150 verdes**; 61 funções não têm schema e são recusadas.
Rodam em `npm run test:edge` (`deno test`), que é o que o `qa.yml` executa.

> **Atualização de 04/12/2026:** o deploy ficou 5 dias parado por `402 function.max_count`
> (o teto do plano free conta funções **publicadas**, não arquivos no repo) e o workflow
> abortava inteiro no primeiro 402. A PR #574 corrigiu a seleção de slugs, o retry de
> `ETXTBSY` e a prova de guarda; as 99 funções publicadas com código anterior a 29/11
> foram republicadas e conferidas por HTTP. Só `check-permission` segue órfã.

## Quais funções estão no ar (medição de 02/12/2026)

Fonte: `inventario/estado/banco.json` gerado pelo workflow `inventario-estado`
([run 46799626364](https://github.com/adm01-debug/Estoki_V2/actions/runs/46799626364),
`medido_em = 2026-12-02T03:09:18Z`; sonda HTTP no gateway, onde `404` = não existe e qualquer outro
código = existe). **Os números mudam a cada deploy manual** — regere o inventário antes de tratar
esta lista como atual, e nunca planeje supondo que uma função daqui está no ar.

- Funções com `index.ts` no repo: **214** (medido 14/12/2026)
- Publicadas em produção: **100** (inventário de 02/12) — remedido em 14/12/2026 pela Management API
  (`GET /v1/projects/<ref>/functions`): **94 `ACTIVE`**, e **0 com fonte desatualizada** depois de
  republicar as 70 atrasadas.
- **No repo e sem deploy: 148** (respondem 404)
- Publicadas sem código no repo: **1** — `check-permission` (saiu do repo no PR #487 e **continua
  publicada**; despublicar é decisão do dono)

O núcleo operacional está entre as 147 sem deploy: `receiving-confirm`, `packing-confirm`, `inventory-count`, `shipping-label`, `queue-process`, `cron-daily`, `report-daily`.

### As 147 sem deploy (404 em produção, 02/12/2026)

- `agv-dispatch` · `ai-classify` · `ai-completion` · `alert-monitor` · `auth-social-login` · `batch-processor`
- `bulk-delete` · `bulk-insert` · `bulk-update` · `bulk-upsert` · `cache-invalidate` · `create-shipment`
- `create-subscription` · `cron-daily` · `cron-weekly` · `cte-import` · `danfe-generate` · `data-migration`
- `delete-file` · `demand-forecast` · `download-file` · `edi-process` · `expiration-check` · `export-pdf`
- `export-products` · `external-db-bridge` · `generate-barcode` · `generate-csv` · `generate-excel` · `generate-pdf-report`
- `generate-putaway-list` · `generate-report` · `generate-sku` · `import-csv` · `import-data` · `import-products`
- `integration-accounting` · `integration-correios` · `integration-ecommerce` · `integration-erp` · `integration-marketplace` · `inventory-batch-adjust`
- `inventory-count` · `inventory-reconcile` · `inventory-release` · `inventory-snapshot` · `inventory-sync` · `inventory-transfer`
- `inventory-valuation` · `invoice-generate` · `kpi-calculator` · `label-print` · `location-utilization` · `merge-pdfs`
- `metrics` · `nfe-cancel` · `nfe-correct` · `nfe-distribution` · `nfe-manifest` · `nfe-process`
- `nfe-validate` · `notification-email` · `notification-push` · `notification-sms` · `notification-whatsapp` · `notify-slack`
- `packing-cancel` · `packing-confirm` · `packing-repack` · `packing-split` · `parse-excel` · `parse-pdf`
- `payment-create` · `picking-batch` · `picking-cancel` · `picking-skip` · `picking-split` · `pix-generate`
- `process-queue` · `process-sales-order` · `push-notification` · `quality-inspection` · `queue-add` · `queue-job`
- `queue-process` · `queue-retry` · `rate-limit` · `rate-limiter` · `receive-purchase-order` · `receiving-cancel`
- `receiving-confirm` · `receiving-create` · `receiving-inspect` · `receiving-reject` · `register-serial` · `release-stock`
- `reorder-suggestions` · `report-custom` · `report-daily` · `report-export-excel` · `report-export-pdf` · `report-inventory`
- `report-inventory-accuracy` · `report-monthly` · `report-picking-performance` · `report-receiving` · `report-shipping` · `report-supplier-performance`
- `report-turnover` · `report-valuation` · `report-weekly` · `reserve-stock` · `return-order` · `scan-barcode`
- `schedule-task` · `scheduler-cleanup` · `scheduler-daily-tasks` · `scheduler-reports` · `scheduler-sync` · `search-locations`
- `search-orders` · `search-products` · `send-email` · `send-push` · `send-sms` · `send-whatsapp`
- `shipping-cancel` · `shipping-label` · `shipping-pod` · `shipping-rate` · `shipping-track-webhook` · `simulation-test`
- `stripe-webhook` · `sync-external-api` · `sync-inventory` · `track-shipment` · `upload-file` · `upload-multiple`
- `validate-data` · `validate-ean` · `warehouse-metrics` · `wave-cancel` · `wave-merge` · `wave-optimize`
- `wave-split` · `webhook-handler` · `webhook-receiver`
  Não publique em lote para "resolver": nenhuma dessas tem chamador no front, várias dependem de
  tabela que nunca foi criada, e publicar troca um 404 honesto por 500 em produção.

## Funções com chamador comprovado — o contrato real do backend

Fonte: `inventario/estado/edges.json` (`node scripts/inventario/gerar-repo.mjs`,
`gerado_em = 2026-11-29T02:53:49Z`, 247 funções na época — inclui `check-permission`, que já saiu do
repo). São **41** com algum chamador em `src/`, em migration (cron) ou em outra edge; as outras
**205** não são chamadas por ninguém. A coluna "deploy" vem da medição de 02/12/2026 acima.

| Função                          | Deploy  | Chamadores (contagem por origem)       |
| ------------------------------- | ------- | -------------------------------------- |
| `abc-analysis`                  | sim     | src/ 1 · outras edges 1 · e2e 1 · CI 1 |
| `ai-assistant`                  | sim     | src/ 1 · CI 1                          |
| `alert-expiration`              | sim     | migrations 4 · outras edges 1 · CI 3   |
| `alert-stock-low`               | sim     | outras edges 2                         |
| `alerta-divergencia-fornecedor` | sim     | src/ 1 · CI 1                          |
| `analytics`                     | sim     | src/ 2 · CI 1                          |
| `auth-login`                    | sim     | outras edges 2                         |
| `auth-logout`                   | sim     | outras edges 1                         |
| `auth-session-list`             | sim     | outras edges 1                         |
| `auth-session-revoke`           | sim     | outras edges 1                         |
| `backend-health`                | sim     | src/ 1 · outras edges 1 · CI 1         |
| `calculate-kpis`                | sim     | src/ 1 · outras edges 1 · e2e 1 · CI 1 |
| `carrier-track`                 | sim     | src/ 1 · CI 2                          |
| `check-reorder`                 | sim     | src/ 1 · outras edges 1 · CI 1         |
| `dashboard-stats`               | sim     | src/ 2 · outras edges 1 · CI 1         |
| `export-data`                   | sim     | src/ 1 · outras edges 1 · CI 1         |
| `gerar-desafios-diarios`        | sim     | src/ 2 · outras edges 1 · CI 1         |
| `health`                        | sim     | outras edges 1 · CI 1                  |
| `health-check`                  | sim     | src/ 1 · outras edges 1 · CI 1         |
| `integration-amazon`            | sim     | src/ 1 · CI 1                          |
| `integration-ifood`             | sim     | src/ 1 · CI 1                          |
| `integration-mercado-livre`     | sim     | src/ 1 · CI 1                          |
| `integration-rappi`             | sim     | src/ 1 · CI 1                          |
| `integration-sap`               | sim     | src/ 1 · CI 1                          |
| `integration-totvs`             | sim     | src/ 1 · CI 1                          |
| `nfe-import`                    | sim     | src/ 1 · outras edges 1 · CI 2         |
| `notifications`                 | sim     | outras edges 2                         |
| `picking-assign`                | sim     | outras edges 1                         |
| `previsao-demanda`              | sim     | src/ 3 · outras edges 1 · CI 2         |
| `produtos-sync`                 | sim     | migrations 2 · CI 3                    |
| `reorder-check`                 | sim     | migrations 4 · outras edges 3 · CI 3   |
| `reports`                       | sim     | outras edges 13                        |
| `scanner-ocr`                   | sim     | src/ 2 · CI 2                          |
| `send-email-alert`              | sim     | src/ 1 · outras edges 1 · CI 2         |
| `stock-alert`                   | sim     | migrations 4 · outras edges 2 · CI 3   |
| `stock-movement`                | sim     | outras edges 1                         |
| `webauthn-auth-options`         | sim     | src/ 1 · outras edges 1 · CI 1         |
| `webauthn-auth-verify`          | sim     | src/ 1 · CI 1                          |
| `webauthn-register-options`     | sim     | src/ 1 · CI 1                          |
| `webauthn-register-verify`      | sim     | src/ 1 · CI 1                          |
| `webhook-handler`               | **não** | outras edges 1                         |

`edges.json` guarda só a contagem por origem, não o arquivo:linha. Para resolver quem chama,
procure o nome da função em `src/` (os `functions.invoke`) e em `supabase/migrations/` (os crons).
Três invokes são dinâmicos e não aparecem em busca literal pelo nome: `src/lib/ai-invoke.ts:31`,
`src/pages/admin/IntegrationsPage.tsx:116` e `src/hooks/useDivergencias.ts:173`.

**Decisão pendente do dono (etapa 298):** o destino das funções sem chamador, por grupo de prefixo
(`report-*`, `picking-*`, `receiving-*`, `packing-*`, `wave-*`, `nfe-*`, `integration-*`,
`queue-*`, `bulk-*`, `scheduler-*`, `notification-*`): manter como roadmap, arquivar ou remover.
Nenhuma função sai sem essa decisão. A remedição de 12/12/2026 (seção abaixo) corrige os números
desta tabela: **178** sem chamador em **223** funções.

### Chamador por `arquivo:linha` — remedição de 12/12/2026 (etapa 298)

Método: para cada uma das 223 pastas de `supabase/functions/` (exclui `_shared`) buscou-se o nome
literal em `src/**` e em `supabase/migrations/*.sql`, descartando `__tests__/`, `*.test.*`,
`*_test.ts` e linhas de comentário; o acerto só vale quando `invoke`/`invokeFn`/`aiInvoke`/
`functions/v1/` está na própria linha ou a até 4 linhas dela. `cron` = `net.http_post` para
`functions/v1/<fn>` dentro de migration. Resultado: **45 com chamador comprovado, 178 sem nenhum**.

A tabela de 41 acima vem de `inventario/estado/edges.json` (contagem por origem, 29/11/2026) e conta
acertos em arquivos de teste e em nomes de rota; onde as duas divergem, **vale esta**.

**Chamadas do aplicativo (`src/`, fora de `pages/admin`) — 32 funções**

| Função                          | Chamador (arquivo:linha)                                         |
| ------------------------------- | ---------------------------------------------------------------- |
| `admin-convidar-usuario`        | `src/pages/admin/UsersPage.tsx:206`                              |
| `ai-assistant`                  | `src/pages/AssistenteIA.tsx:140` (via `src/lib/ai-invoke.ts:31`) |
| `alert-pending-orders`          | `src/services/pedidosParadosService.ts:29`                       |
| `alerta-divergencia-fornecedor` | `src/hooks/useDivergencias.ts:174` (invoke dinâmico)             |
| `auth-session-list`             | `src/pages/admin/UsersPage.tsx:290`                              |
| `auth-session-revoke`           | `src/pages/admin/UsersPage.tsx:314`                              |
| `backend-health`                | `src/pages/admin/BackendHealthPage.tsx:127`                      |
| `backup-database`               | `src/services/backupService.ts:38`                               |
| `carrier-quote-correios`        | `src/features/shipping/services/cotacaoFreteService.ts:37`       |
| `carrier-track`                 | `src/pages/IntegracaoTransportadoras.tsx:118`                    |
| `create-lot`                    | `src/features/inventory/components/NovoLoteDialog.tsx:87`        |
| `create-purchase-order`         | `src/services/comprasService.ts:111`                             |
| `generate-pick-list`            | `src/services/pickingPedidoService.ts:67`                        |
| `gerar-desafios-diarios`        | `src/hooks/useDesafiosDiarios.ts:196`                            |
| `picking-assign`                | `src/services/distribuicaoTarefasService.ts:48`                  |
| `picking-optimize`              | `src/features/picking/services/rotaColetaService.ts:35`          |
| `relatorios-agendados-enviar`   | `src/pages/RelatoriosAgendados.tsx:134`                          |
| `safety-stock`                  | `src/features/inventory/services/estoqueSegurancaService.ts:46`  |
| `scanner-ocr`                   | `src/components/scanner/ScannerOCR.tsx:46`                       |
| `stock-alert`                   | `src/pages/Automacoes.tsx:168`                                   |
| `wave-optimize`                 | `src/pages/Ondas.tsx:296`                                        |
| `wave-planning`                 | `src/pages/Ondas.tsx:275`                                        |
| `webauthn-auth-options`         | `src/hooks/useWebAuthn.ts:199`                                   |
| `webauthn-auth-verify`          | `src/hooks/useWebAuthn.ts:239`                                   |
| `webauthn-register-options`     | `src/hooks/useWebAuthn.ts:103`                                   |
| `webauthn-register-verify`      | `src/hooks/useWebAuthn.ts:147`                                   |
| `integration-sap`               | `src/pages/admin/IntegrationsPage.tsx:29`                        |
| `integration-totvs`             | `src/pages/admin/IntegrationsPage.tsx:38`                        |
| `integration-amazon`            | `src/pages/admin/IntegrationsPage.tsx:47`                        |
| `integration-mercado-livre`     | `src/pages/admin/IntegrationsPage.tsx:58`                        |
| `integration-ifood`             | `src/pages/admin/IntegrationsPage.tsx:68`                        |
| `integration-rappi`             | `src/pages/admin/IntegrationsPage.tsx:78`                        |

As 6 `integration-*` saem de um invoke dinâmico (`fn` do array de integrações). `ai-assistant` sai de
`aiInvoke`, que resolve o nome internamente. `alerta-divergencia-fornecedor` sai do mesmo padrão.

**Painel de simulação administrativa (`src/pages/admin/SimulationPage.tsx`, rota em
`src/routes/adminRoutes.tsx:86`) — 6 funções**

| Função            | Chamador                                                               |
| ----------------- | ---------------------------------------------------------------------- |
| `health-check`    | `src/pages/admin/SimulationPage.tsx:46` (GET)                          |
| `dashboard-stats` | `src/pages/admin/SimulationPage.tsx:47`                                |
| `abc-analysis`    | `src/pages/admin/SimulationPage.tsx:49`                                |
| `check-reorder`   | `src/pages/admin/SimulationPage.tsx:50`                                |
| `nfe-import`      | `src/pages/admin/SimulationPage.tsx:55` (payload inválido, espera 400) |
| `export-data`     | `src/pages/admin/SimulationPage.tsx:57`                                |

**Cron no banco (`net.http_post` em migration) — 5 funções que só existem por cron**

| Função             | Chamador (migration:linha)                           |
| ------------------ | ---------------------------------------------------- |
| `alert-expiration` | `20261121130000_AUTO01_alert-expiration-cron.sql:15` |
| `calculate-kpis`   | `20261207170000_F712_cron_calculate_kpis.sql:42`     |
| `mestres-sync`     | `20261206160000_SYNC_mestres_singu_dp.sql:190`       |
| `produtos-sync`    | `20261126130000_CAT_produtos-sync.sql:49`            |
| `reorder-check`    | `20261121110000_EST01_reorder-check-cron.sql:15`     |

`stock-alert`, `relatorios-agendados-enviar` e `reorder-check` também aparecem em
`20261126090000_SEC_edges-cron-com-credencial.sql`, `20261126120000_SEC_cron-header-x-cron-secret.sql`
e `20261126190000_PERF_cron_timeout_pgnet.sql` — são reconfigurações do mesmo cron.

**Edge chamando edge — 2 funções**

| Função             | Chamadores                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `reports`          | as 14 `report-*` (`report-custom/index.ts:33`, `report-daily:34`, `report-export-excel:33`, `report-export-pdf:33`, `report-inventory:34`, `report-inventory-accuracy:30`, `report-monthly:34`, `report-picking-performance:30`, `report-receiving:30`, `report-shipping:30`, `report-supplier-performance:30`, `report-turnover:30`, `report-weekly:34`, `report-valuation`) e `relatorios-agendados-enviar/index.ts:116` |
| `send-email-alert` | `alerta-divergencia-fornecedor/index.ts:203`, `relatorios-agendados-enviar/index.ts:136`                                                                                                                                                                                                                                                                                                                                   |

**9 funções que a tabela antiga listava e hoje não têm chamador nenhum:** `alert-stock-low`,
`analytics`, `auth-login`, `auth-logout`, `health`, `notifications`, `previsao-demanda`,
`stock-movement`, `webhook-handler`. Nos quatro casos de endpoint de entrada
(`webhook-handler`, `webhook-receiver`, `stripe-webhook`, `carrier-webhooks`, `shipping-track-webhook`)
a ausência de chamador no repositório é esperada: quem chama é o serviço externo. `previsao-demanda`
tinha "src/ 3" na contagem antiga por causa da rota `/previsao-demanda`, não de um invoke.

**As 178 sem chamador — uma decisão do dono por grupo** (nada sai nesta etapa)

| Grupo                                                                                                                | n      | Funções                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `report-*`                                                                                                           | 14     | custom, daily, export-excel, export-pdf, inventory, inventory-accuracy, monthly, picking-performance, receiving, shipping, supplier-performance, turnover, valuation, weekly                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `auth-*`                                                                                                             | 9      | 2fa-setup, 2fa-verify, change-password, login, logout, refresh-token, register, reset-password, verify-email                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `inventory-*`                                                                                                        | 9      | batch-adjust, count, reconcile, release, reserve, snapshot, sync, transfer, valuation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `ai-*`                                                                                                               | 7      | classification, classify, completion, embedding, sentiment, summarize, translate                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `carrier-*`                                                                                                          | 7      | book, cancel, label, quote, quote-jadlog, rates-cache, webhooks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `nfe-*`                                                                                                              | 6      | cancel, correct, distribution, manifest, process, validate                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `receiving-*`                                                                                                        | 6      | cancel, confirm, create, inspect, putaway, reject                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `shipping-*`                                                                                                         | 6      | cancel, label, manifest, pod, rate, track-webhook                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `alert-*`                                                                                                            | 5      | monitor, productivity, quality, sla-breach, stock-low                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `packing-*`                                                                                                          | 5      | cancel, confirm, repack, split, start                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `picking-*`                                                                                                          | 5      | batch, cancel, confirm, skip, split                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `create-*`                                                                                                           | 4      | customer, payment-intent, sales-order, shipment                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `notification-*`                                                                                                     | 4      | email, push, sms, whatsapp                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `queue-*`                                                                                                            | 4      | add, job, process, retry                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `scheduler-*`                                                                                                        | 4      | cleanup, daily-tasks, reports, sync                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `send-*`                                                                                                             | 4      | email, push, sms, whatsapp                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `wave-*`                                                                                                             | 4      | cancel, merge, release, split                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `search-*` / `upload-*`                                                                                              | 3 + 3  | search-locations, search-orders, search-products · upload-file, upload-image, upload-multiple                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `cleanup-*`, `cron-*`, `import-*`, `notify-*`, `parse-*`, `process-*`, `rate-*`, `sync-*`, `validate-*`, `webhook-*` | 2 cada | cleanup-old-data, cleanup-sessions · cron-daily, cron-weekly · import-data, import-products · notify-slack, notify-user · parse-excel, parse-pdf · process-queue, process-sales-order · rate-limit, rate-limiter · sync-external-api, sync-inventory · validate-data, validate-ean · webhook-handler, webhook-receiver                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 49 grupos de 1                                                                                                       | 49     | adjust-inventory, agv-dispatch, analytics, audit-log, boleto-generate, broadcast-event, cache, calculate-shipping, cancel-order, complete-job, cycle-count, db-alert-monitor, demand-forecast, edi-process, external-db-bridge, function-slots, generate-pdf-report, get-permissions, health, integration-correios, invoice-generate, kpi-calculator, label-print, location-utilization, lot-tracking, merge-pdfs, metrics, notifications, payment-create, pix-generate, previsao-demanda, print-label, push-notification, quality-inspection, receive-purchase-order, register-serial, release-stock, reorder-suggestions, reserve-stock, return-order, scan-barcode, schedule-task, simulation-test, stock-movement, stripe-webhook, tests, track-shipment, transfer-stock, warehouse-metrics |

Três desses grupos têm código real que vale preservar como roadmap independente do front:
`metrics` (endpoint de scrape Prometheus, chamado pelo Grafana — 231 linhas, 5 acessos ao banco),
`integration-correios` (161 linhas, prepostagem/quote/track via `_shared/correios.ts`) e
`external-db-bridge` (225 linhas, 3 acessos ao banco). `function-slots` (48 linhas, zero acesso ao
banco) é diagnóstico de cota; `tests/` não é função, é a pasta de testes de contrato.

Antes de qualquer decisão de roadmap: as **107 de 247** que são stubs (respondem `success` sem tocar
o banco) e as **26 deployadas** entre elas têm etapa própria de despublicação e devem sair primeiro.

Esta tabela cobre **todas** as funções com fonte no repositório, publicadas ou não. A recomendação por
grupo das 41 que estão **no ar** e sem chamador continua em §"As 41 sem chamador — decisão por grupo";
as duas seções não se contradizem, tratam universos diferentes (178 × 41) e a de 02/12/2026 foi medida
quando havia 247 pastas — 24 funções já saíram do repo desde então.

## O que há dentro das 147 sem deploy — e das 206 sem chamador (medição de 02/12/2026)

As duas listas acima dizem **se** a função está no ar e **se** alguém a chama. Esta seção diz **o
que ela tem dentro**, porque "não publicada" não quer dizer "vazia" nem "pronta". Método: régua de
`scripts/edge-functions/medir-stubs.mjs` (`real` = executa `.from(`/`.rpc(`; `casca` = devolve o
próprio body com selo de sucesso; `auth` = guarda de sessão sem eco; `indefinido` = nenhum dos
três), cruzada com `inventario/estado/banco.json` e `inventario/estado/edges.json`. Nenhum `curl`
manual: regere o inventário antes de usar estes números.

Estado em 14/12/2026, com o guard atual: **55 cascas em 214 funções** (`node scripts/edge-stub-audit.mjs`
→ `55 cascas em 214 funcoes`), 8 a menos que o baseline de 12/12/2026 (`.edge-stub-baseline.json`
declara `"total": 63`; saíram dele `nfe-cancel`, `notification-push`, `notification-sms`,
`notification-whatsapp`, `push-notification`, `send-push`, `send-sms`, `send-whatsapp`). O guard
congela as cascas no baseline e reprova casca nova ou casca publicada.
A classificação de 02/12/2026 (`103 reais, 85 cascas, 18 de auth, 40 indefinidas` sobre 246) fica como
histórico: o denominador mudou depois da etapa 066.

### Das 147 sem deploy: 37 têm código real

- **37 reais** · **85 cascas** · **25 indefinidas**.
- As **37 reais sem deploy** (código que lê ou escreve o WMS e hoje responde 404):
  `agv-dispatch` · `bulk-delete` · `bulk-insert` · `bulk-update` · `bulk-upsert` · `create-shipment` ·
  `cron-daily` · `cron-weekly` · `danfe-generate` · `delete-file` · `demand-forecast` · `edi-process` ·
  `external-db-bridge` · `generate-pdf-report` · `generate-putaway-list` · `generate-report` ·
  `import-data` · `inventory-transfer` · `invoice-generate` · `label-print` · `merge-pdfs` ·
  `metrics` · `nfe-process` · `nfe-validate` · `payment-create` · `pix-generate` · `queue-retry` ·
  `receiving-confirm` · `receiving-create` · `reorder-suggestions` · `report-valuation` ·
  `shipping-label` · `simulation-test` · `upload-file` · `upload-multiple` · `wave-optimize` ·
  `webhook-handler`.
- `queue-process` saiu desta lista na #513: hoje responde **501** pelo envelope em vez de marcar job
  `completed` com resultado fabricado, então não é mais código "real" nem casca.
- **Nenhum plano pode supor qualquer função desta lista no ar.** Publicar uma delas é deploy manual
  (`supabase functions deploy <nome> --use-api`) e troca 404 por 500 quando a tabela que ela usa não existe.

### As 206 sem chamador, por grupo de prefixo

Contagem, quantas estão publicadas e o que têm dentro. A **recomendação é do engenheiro; a decisão
é do dono** (etapa 298) — nada é removido aqui. O workflow `.github/workflows/edges-obsoletas.yml`
é o caminho para remover, e exige `modo=aplicar` + `confirmacao=REMOVER`.

| Grupo             | Qtd | Publicadas | Dentro                         | Recomendação                                         |
| ----------------- | --- | ---------- | ------------------------------ | ---------------------------------------------------- |
| `report-*`        | 14  | 0          | 1 real, 13 indefinidas         | arquivar 13; roadmap só `report-valuation`           |
| `carrier-*`       | 8   | 8          | 1 real, 4 auth, 3 indefinidas  | manter (publicadas); achar o chamador perdido        |
| `auth-*`          | 8   | 7          | 1 real, 6 auth, 1 casca        | manter; a casca publicada é risco, implementar       |
| `generate-*`      | 8   | 1          | 4 reais, 2 cascas, 2 indef.    | roadmap (geração de PDF/etiqueta é produto)          |
| `ai-*`            | 7   | 5          | 1 real, 6 indefinidas          | arquivar: `ai-assistant` já cobre o caso de uso      |
| `picking-*`       | 6   | 2          | 2 reais, 4 cascas              | roadmap (fluxo vivo); arquivar as 4 cascas           |
| `receiving-*`     | 6   | 1          | 3 reais, 3 cascas              | roadmap: 3 reais são o recebimento ponta a ponta     |
| `wave-*`          | 6   | 2          | 3 reais, 3 cascas              | roadmap                                              |
| `nfe-*`           | 6   | 0          | 2 reais, 4 cascas              | roadmap fiscal; arquivar as 4 cascas                 |
| `packing-*`       | 5   | 1          | 1 real, 4 cascas               | arquivar as cascas                                   |
| `integration-*`   | 5   | 0          | 4 cascas, 1 indefinida         | remover: genéricas, sem contrato e sem chamador      |
| `scheduler-*`     | 4   | 0          | 4 cascas                       | remover: `pg_cron` já faz o agendamento              |
| `notification-*`  | 4   | 0          | 3 cascas, 1 indefinida         | remover: `notifications` + `send-email-alert` cobrem |
| `bulk-*`          | 4   | 0          | 4 reais                        | roadmap (escrita em lote, sem UI hoje)               |
| `queue-*`         | 4   | 0          | 1 real, 2 cascas, 1 indefinida | roadmap: depende de executor por `job_type`          |
| `upload-*`        | 3   | 1          | 3 reais                        | roadmap (Storage já existe)                          |
| sem prefixo comum | 108 | 32         | 43 reais, 51 cascas, 9 indef.  | caso a caso; comece pelas 51 cascas                  |

Soma: 98 nos grupos + 108 sem prefixo = 206 (inclui `check-permission`, que saiu do repo e segue
publicada; as com código no repo são 205). Antes de recomendar remoção de qualquer grupo, confira
`grep -rn 'functions/v1/' supabase/migrations/*.sql`: os crons chamam `produtos-sync`,
`reorder-check`, `stock-alert` e `alert-expiration`, todas já na tabela das 41 com chamador.

### O destino das 100 publicadas — medição de 10/12/2026

Medido ao vivo, não pela lista de 29/11: `GET /v1/projects/{ref}/functions` devolve **100 funções
`ACTIVE`**, e cada slug foi cruzado com `grep -rn 'functions/v1/<slug>'` em `src/`, `tests/e2e/`,
`scripts/` (este último sem `scripts/edge*/`, `scripts/inventario/`, `scripts/db-audit/`,
`scripts/ai-context/`) e contra `cron.job`. Resultado: **49 com chamador real no app**,
**1 só por `pg_cron`**, **9 de autenticação**, **41 sem chamador nenhum**.

| Situação                          | Qtd | Por quê                                                                             | Ação                                |
| --------------------------------- | --- | ----------------------------------------------------------------------------------- | ----------------------------------- |
| Chamador no app (`functions/v1/`) | 49  | `src/**` chama de verdade                                                           | manter todas                        |
| Só `pg_cron`                      | 1   | `alert-expiration-daily` (`0 7 * * *`)                                              | manter                              |
| Autenticação                      | 9   | fluxo público: o app usa `supabase.auth`, a função é o endpoint do próprio Supabase | manter; fonte de volta no repo      |
| Sem chamador e sem cron           | 41  | nenhuma referência, nenhum job                                                      | **decisão do dono** (tabela abaixo) |

As 8 tarefas de `cron.job` (`alert-expiration-daily`, `calculate-kpis-hourly`, `dashboard-mv-refresh`,
`db-health-check`, `produtos-sync-catalogo`, `relatorios-agendados-enviar-hourly`, `reorder-check-daily`,
`stock-alert-daily`) chamam 6 edges; cinco delas já estão nas 49 com chamador de app, e só
`alert-expiration` existe unicamente por cron. `dashboard-mv-refresh` e `db-health-check` são SQL puro
— nenhuma função HTTP aparece em `pg_proc.prosrc`.

#### As 9 de autenticação voltaram ao repo (regressão da #844)

`a0730d3b` (`#844`, "remover edge functions mortas de auth e check-permission") apagou o fonte de 11
funções. Medido hoje com a chave publicável: `check-permission` e `auth-social-login` respondem
**404** (removidas de fato), mas `auth-login` (v14), `auth-register` (v16), `auth-logout` (v2),
`auth-refresh-token` (v14), `auth-change-password` (v14), `auth-reset-password` (v14),
`auth-verify-email` (v14), `auth-2fa-setup` (v14) e `auth-2fa-verify` (v14) estão **`ACTIVE` em
produção** e respondem validação real (422 `VALIDATION_ERROR` com `details` do schema) ou 401 de
sessão. Ou seja: a #844 tirou do repositório código que continua no ar — qualquer deploy a partir da
`main` sem esses arquivos deixaria produção e repo divergentes, e o fonte só existia em `a0730d3b^`.
Os 9 `index.ts` + 7 arquivos de teste foram restaurados do próprio git nessa base; `deno check` nos 9
e `deno test` nos 7 dão **21 testes verdes**. Nenhum foi republicado: produção já roda versão
funcional e o valor aqui é o repo voltar a ter o fonte.

#### As 41 sem chamador — decisão por grupo (é do dono)

O workflow `.github/workflows/edges-obsoletas.yml` só age em `decisao == "remover"`, e hoje **não há
nenhuma**: `scripts/edge-functions/decisao-edges.json` regerado em 10/12/2026 tem `remover` e
`revisar` vazios, `sem-codigo-no-repo` vazio, e 120 funções como `nao-publicada` (fonte no repo, nunca
implantadas). Nada aqui está apagado nem vai ser apagado sem ordem.

| Grupo                        | Qtd | Quais                                                                                                                                                                                                                                                                            | Recomendação técnica                                                                                                          |
| ---------------------------- | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `ai-*`                       | 5   | `ai-classification`, `ai-embedding`, `ai-sentiment`, `ai-summarize`, `ai-translate`                                                                                                                                                                                              | arquivar: `ai-assistant` é a única com chamador e cobre o caso de uso                                                         |
| `alert-*`                    | 4   | `alert-productivity`, `alert-quality`, `alert-sla-breach`, `alert-stock-low`                                                                                                                                                                                                     | arquivar: `AlertasInteligentes` usa `stock-alert` + `alert-pending-orders`; estas quatro nunca foram ligadas                  |
| `carrier-*`                  | 6   | `carrier-book`, `carrier-cancel`, `carrier-label`, `carrier-quote-jadlog`, `carrier-rates-cache`, `carrier-webhooks`                                                                                                                                                             | manter: são o ciclo de expedição (`book`/`label`/`cancel`) e a entrada de webhook; falta ligar em `IntegracaoTransportadoras` |
| picking / onda / recebimento | 7   | `picking-confirm`, `wave-release`, `receiving-putaway`, `packing-start`, `lot-tracking`, `cycle-count`, `inventory-reserve`                                                                                                                                                      | manter e ligar: o fluxo existe em `src/features/picking`, `Ondas.tsx` e `usePutaway`; hoje param antes da confirmação         |
| venda / pagamento            | 4   | `create-sales-order`, `cancel-order`, `boleto-generate`, `create-payment-intent`                                                                                                                                                                                                 | arquivar: o Estoki é WMS, não checkout; sem chamador e sem UI                                                                 |
| utilidades avulsas           | 15  | `create-customer`, `cleanup-old-data`, `cleanup-sessions`, `complete-job`, `db-alert-monitor`, `get-permissions`, `notify-user`, `broadcast-event`, `calculate-shipping`, `report-daily`, `print-label`, `shipping-manifest`, `stock-movement`, `transfer-stock`, `upload-image` | caso a caso: `get-permissions` e `transfer-stock` têm tela equivalente no app; `cleanup-*`/`complete-job` pedem cron, não app |

Soma: 5 + 4 + 6 + 7 + 4 + 15 = 41.
