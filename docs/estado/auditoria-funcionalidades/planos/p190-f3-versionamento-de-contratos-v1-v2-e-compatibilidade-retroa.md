# Plano de 190 etapas (front-end e contratos) — F3 · Versionamento de contratos v1/v2 e compatibilidade retroativa (E-051 → E-068)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 18         | 0                |

Etapas de `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` cuja ação ou aceite **não** está implementada no HEAD.

### E-051. E-051 Política de versionamento de contratos (ADR 0003)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:186` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Escrever docs/adr/0003-versionamento-contratos.md (header X-Estoki-Contract-Version, regras de breaking change, janela de 90 dias, headers Deprecation/Sunset/Link)
  - Aprovação do dono
- **Evidência no HEAD:**
  - docs/adr/ contém só 0001-architecture-overview.md; não existe 0003-versionamento-contratos.md (ls docs/adr)
  - grep -rniE 'X-Estoki-Contract\|contract-version\|Sunset\|Deprecation' em _.ts/_.tsx/*.md fora de node_modules: só aparece em docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md

### E-052. E-052 Registry de contratos versionados

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:188` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar _shared/contracts/registry.ts com defineContract/resolveVersion, 400 unsupported_version, headers de versão e depreciação
  - Criar registry_test.ts com os 4 casos do aceite
- **Evidência no HEAD:**
  - supabase/functions/_shared/contracts/ não existe (ls: No such file or directory)
  - grep 'defineContract\|resolveVersion\|unsupported_version' em .ts: nenhum resultado

### E-053. E-053 Adaptadores v1→v2 (upcast)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:190` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Depende integralmente de E-052 (registry de contratos), que não existe
  - Criar supabase/functions/_shared/contracts/webhooks/<nome>.upcast.ts por contrato com 2 versões
  - Testes de propriedade v1 válido → upcast → válido em v2
- **Evidência no HEAD:**
  - grep -rni 'upcast' em .ts: nenhum resultado
  - supabase/functions/_shared/contracts/webhooks/ não existe

### E-054. E-054 webhook-handler v2

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:192` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar _shared/contracts/webhooks/webhook-handler.v2.ts (.strict(), event enum, event_id obrigatório, discriminated union por event)
  - Dedup por hash do payload em v1 e por event_id em v2 no webhook-handler/index.ts
  - Contract tests v1 e v2
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:173-176 WebhookEventSchema continua fraco: event z.string().min(1).max(200), data z.record(z.unknown()) — sem .strict(), sem event_id, occurred_at ou source
  - supabase/functions/webhook-handler/index.ts:5,36 usa só WebhookEventSchema; grep 'event_id\|dedup\|hash' no index.ts: nenhum resultado
  - supabase/functions/webhook-handler/contract.test.ts: grep 'v2\|event_id\|version' sem resultado

### E-055. E-055 carrier-webhooks v2

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:194` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Schema v2 com events[] em lote, carrier_event_id, location, signature_version
  - Upcast de v1 para lote de 1
  - Persistência real em webhook_events (hoje é só eco na resposta HTTP)
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:432-438 CarrierWebhookSchema aceita evento único (carrier, event, tracking_code...), sem events[], carrier_event_id, location ou signature_version
  - supabase/functions/carrier-webhooks/index.ts:37-46 só ecoa validation.data na resposta; não grava em webhook_events
  - Arquivo carrier-webhooks.v2.ts não existe (ls supabase/functions/carrier-webhooks → só index.ts)

### E-056. E-056 webhook-receiver v2 (source + schema_ref)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:196` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Schema v2 exigindo source, event_id, payload, schema_ref
  - Roteamento pelo contrato interno (hoje não roteia nada)
  - Contract tests
- **Evidência no HEAD:**
  - supabase/functions/webhook-receiver/index.ts:11 valida só GenericPayloadSchema (schemas.ts:733-737: z.record(z.unknown()) até 100KB)
  - webhook-receiver/index.ts:17-24 apenas ecoa ...v.data; cria client service_role (linha 13-16) sem usá-lo
  - grep 'schema_ref' em supabase/functions: nenhum resultado; não existe webhook-receiver.v2.ts

### E-057. E-057 Testes de compatibilidade retroativa (golden files)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:198` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar _shared/testing/golden/<webhook>/v1\|v2/*.json anonimizados
  - Criar _shared/testing/compat_test.ts rodando cada golden v1 contra v1 e v2 via upcast
  - Adicionar regra no CONTRIBUTING.md
- **Evidência no HEAD:**
  - supabase/functions/_shared/testing/ não existe (ls: No such file or directory)
  - grep -rn 'golden' em .ts de supabase/ e src/: nenhum resultado
  - CONTRIBUTING.md: grep 'contract\|golden' sem resultado (regra de golden obrigatório ausente)

### E-058. E-058 Teste "v1 nunca quebra sem Sunset"

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:200` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Depende do registry de contratos (E-052), inexistente
  - Criar _shared/contracts/registry_policy_test.ts validando sunset futuro e default ≠ versão mais nova
- **Evidência no HEAD:**
  - registry_policy_test.ts não existe; supabase/functions/_shared/contracts/ ausente
  - grep 'deprecated.*sunset\|Sunset' em .ts: nenhum resultado

### E-059. E-059 Telemetria de uso por versão de contrato

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:202` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Registrar estoki_contract_requests_total{fn,version,outcome} em _shared/prometheus.ts
  - Incrementar a partir do registry.ts (inexistente) e expor em metrics/index.ts
- **Evidência no HEAD:**
  - grep 'contract_requests_total' em .ts: nenhum resultado
  - supabase/functions/metrics/index.ts:86-137 expõe estoki_queries_total, estoki_operation_requests_total, estoki_db_* — nenhuma série por fn/version/outcome
  - supabase/functions/_shared/prometheus.ts não define métrica estoki_contract_* (grep 'estoki_' sem resultado nele)

### E-060. E-060 Alerta de uso de versão depreciada

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:204` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Regra no db-alert-monitor: version depreciada com >0 req em 7 dias antes do sunset → alertas_historico tipo webhook
  - Depende de E-052 (registry) e E-059 (telemetria por versão), ambos inexistentes
  - Contract test da regra
- **Evidência no HEAD:**
  - supabase/functions/db-alert-monitor/index.ts:5 grava em alertas_historico, mas a única fonte de regra é admin.rpc('check_db_alert_thresholds') (index.ts:72); grep 'version\|deprecat\|webhook' no arquivo: nenhum resultado
  - Não há telemetria por versão (E-059) para alimentar a regra

### E-061. E-061 Versão de contrato nas funções chamadas pelo front (X-Estoki-Contract-Version em invokeFn)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:206` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar src/lib/edge/contracts.ts com a versão de cada função
  - ai-invoke.ts (ou wrapper equivalente) enviar o header X-Estoki-Contract-Version
  - Edges responderem 400 unsupported_version
  - UI mostrar 'atualize a página' (grep confirma 0 ocorrências)
  - Teste unitário
- **Evidência no HEAD:**
  - src/lib/edge/ não existe no HEAD (ls falha): faltam invoke.ts e contracts.ts
  - grep 'Contract-Version\|contract_version\|unsupported_version\|contractVersion' em src/, supabase/ e scripts/: 0 ocorrências
  - grep 'X-Estoki' em src/ e supabase/: 0 ocorrências; 'invokeFn' só aparece em src/components/admin/AuditoriaEnterpriseViewer.tsx, src/lib/**tests**/seo-canonico.test.ts e src/pages/admin/ApiPortalPage.tsx, sem wrapper central

