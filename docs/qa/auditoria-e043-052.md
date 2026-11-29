# Auditoria E-043 a E-052 (idx 42–51) — HEAD `37217c6`

Reverificação estática dos 10 achados abaixo, com lente "advogado da implementação": tentar provar
que o status proposto (`nao_implementado`) está errado, procurando em nomes alternativos, `features/`
vs `pages/`, `_shared/`, migrations recentes e workflows. Nenhum achado foi derrubado — todos os 10
seguem `nao_implementado`, evidência reconfirmada neste checkout.

## idx 42 — E-043 Reprocessamento idempotente (webhook-replay)

**Status: nao_implementado** (mantido)

- `ls supabase/functions | grep -i replay` → vazio.
- `grep -rln -iE 'webhook-replay|X-Replay' supabase src scripts` → 0 ocorrências.
- `grep -rn webhook_events supabase/migrations` → 0 ocorrências (sem tabela `webhook_events`).
- `supabase/functions/webhook-handler/index.ts:50-56` insere sempre em `alertas_historico`, sem dedup
  nem `status`/`error`.

Lacunas: tabela `webhook_events` com `status`/`error`; gravar `status='failed'` nas funções de webhook;
`supabase/functions/webhook-replay/index.ts` com JWT admin relendo e reexecutando o payload; dedup com
contract test.

## idx 43 — E-044 `verify_jwt=false` declarado em config.toml para webhooks

**Status: nao_implementado** (mantido)

- `supabase/config.toml:18-58` declara `[functions.*]` só para `alert-expiration`, `carrier-track`,
  `nfe-import`, `previsao-demanda`, `produtos-sync`, `reorder-check`, `safety-stock`, `scanner-ocr`,
  `send-email-alert`, `stock-alert` e os 4 `webauthn-*` — nenhum dos 5 webhooks.
- `supabase/config.toml:9` só cita "webhooks" em comentário.
- `grep -i webhook docs/agentes/edge-functions.md` → 0 ocorrências.
- Pré-requisito (assinatura obrigatória) ausente: `supabase/functions/stripe-webhook/index.ts:6-29`
  não verifica assinatura nenhuma (`GenericPayloadSchema` genérico, sem checagem de secret/HMAC).

Lacunas: assinatura obrigatória antes de abrir `verify_jwt`; blocos `[functions.<webhook>]
verify_jwt=false` para os 5; documentar em `docs/agentes/edge-functions.md`; verificação em produção
(não verificável estaticamente).

## idx 44 — E-045 Segredos dos webhooks por ambiente

**Status: nao_implementado** (mantido)

- `.env.example:33` lista só `WEBHOOK_SECRET` entre segredos de servidor; `STRIPE_WEBHOOK_SECRET` e
  `CARRIER_WEBHOOK_SECRET_*` ausentes.
- `supabase/functions/webhook-handler/index.ts:27-33`: `if (webhookSecret && providedSecret !==
  webhookSecret)` — sem o secret configurado, a checagem é pulada e a função aceita qualquer request;
  não há resposta `503 misconfigured`.
- `supabase/functions/stripe-webhook/index.ts:6-29` não lê nenhum segredo.
- `supabase secrets list`: NÃO VERIFICADO (depende de produção).

Lacunas: resposta `503 misconfigured` fail-closed quando o segredo falta; nomes
`STRIPE_WEBHOOK_SECRET`/`CARRIER_WEBHOOK_SECRET_*` em `.env.example`; dono definir os secrets via
`supabase secrets set` (não verificável no repo).

## idx 45 — E-046 Smoke test pós-deploy dos webhooks

**Status: nao_implementado** (mantido)

- `find scripts -iname '*smoke*'` → vazio.
- `grep -rn -i webhook .github/workflows` e `package.json` → 0 ocorrências.
- Nenhum webhook implementa ação `ping`: `supabase/functions/stripe-webhook/index.ts` e
  `webhook-receiver/index.ts` só ecoam o payload validado (`...v.data`) na resposta.

Lacunas: `scripts/smoke-webhooks.mjs` enviando payload assinado; ação `ping` que não persiste nos 5
webhooks; ligar no `cd.yml` (decisão do dono) ou documentar execução manual pós-deploy.

## idx 46 — E-047 Alinhar Bitrix24 ao modelo de webhooks

**Status: nao_implementado** (mantido)

- `src/config/bitrix24-client.ts:11` ainda declara `const BITRIX_WEBHOOK_URL = "https://..."` com token
  embutido no código-fonte (valor não reproduzido aqui — é segredo exposto em produção).
- `src/config/index.ts:47` reexporta `bitrix24, Bitrix24Client, lalamove, expedicao, SPA_CONFIG` de
  `./bitrix24-client`.
