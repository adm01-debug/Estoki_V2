# Plano de 190 etapas (front-end e contratos) — F2 · Webhooks: schemas estritos, autenticação, idempotência e contratos (E-027 → E-050)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 1        | 23         | 0                |

Etapas de `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` cuja ação ou aceite **não** está implementada no HEAD.

### E-027. E-027 Decisão de arquitetura dos webhooks (ADR)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:136` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - escrever docs/adr/0002-webhooks.md com decisões numeradas (entrada assinada+idempotente+webhook_events, versionamento, escopo do webhook-handler)
  - aprovação do dono
- **Evidência no HEAD:**
  - docs/adr/ contém só 0001-architecture-overview.md; docs/adr/0002-webhooks.md não existe
  - grep webhook em arquivos com 'adr' só encontra planos/QA (PLANO_190, qa/01-INVENTARIO.md, qa/03-ACHADOS.md, estado/EVIDENCIAS.md, PLANO_MELHORIAS_2026.md), nenhum ADR

### E-028. E-028 Tabela webhook_events (idempotência + auditoria)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:138` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - migration com CREATE TABLE webhook_events + UNIQUE(source, external_id) + GRANT + ENABLE RLS + POLICY has_role admin
  - aplicação manual em produção (DDL, chamar o dono)
- **Evidência no HEAD:**
  - grep -rln webhook_events em supabase/migrations, supabase/functions, src = 0 (só aparece em docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md)
  - supabase/functions/webhook-handler/index.ts:50 continua inserindo em alertas_historico a cada chamada, sem deduplicação

### E-029. E-029 _shared/webhooks.ts: assinatura HMAC e constant-time

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:140` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - criar verifyHmacSha256 com crypto.subtle, comparação constant-time e anti-replay de 5 min
  - requireSecret() falhando fechado com 503 quando a env ausente
  - recordEvent()/markProcessed() sobre webhook_events (depende de E-028/idx 27)
  - testes: válida, inválida, ausente, expirada, env ausente
- **Evidência no HEAD:**
  - supabase/functions/_shared/webhooks.ts e webhooks_test.ts não existem (ls _shared)
  - grep crypto.subtle\|timingSafeEqual\|HMAC em supabase/functions = só _shared/webauthn_test.ts
  - supabase/functions/webhook-handler/index.ts:31 ainda compara com !== e só valida se WEBHOOK_SECRET existir (falha aberto)

### E-030. E-030 stripe-webhook: assinatura Stripe + schema de evento

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:142` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - verificação com Stripe.webhooks.constructEventAsync e STRIPE_WEBHOOK_SECRET
  - StripeEventSchema em _shared/schemas.ts
  - idempotência por event.id (depende de webhook_events/idx 27)
  - contract test: payload inválido 422, assinatura inválida 401, replay 200 duplicate:true
  - sem chamador no repo (função isolada, confirmado pela ausência de referências cruzadas)
- **Evidência no HEAD:**
  - supabase/functions/stripe-webhook/index.ts:4,11 continua com GenericPayloadSchema
  - stripe-webhook/index.ts:17-23 ecoa o payload (...v.data); :13 cria client service_role e não usa
  - stripe-webhook/index.ts:27 catch genérico devolve 400

### E-031. E-031 carrier-webhooks: autenticação por segredo de transportadora, não JWT de usuário

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:144` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - verifyHmacSha256 com CARRIER_WEBHOOK_SECRET_<CARRIER> no lugar do auth.getUser()
  - CarrierWebhookSchema como discriminated union por carrier
  - tabela webhook_events (CREATE TABLE + GRANT + RLS + POLICY) e gravação nela
  - atualização de status do romaneio/shipments a partir do evento
  - contract test por transportadora
- **Evidência no HEAD:**
  - supabase/functions/carrier-webhooks/index.ts:19-27 continua exigindo supabaseClient.auth.getUser() e devolve 401 sem sessão de usuário
  - supabase/functions/carrier-webhooks/index.ts:37-46 continua stub: responde {success, function, data: validation.data} ecoando o payload, sem gravar nada
  - supabase/functions/_shared/schemas.ts:432-439 CarrierWebhookSchema segue z.object livre (carrier string, sem discriminated union por transportadora)

### E-032. E-032 webhook-receiver e shipping-track-webhook: unificar ou remover

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:146` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - ADR (idx 26) decidindo o desenho antes de mexer
  - shipping-track-webhook como alias/308 de carrier-webhooks, ou remoção de um dos dois
  - webhook-receiver com 'source' obrigatório e segredo por source
  - nenhum webhook deve ecoar o payload no sucesso