### E-062. E-062 Documentar matriz de versões (docs/webhooks/VERSOES.md)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:208` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar o script gerador scripts/gen-openapi.mjs
  - Gerar docs/webhooks/VERSOES.md com versões, status ativa/depreciada/sunset e diferenças v1→v2
- **Evidência no HEAD:**
  - docs/webhooks/ não existe no HEAD (ls falha)
  - scripts/gen-openapi.mjs não existe (ls scripts \| grep openapi: vazio)
  - find docs -iname '_versoes_': nenhum arquivo

### E-063. E-063 OpenAPI por versão

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:210` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Gerador scripts/gen-openapi.mjs
  - Campo x-contract-version e requestBody oneOf por versão
  - Documentar respostas 422 e 400 unsupported_version
  - Swagger em /admin/api mostrar v1 e v2
- **Evidência no HEAD:**
  - public/openapi.json:2 tem 'openapi': '3.1.0' e :15 tem 'servers', mas grep 'x-contract-version\|oneOf\|unsupported' no arquivo: 0 ocorrências
  - scripts/gen-openapi.mjs não existe; nenhum script em scripts/, package.json ou .github referencia openapi.json (o arquivo é estático)
  - src/pages/admin/ApiPortalPage.tsx:26 carrega o Swagger UI de '/openapi.json', que não traz versões

### E-064. E-064 Procedimento de sunset (runbook)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:212` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Escrever docs/webhooks/RUNBOOK-SUNSET.md
  - Criar o registry de contratos e o teste do E-058 que impede pular etapas