- `src/config/environment.ts:67-70` lê `VITE_BITRIX24_WEBHOOK_URL` (público no bundle, pois é `VITE_*`).
- `.env.example:30` ainda tem `VITE_BITRIX=""`; `.env.example:28` ainda tem `VITE_CORREIOS_API_KEY=""`.
- `ls supabase/functions | grep -i bitrix` → vazio (sem `integration-bitrix`).

Lacunas: apagar `src/config/bitrix24-client.ts` e a reexportação em `src/config/index.ts:47`; remover
`VITE_BITRIX24_WEBHOOK_URL`/`VITE_CORREIOS_API_KEY` de `environment.ts` e de `.env.example`; rotação do
token Bitrix exposto (só o dono); aceite `grep -rn bitrix src` → 0 falha hoje.

## idx 47 — E-048 Contrato de CORS dos webhooks

**Status: nao_implementado** (mantido)

- `supabase/functions/_shared/cors.ts:32`: `const allowedOrigin = permitidas.includes(origin) ? origin
  : permitidas[0]` — origem desconhecida recebe o primeiro item da lista, não ausência de header.
- `cors.ts:35` sempre emite `Access-Control-Allow-Origin`.
- Webhooks confirmados usando `getCorsHeaders` sem alteração: `stripe-webhook/index.ts:3,7-8`,
  `webhook-receiver/index.ts:3,7-8`, `shipping-track-webhook/index.ts:3,7-8`,
  `webhook-handler/index.ts:4,11,15`, `carrier-webhooks/index.ts:4,8-9,25`.
- Nenhum devolve `405` em `OPTIONS` não-preflight: todos respondem `200`
  (`new Response(null, {headers...})` ou `new Response("ok", {headers...})`) sem checar se é um
  preflight real.

Lacunas: webhooks responderem sem `Access-Control-Allow-Origin` quando a origem é desconhecida; `405`
em `OPTIONS` não-preflight; `cors.ts` deixar de ecoar `permitidas[0]`; contract test verificando
ausência do header.

## idx 48 — E-049 Documentação de cada webhook

**Status: nao_implementado** (mantido)

- `ls docs/webhooks` → "No such file or directory".
- `find docs -iname '*webhook*'` → vazio.
- `find scripts -iname '*openapi*'` → vazio (sem `scripts/gen-openapi.mjs`).
- `grep -i webhook docs/agentes/edge-functions.md` → 0 ocorrências (sem link).

Lacunas: registry de contratos (idx 51) e `scripts/gen-openapi.mjs`; 5 arquivos
`docs/webhooks/<nome>.md` com payload, headers, erros e exemplos `curl`; link em
`docs/agentes/edge-functions.md`.

## idx 49 — E-050 Métrica Prometheus de webhooks

**Status: nao_implementado** (mantido)

- `grep -n webhook supabase/functions/_shared/prometheus.ts supabase/functions/metrics/index.ts` → 0
  ocorrências nos dois arquivos.
- `ls supabase/functions/_shared | grep -i webhook` → vazio (sem `_shared/webhooks.ts`).

Lacunas: criar `_shared/webhooks.ts` incrementando contadores; séries
`estoki_webhook_events_total{source,version,status}` e
`estoki_webhook_signature_failures_total{source}`; expor em `/functions/v1/metrics` (depende da tabela
`webhook_events`, idx 42).

## idx 50 — E-051 Política de versionamento de contratos (ADR 0003)

**Status: nao_implementado** (mantido)

- `ls docs/adr` → só `0001-architecture-overview.md`; `0003-versionamento-contratos.md` não existe.
- `grep -rniE 'X-Estoki-Contract|contract-version|Sunset|Deprecation' --include=*.ts --include=*.tsx
  --include=*.md .` (fora de `node_modules`) só retorna ocorrências em
  `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` (planejamento, não implementação).

Lacunas: escrever `docs/adr/0003-versionamento-contratos.md` (header
`X-Estoki-Contract-Version`, regras de breaking change, janela de 90 dias, headers
`Deprecation`/`Sunset`/`Link`); aprovação do dono.

## idx 51 — E-052 Registry de contratos versionados

**Status: nao_implementado** (mantido)

- `ls supabase/functions/_shared/contracts` → "No such file or directory".
- `grep -rn 'defineContract|resolveVersion|unsupported_version' --include=*.ts .` (fora de
  `node_modules`) → 0 ocorrências.

Lacunas: criar `_shared/contracts/registry.ts` com `defineContract`/`resolveVersion`, `400
unsupported_version`, headers de versão e depreciação; criar `registry_test.ts` com os 4 casos do
aceite (sem header → default; header válido; inválido → 400; deprecated → headers
`Deprecation`/`Sunset`).

---

Método: só leitura neste checkout (`/home/user/Estoki_V2`, HEAD `37217c6`, 28/11/2026). Nenhum arquivo
de produção foi alterado, nenhum script que grava no repo foi executado, nenhum acesso a banco de
produção.
