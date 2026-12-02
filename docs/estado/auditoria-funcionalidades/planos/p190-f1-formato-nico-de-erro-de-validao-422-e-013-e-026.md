# Plano de 190 etapas (front-end e contratos) — F1 · Formato único de erro de validação (422) (E-013 → E-026)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 5        | 9          | 0                |

Etapas de `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` cuja ação ou aceite **não** está implementada no HEAD.

### E-013. E-013 · Módulo _shared/http.ts com envelope único

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:106` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Sem badRequest(400)/unauthorized(401)/forbidden(403)/conflict(409)/tooManyRequests(429) — confirmado ausência total no grep
  - Nenhuma resposta carrega x-request-id ou request_id
  - Shape sem fields[].path/code; INVALID_JSON responde 422, não 400, divergindo do plano citado
- **Evidência no HEAD:**
  - supabase/functions/_shared/http.ts não existe (ls _shared/); a etapa foi feita com outro nome: supabase/functions/_shared/envelope.ts:2 cita 'E-013/E-014 do PLANO_190'
  - envelope.ts:71 semValidacao → 422 VALIDATION_ERROR; :79 metodoNaoPermitido → 405 + header Allow; :85 naoEncontrado → 404; :111 erroInterno → 500 sem vazar mensagem; :53 erro() com getCorsHeaders(req)
  - envelope.ts:138-145 — JSON inválido responde 422 INVALID_JSON (o plano pedia 400 para requisição malformada)

### E-014. E-014 · parseBody(req, schema) que une parse + validação

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:108` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Sem parseQuery(req, schema) para searchParams
  - Sem parseMultipart(req, schema)
  - Sem caso empty_body distinto; não há 400 para malformado (tudo cai em 422)
- **Evidência no HEAD:**
  - supabase/functions/_shared/envelope.ts:135-156 — `corpoValidado(req, schema)` devolve `{ok:true,data}\|{ok:false,resposta}`: JSON quebrado → 422 INVALID_JSON (:140-145), falha de schema → semValidacao 422 (:148-151)
  - grep `parseBody\|parseQuery\|parseMultipart` em supabase/functions → nenhuma ocorrência
  - envelope.ts não distingue body vazio (`empty_body`) — body vazio cai em INVALID_JSON

### E-015. E-015 · Deprecar validateInput/errorResponse com adaptador

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:110` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar validateInputResponse(schema,data,req) que delegue para o 422 do envelope
  - Marcar _shared/validation.ts como @deprecated apontando para envelope.ts
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:790-805 — validateInput inalterado, devolve objeto `{success:false,error,details}`
  - grep `validateInputResponse` em supabase/functions → nenhuma ocorrência
  - grep `deprecated` em _shared/schemas.ts e _shared/validation.ts → nenhuma ocorrência; validation.ts:17 errorResponse sem marcação

### E-016. E-016 · Testes de contrato do envelope de erro (matriz)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:112` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar _shared/testing/error_contract_test.ts com a matriz de casos (campo ausente, tipo errado, JSON inválido, método errado etc.)
  - Migrar carrier-track para o envelope antes de rodar a matriz contra ela
- **Evidência no HEAD:**
  - ls supabase/functions/_shared/testing → diretório não existe; grep `error_contract` em supabase/functions → nada
  - supabase/functions/_shared/envelope.test.ts testa só os helpers isolados, não uma função de referência
  - carrier-track/index.ts não importa _shared/envelope (grep -c = 0), então a matriz não passaria contra ela

### E-017. E-017 · Migrar os 5 webhooks para o envelope 422

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:114` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Trocar validação por corpoValidado/semValidacao (422) nos 5 webhooks
  - catch → erroInterno (500) em stripe-webhook, webhook-receiver, shipping-track-webhook
  - 405 para método≠POST em stripe-webhook, webhook-receiver, shipping-track-webhook, carrier-webhooks
  - Nenhum contract test dos 5 webhooks encontrado
- **Evidência no HEAD:**
  - supabase/functions/stripe-webhook/index.ts:12 — `if (!v.success) return new Response(JSON.stringify(v), { status: 400 ...})`; :27 catch devolve 400 com error.message
  - webhook-receiver/index.ts:12 e :27 e shipping-track-webhook/index.ts:12 e :27 — mesmo padrão (400 em validação e em exceção)
  - carrier-webhooks/index.ts:33-34 — `{error, details}` com status 400

### E-018. E-018 · Migrar as 18 funções chamadas pelo front

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:116` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Migrar as ~17-19 funções restantes para corpoValidado/semValidacao mantendo success:true onde o front lê data.success
  - Aceite (grep -L do envelope nas 18 → 0) não atingido
- **Evidência no HEAD:**
  - Das funções chamadas pelo front (src/hooks/useWebAuthn.ts:93-236, src/lib/ai-invoke.ts:31, src/pages/admin/IntegrationsPage.tsx:29-78, src/pages/admin/SimulationPage.tsx:40-61, src/pages/IntegracaoTransportadoras.tsx:92, src/pages/RelatoriosAgendados.tsx:124, etc.), só dashboard-stats importa _shared/envelope
  - grep -c `_shared/envelope` = 0 em scanner-ocr, alerta-divergencia-fornecedor, gerar-desafios-diarios, webauthn-*(4), ai-assistant, previsao-demanda, backend-health, integration-sap/totvs/amazon/mercado-livre/ifood/rappi, carrier-track, send-email-alert, health-check, nfe-import
  - supabase/functions/ai-assistant/index.ts:16-19 — ainda `{error: v.error, details: v.details}` com status 400