- **Evidência no HEAD:**
  - docs/webhooks/RUNBOOK-SUNSET.md não existe (docs/webhooks/ ausente)
  - grep -rli 'sunset' em docs/*.md: só aparece no próprio plano docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md
  - Não há registry de contratos: grep 'contractRegistry\|CONTRACT_REGISTRY\|contracts/registry' vazio, então o teste do E-058 também não existe

### E-065. E-065 Depreciar shipping-track-webhook com Sunset

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:214` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Responder com os headers Deprecation, Sunset (+90 dias) e Link apontando para carrier-webhooks
  - Marcar o alias como deprecated no registry (que também não existe — ver idx 63)
  - Contract test que verifica os headers
  - A função continua sendo um stub que só ecoa o payload (index.ts:16-24)
- **Evidência no HEAD:**
  - supabase/functions/shipping-track-webhook/index.ts:10-24 valida com GenericPayloadSchema e devolve eco {success, function, timestamp, ...v.data}, sem headers Deprecation/Sunset/Link
  - grep 'Deprecation\|Sunset' em supabase/ e src/ (*.ts): 0 ocorrências
  - Não existe registry de contratos nem contract_test.ts para shipping-track-webhook (o único arquivo da pasta é index.ts)

### E-066. E-066 Depreciar GenericPayloadSchema para webhooks

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:216` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar a versão v2 dos webhooks com schema próprio
  - Marcar a v1 com Generic como deprecated no registry
  - Fazer o audit do E-008 listar quem usa Generic
  - Aceite pendente confirmado: 0 webhooks em Generic na v2 (hoje são 3: stripe-webhook, webhook-receiver, shipping-track-webhook)
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:732-733: GenericPayloadSchema continua 'permissive', sem marcação de deprecated
  - 79 funções importam GenericPayloadSchema, entre elas os webhooks stripe-webhook/index.ts:4, webhook-receiver e shipping-track-webhook/index.ts:4
  - grep -i 'deprecat' em supabase/functions/*.ts: 0 ocorrências; não há separação v1/v2

### E-067. E-067 Teste e2e de versão com o emissor real (Stripe CLI)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:218` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar scripts/smoke-stripe.sh
  - Documentar stripe listen --forward-to e stripe trigger
  - stripe-webhook persistir o evento para ele aparecer no painel do E-042
  - Verificar a assinatura Stripe (hoje index.ts nem lê o header de assinatura)
- **Evidência no HEAD:**
  - scripts/smoke-stripe.sh não existe (ls falha)
  - docs/webhooks/stripe-webhook.md não existe; grep 'stripe listen\|stripe trigger' em docs/ e scripts/ só encontra o próprio plano (PLANO_190...:218)
  - supabase/functions/stripe-webhook/index.ts:10-24 é um stub: GenericPayloadSchema + eco, sem verificar assinatura e sem gravar nada que um painel pudesse exibir

### E-068. E-068 Versionamento também no envelope de erro

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:220` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Envelope de erro (envelope.ts) carregar contract_version
  - Criar error_contract_test.ts provando que o 422 tem o mesmo shape em v1 e v2
- **Evidência no HEAD:**
  - supabase/functions/_shared/http.ts não existe; o envelope de erro está em supabase/functions/_shared/envelope.ts (semValidacao em :71-76 devolve erro 422 VALIDATION_ERROR) e não tem contract_version
  - grep 'contract_version' em supabase/: 0 ocorrências
  - find 'error_contract_test.ts': nenhum arquivo