- **Evidência no HEAD:**
  - supabase/functions/webhook-receiver/index.ts:17-24 devolve {success, function, timestamp, ...v.data}, ou seja, ecoa o payload de entrada
  - diff webhook-receiver/index.ts shipping-track-webhook/index.ts: só muda a linha 20 (nome da função); stripe-webhook/index.ts idem. Continuam 3 stubs idênticos, sem auth
  - webhook-receiver/index.ts:13-16 cria client service_role sem usar; não há 'source' obrigatório nem segredo por source

### E-033. E-033 webhook-handler: fail-closed, 400 para JSON inválido, idempotência

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:148` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - parseBody com 400 invalid_json
  - requireSecret() fail-closed
  - external_id no schema + dedup em webhook_events (tabela inexistente)
  - resposta {received:true, duplicate:boolean}
  - contract test dos 3 comportamentos
- **Evidência no HEAD:**
  - supabase/functions/webhook-handler/index.ts:35 'const body = await req.json();' sem catch: JSON inválido cai no catch geral e vira 500 (:68-70)
  - supabase/functions/webhook-handler/index.ts:31 'if (webhookSecret && providedSecret !== webhookSecret)': sem WEBHOOK_SECRET libera tudo (fail-open)
  - supabase/functions/webhook-handler/index.ts:50-56 insere sempre em alertas_historico; não há external_id, dedup nem webhook_events

### E-034. E-034 Schemas Zod estritos para os 5 webhooks (.strict() + enums + limites)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:150` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - _shared/contracts/webhooks/<nome>.v1.ts para os 5 webhooks
  - schemas .strict() com enums, max, datetime() e regex de tracking_code
  - re-export em _shared/schemas.ts
  - 422 unrecognized_keys para campo desconhecido
- **Evidência no HEAD:**
  - ls supabase/functions/_shared/contracts: diretório não existe
  - supabase/functions/_shared/schemas.ts:173-176 WebhookEventSchema com data z.record(z.unknown()) livre e sem .strict()
  - supabase/functions/_shared/schemas.ts:432-439 CarrierWebhookSchema sem .strict(), event/status como string livre, occurred_at sem datetime(), tracking_code sem regex

### E-035. E-035 Contract tests carrier-webhooks

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:152` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - contract_test.ts com os 10 casos
  - HMAC, 405, dedup e gravação (E-031) na função
  - ligar o teste ao runner do CI (qa.yml:112 cobre só _shared/)
- **Evidência no HEAD:**
  - ls supabase/functions/carrier-webhooks: só index.ts, sem contract_test.ts
  - ls supabase/functions/*/contract_test.ts: só carrier-track e db-alert-monitor
  - além disso o CI só roda deno test em supabase/functions/_shared/ (.github/workflows/qa.yml:112), então um teste na pasta da função nem seria executado

### E-036. E-036 Contract tests stripe-webhook

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:154` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - stripe-webhook/contract_test.ts com 11 casos
  - verificação de assinatura Stripe, 405 e 'ignored:true' na implementação
  - inclusão no runner do CI
- **Evidência no HEAD:**
  - ls supabase/functions/stripe-webhook: só index.ts, sem contract_test.ts
  - supabase/functions/stripe-webhook/index.ts é idêntico a webhook-receiver (diff só na linha 20): sem verificação de assinatura Stripe nem 'ignored:true'
  - deno test do CI só em supabase/functions/_shared/ (.github/workflows/qa.yml:112)

### E-037. E-037 Contract tests webhook-receiver

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:156` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - webhook-receiver/contract_test.ts com 11 casos
  - source obrigatório + segredo por source na função (E-032)
  - inclusão no runner do CI
- **Evidência no HEAD:**
  - ls supabase/functions/webhook-receiver: só index.ts, sem contract_test.ts
  - supabase/functions/webhook-receiver/index.ts:10-12 não tem campo source nem segredo por source, então os casos 422 de source desconhecido não têm o que testar
  - deno test do CI só em _shared/ (.github/workflows/qa.yml:112)

### E-038. E-038 Contract tests shipping-track-webhook

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:158` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - shipping-track-webhook/contract_test.ts com 10 casos
  - alias/delegação para carrier-webhooks (E-032)
  - inclusão no runner do CI (qa.yml:112 cobre só _shared/)
- **Evidência no HEAD:**
  - ls supabase/functions/shipping-track-webhook: só index.ts, sem contract_test.ts
  - shipping-track-webhook/index.ts é stub independente (diff com webhook-receiver só na linha 20); não delega nem é alias de carrier-webhooks