### E-019. E-019 · Migração em lote JSON.stringify(v) → validationError (145 funções)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:118` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Criar codemod scripts/codemod-422.mjs
  - Migrar as 121 funções restantes com o padrão JSON.stringify(v)/(__v) (ex.: stripe-webhook:12, webhook-receiver:12, shipping-track-webhook:12)
- **Evidência no HEAD:**
  - ls scripts \| grep codemod\|422 → `scripts/codemod-422.mjs` não existe
  - grep -rln `JSON.stringify(v)\|JSON.stringify(__v)` supabase/functions/*/index.ts → 121 arquivos (plano partia de 145; aceite exige 0)
  - Redução veio da migração manual de 30 funções para _shared/envelope em 602f804 (#366), não de codemod

### E-020. E-020 · Migração das 51 {error, details} e 7 safeParse diretos

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:120` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Trocar as ~46-47 ocorrências de {error,details} e as 6 safeParse diretos por semValidacao/corpoValidado (422)
  - scripts/audit-zod.mjs não tem nenhuma referência a 422 — confirma ausência da coluna citada, não apenas 'não verificado'
- **Evidência no HEAD:**
  - ai-assistant/index.ts:18-19 — `{error, details}` status 400
  - carrier-webhooks/index.ts:33-34 — `{error, details}` status 400
  - broadcast-event/index.ts:23-29 — safeParse direto + `{error:'Validation failed', details}` 400

### E-021. E-021 Exceção interna nunca vira 400

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:122` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Dezenas de funções (confirmado grep amplo: 189 com 'status: 400', incluindo catches genéricos) ainda devolvem 400 com error.message no catch
  - Não há request_id na resposta 500 nem logger estruturado (só console.error)
  - Não existe _shared/http.ts nem HttpError — solução real é ErroPublico em envelope.ts
- **Evidência no HEAD:**
  - supabase/functions/_shared/envelope.ts:111-124 erroInterno(): ErroPublico responde com o próprio status; qualquer outra exceção vira 500 INTERNAL_ERROR com console.error
  - supabase/functions/_shared/envelope.ts:90-97 classe ErroPublico(status, codigo) para erros de domínio (404/409 etc.)
  - supabase/functions/_shared/envelope.test.ts:44,52 testes de erroInterno (500 e ErroPublico 404)

### E-022. E-022 OpenAPI: schema Error + resposta 422 em todos os paths

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:124` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar schema ValidationError/Error alinhado a envelope.ts (code, details, fields[])
  - Adicionar resposta 422 a todo path com requestBody (hoje 0 de 11)
  - Criar scripts/gen-openapi.mjs
- **Evidência no HEAD:**
  - grep -c '"422"' public/openapi.json = 0; 11 operações com requestBody em 248 paths
  - public/openapi.json components.schemas.Error = {error, code?, details?} (sem ValidationError)
  - scripts/gen-openapi.mjs não existe (ls scripts \| grep openapi vazio)

### E-023. E-023 Cliente tipado no front: invokeFn() que lê o corpo do erro

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:126` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - criar src/lib/edge/invoke.ts com invokeFn, EdgeValidationError, EdgeHttpError e fieldErrorsToForm
  - criar src/lib/edge/**tests**/invoke.test.ts com Response 422 simulada
- **Evidência no HEAD:**
  - src/lib/edge/ não existe (ls falhou)
  - grep -rln 'invokeFn\|EdgeValidationError\|fieldErrorsToForm' src = nenhum resultado relevante; só src/config/error-handler.ts casa com 'context' (é contexto de AppError, não error.context de FunctionsHttpError)
  - src/lib/ai-invoke.ts:31 continua chamando supabase.functions.invoke direto sem ler o corpo do erro

### E-024. E-024 Migrar os 12 pontos de functions.invoke do front para invokeFn

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:128` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - E-023 é pré-requisito e continua ausente
  - todas as 12 chamadas seguem diretas via supabase.functions.invoke
  - nenhum tratamento de fields[] de erro chegando a formulário/toast
- **Evidência no HEAD:**
  - grep -rn 'functions.invoke(' src (sem testes) = 10 ocorrências + 2 genéricas (BackendHealthPage.tsx:127, IntegracaoTransportadoras.tsx:92) = 12
  - src/hooks/useWebAuthn.ts:93,144,185,236; src/hooks/useDivergencias.ts:173; src/hooks/useDesafiosDiarios.ts:191; src/pages/RelatoriosAgendados.tsx:124; src/pages/admin/IntegrationsPage.tsx:117; src/lib/ai-invoke.ts:31; src/components/scanner/ScannerOCR.tsx:46
  - invokeFn não existe (ver E-023)

### E-025. E-025 Gerador de OpenAPI a partir dos schemas Zod

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:130` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - criar registry _shared/contracts/registry.ts
  - criar scripts/gen-openapi.mjs com zod-to-openapi
  - job de CI comparando saída gerada com public/openapi.json
- **Evidência no HEAD:**
  - scripts/gen-openapi.mjs não existe
  - supabase/functions/_shared/contracts/ não existe
  - package.json sem 'openapi' (grep -n openapi package.json vazio); .github/workflows sem referência a openapi

### E-026. E-026 Mover openapi.json para rota autenticada

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:132` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - mover para src/contracts/openapi.json e importar dinamicamente na página admin
  - remover public/openapi.json e ajustar src/lib/**tests**/seo-canonico.test.ts:35 que lê o arquivo público
  - verificação de curl /openapi.json → 404 pós-deploy é NÃO VERIFICÁVEL ESTATICAMENTE (depende de produção)
- **Evidência no HEAD:**
  - public/openapi.json existe (350046 bytes)
  - src/pages/admin/ApiPortalPage.tsx:26 SwaggerUIBundle url: "/openapi.json" (arquivo público); :76 link de download e :82 editor.swagger.io com ?url=/openapi.json
  - src/contracts/ não existe