### E-039. E-039 Contract tests webhook-handler (substituir os 3 testes atuais)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:160` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - webhook-handler/contract_test.ts único com 12 casos importando WebhookEventSchema real
  - remover tests/webhook-handler_test.ts, webhook-handler/contract.test.ts e webhook-handler/index.test.ts
  - ligar ao deno test do CI
- **Evidência no HEAD:**
  - supabase/functions/webhook-handler/contract_test.ts não existe (ls: só contract.test.ts, index.test.ts, index.ts)
  - supabase/functions/tests/webhook-handler_test.ts:3 continua usando BASE_URL localhost:54321 e :36-39 aceita 401 como ok
  - supabase/functions/webhook-handler/contract.test.ts:9-12 e index.test.ts:4-7 continuam redefinindo WebhookSchema localmente em vez de importar o real

### E-040. E-040 Rate limit e tamanho de payload em todos os webhooks

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:162` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - rateLimit com key source+ip em carrier-webhooks, webhook-receiver, shipping-track-webhook e stripe-webhook
  - limite de 256 KB com 413 nos 5 webhooks (webhook-handler está em 1 MB)
  - contract test de 429/413 em cada webhook
- **Evidência no HEAD:**
  - supabase/functions/webhook-handler/index.ts:17-18 aplica rateLimit com RateLimitPresets.webhook (_shared/rate-limit.ts:102: 120/60s), mas a key é fixa 'webhook-handler', sem source+ip
  - supabase/functions/webhook-handler/index.ts:22-25 devolve 413 acima de 1 MB (o plano pede 256 KB)
  - supabase/functions/_shared/rate-limit.ts:73-90 o contrato 429 com retry_after_seconds já existe

### E-041. E-041 withLogging + x-request-id nos webhooks

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:164` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - envolver os 5 handlers com withLogging
  - logar source, external_id, version, signature_valid, duration_ms
  - aplicar redact() ao payload logado
  - contract test verificando header x-request-id na resposta
- **Evidência no HEAD:**
  - grep -rn withLogging nos 5 webhooks (stripe-webhook, carrier-webhooks, webhook-receiver, shipping-track-webhook, webhook-handler) = 0 ocorrências
  - supabase/functions/stripe-webhook/index.ts:6 usa serve() cru, sem withLogging nem redact
  - supabase/functions/webhook-handler/index.ts:14 Deno.serve sem withLogging; :59 e :69 usam console.error

### E-042. E-042 Painel admin de eventos de webhook

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:166` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - tabela webhook_events (E-028) inexistente em migrations
  - página src/pages/admin/WebhookEventsPage.tsx com filtros, estados loading/erro/vazio e .limit(500)
  - rota admin/webhooks em src/routes/adminRoutes.tsx e entrada em sidebarNavData.ts
  - src/services/webhookEventsService.ts e botão reprocessar com X-Replay
- **Evidência no HEAD:**
  - ls src/pages/admin \| grep -i webhook = vazio (não há WebhookEventsPage.tsx)
  - grep -i webhook em src/routes/*.tsx, src/App.tsx e src/components/layout/sidebar/sidebarNavData.ts = 0 ocorrências
  - ls src/services \| grep -i webhook = vazio (não há webhookEventsService.ts)

### E-043. E-043 Reprocessamento idempotente (webhook-replay)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:168` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Tabela webhook_events com status/error
  - Gravar status='failed'+error nas funções de webhook
  - supabase/functions/webhook-replay/index.ts com JWT admin que relê o payload e reexecuta
  - Dedup garantindo não duplicar efeitos + contract test
- **Evidência no HEAD:**
  - ls supabase/functions \| grep -i replay = vazio (não existe webhook-replay/index.ts)
  - grep -rln 'webhook-replay\|X-Replay' em supabase, src, scripts = 0
  - grep -rn webhook_events em supabase/migrations = 0 (sem status='failed'/error persistidos)

### E-044. E-044 verify_jwt=false declarado em config.toml para webhooks

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:170` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Assinatura obrigatória (pré-requisito) antes de abrir verify_jwt
  - Blocos [functions.<webhook>] verify_jwt=false para os 5
  - Documentar em docs/agentes/edge-functions.md
  - Verificação em produção (não verificável estaticamente)
- **Evidência no HEAD:**
  - supabase/config.toml:18-57 declara [functions._] só para alert-expiration, carrier-track, nfe-import, previsao-demanda, produtos-sync, reorder-check, safety-stock, scanner-ocr, send-email-alert, stock-alert e 4 webauthn-_; nenhum dos 5 webhooks
  - supabase/config.toml:9 só cita webhooks em comentário
  - grep -i webhook docs/agentes/edge-functions.md = 0 ocorrências (não documentado)

### E-045. E-045 Segredos dos webhooks por ambiente

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:172` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Resposta 503 misconfigured fail-closed quando o segredo falta
  - Nomes STRIPE_WEBHOOK_SECRET e CARRIER_WEBHOOK_SECRET_* em .env.example
  - Dono definir os secrets via supabase secrets set (não verificável no repo)
- **Evidência no HEAD:**
  - .env.example:33 lista apenas WEBHOOK_SECRET entre segredos de servidor; STRIPE_WEBHOOK_SECRET e CARRIER_WEBHOOK_SECRET_* ausentes
  - supabase/functions/webhook-handler/index.ts:28-33 com WEBHOOK_SECRET ausente libera tudo (if (webhookSecret && ...)), não devolve 503 misconfigured
  - supabase/functions/stripe-webhook/index.ts:6-29 não lê nenhum segredo

### E-046. E-046 Smoke test pós-deploy dos webhooks

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:174` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar scripts/smoke-webhooks.mjs enviando payload assinado
  - Ação ping que não persiste nos 5 webhooks
  - Ligar no cd.yml (decisão do dono) ou documentar execução manual pós-deploy
- **Evidência no HEAD:**
  - find scripts -iname '_smoke_' = vazio (não existe scripts/smoke-webhooks.mjs)
  - grep -rn smoke-webhooks em .github e package.json = 0
  - grep -rn -i webhook .github/workflows = 0 ocorrências

### E-047. E-047 Alinhar Bitrix24 ao modelo de webhooks

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:176` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Apagar src/config/bitrix24-client.ts e a reexportação em src/config/index.ts:47
  - Remover VITE_BITRIX24_WEBHOOK_URL/VITE_CORREIOS_API_KEY de environment.ts e de .env.example
  - Rotação do token Bitrix exposto (só o dono)
  - Aceite grep -rn bitrix src → 0, falha hoje
- **Evidência no HEAD:**
  - src/config/bitrix24-client.ts:11 ainda contém const BITRIX_WEBHOOK_URL com token embutido no código (valor não reproduzido)
  - src/config/index.ts:47 reexporta bitrix24, Bitrix24Client, lalamove, expedicao, SPA_CONFIG de ./bitrix24-client
  - src/config/environment.ts:67-73 lê VITE_BITRIX24_WEBHOOK_URL e VITE_CORREIOS_API_KEY (públicos no bundle)

### E-048. E-048 Contrato de CORS dos webhooks

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:178` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Webhooks responderem sem Access-Control-Allow-Origin para origem desconhecida
  - 405 em OPTIONS não-preflight
  - cors.ts deixar de ecoar permitidas[0]
  - Contract test verificando ausência do header
- **Evidência no HEAD:**
  - supabase/functions/_shared/cors.ts:32 allowedOrigin = permitidas.includes(origin) ? origin : permitidas[0] — origem desconhecida ainda recebe o primeiro item, não ausência de header
  - supabase/functions/_shared/cors.ts:35 sempre emite Access-Control-Allow-Origin
  - supabase/functions/stripe-webhook/index.ts:7-8, webhook-receiver/index.ts:7-8, shipping-track-webhook/index.ts:7-8, webhook-handler/index.ts:11,15 e carrier-webhooks/index.ts:9,25 continuam usando getCorsHeaders nos webhooks

### E-049. E-049 Documentação de cada webhook

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:180` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Registry de contratos (idx 51) e scripts/gen-openapi.mjs
  - 5 arquivos docs/webhooks/<nome>.md com payload, headers, erros e exemplos curl
  - Link em docs/agentes/edge-functions.md
- **Evidência no HEAD:**
  - ls docs/webhooks → 'No such file or directory'
  - find docs -iname '_webhook_' = vazio
  - find scripts -iname '_openapi_' = vazio (não existe scripts/gen-openapi.mjs)

### E-050. E-050 Métrica Prometheus de webhooks

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:182` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar _shared/webhooks.ts incrementando contadores
  - estoki_webhook_events_total{source,version,status} e estoki_webhook_signature_failures_total{source}
  - Expor em /functions/v1/metrics (depende de webhook_events, idx 42)
- **Evidência no HEAD:**
  - supabase/functions/metrics/index.ts:86-179 registra só estoki_queries_total, estoki_query__, estoki_operation__, estoki_db__, estoki_alerts_total, estoki_audit_events_total, estoki_metrics__; nenhuma série de webhook
  - grep -n webhook em supabase/functions/_shared/prometheus.ts e metrics/index.ts = 0
  - supabase/functions/_shared/webhooks.ts não existe (ls _shared \| grep webhook = vazio)
