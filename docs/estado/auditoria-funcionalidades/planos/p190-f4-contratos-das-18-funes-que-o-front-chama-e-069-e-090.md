# Plano de 190 etapas (front-end e contratos) — F4 · Contratos das 18 funções que o front chama (E-069 → E-090)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 6        | 16         | 0                |

Etapas de `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` cuja ação ou aceite **não** está implementada no HEAD.

### E-069. E-069 scanner-ocr: alinhar o contrato quebrado entre front e função

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:226` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - useScanner montar FormData (ou o handler aceitar JSON base64 conforme o content-type)
  - Contract test cobrindo multipart e JSON
  - Confirmar 200 em produção
- **Evidência no HEAD:**
  - src/hooks/useScanner.ts:182-185 continua enviando JSON {image: imageBase64, extractData: true} via aiInvoke
  - supabase/functions/scanner-ocr/index.ts:18-19 continua só com req.formData() + formData.get('image'): não há caminho para application/json
  - src/components/scanner/ScannerOCR.tsx:46 é o único chamador que envia FormData

### E-070. E-070 scanner-ocr: schema de upload (MIME, tamanho, campos)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:228` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Criar _shared/contracts/uploads.ts com UploadSchema e parseMultipart compartilhados
  - Aplicar no scanner-ocr: imagem em allowlist, ≤10 MB, 422 com fields[].path='file'
  - Responder 413 para arquivo acima do limite (upload-image hoje devolve 422)
  - Criar scanner-ocr/contract_test.ts
  - Validar também parse-excel, parse-pdf, upload-file, upload-multiple e merge-pdfs
- **Evidência no HEAD:**
  - supabase/functions/scanner-ocr/index.ts:18-25 lê formData.get('image') as File e só confere se existe: sem allowlist de MIME, sem limite de tamanho, sem sanitizar o nome
  - supabase/functions/_shared/contracts/ não existe (falta uploads.ts / UploadSchema); grep 'UploadSchema\|parseMultipart' em supabase/functions: 0 ocorrências
  - Melhoria parcial em outra função: supabase/functions/upload-image/index.ts:14-15 define MAX_BYTES de 10 MB e allowlist TIPOS, :17-23 sanitiza o nome e :38-46 responde semValidacao (422, envelope.ts:76), inclusive acima de 10 MB (deveria ser 413)

### E-071. E-071 alerta-divergencia-fornecedor: passar a ler e validar o body

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:230` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar AlertaDivergenciaSchema (fornecedor, periodo_dias, itens[] com lote_id/divergencia) e ler com corpoValidado/parseBody
  - Processar o payload recebido (hoje o fornecedor enviado pelo hook não filtra nada)
  - Responder {data:{alertas_criados}} e tipar a resposta no hook
  - Contract test com body válido/inválido
- **Evidência no HEAD:**
  - supabase/functions/alerta-divergencia-fornecedor/index.ts:15-38 — a função nunca chama req.json(); faz análise fixa dos lotes dos últimos 30 dias (dataLimite = now-30) para todos os fornecedores
  - supabase/functions/alerta-divergencia-fornecedor/index.ts:1-5 — sem import de zod/schemas/corpoValidado
  - src/hooks/useDivergencias.ts:173-193 — hook envia body {fornecedor, divergencias[], metricas}, que continua ignorado

### E-072. E-072 ai-assistant: schema estrito + 422 + contract test

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:232` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - .strict() no schema; limite 1..4000; context tipado; max_tokens int 1..4096
  - Usar corpoValidado (422 VALIDATION_ERROR/INVALID_JSON) em vez de 400
  - Contract test com os 6 casos (faltam campo extra, método GET, JSON inválido); arquivo é contract.test.ts e não contract_test.ts
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:359-362 — AiAssistantSchema = z.object({message: min1 max8000, context: z.unknown().optional()}) sem .strict(), campo 'message' (não 'prompt'), sem max_tokens
  - supabase/functions/ai-assistant/index.ts:15-22 — req.json() direto + validateInput; inválido devolve 400 {error, details}, não 422 do envelope
  - supabase/functions/ai-assistant/index.ts:59 — max_tokens fixo 2000

### E-073. E-073 previsao-demanda: sair do GenericPayloadSchema

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:234` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar DemandForecastSchema (produto_id uuid, horizonte_dias, metodo enum) em _shared/schemas.ts
  - Substituir GenericPayloadSchema por esse schema com erro 422 padronizado
  - Contract test cobrindo metodo inválido
- **Evidência no HEAD:**
  - supabase/functions/previsao-demanda/index.ts:5 — import { GenericPayloadSchema, validateInput }
  - supabase/functions/previsao-demanda/index.ts:30-32 — validateInput(GenericPayloadSchema, __raw); inválido → 400
  - supabase/functions/_shared/schemas.ts:733-737 — GenericPayloadSchema = z.record(z.unknown()) permissivo

### E-074. E-074 carrier-track: contrato explícito de modo simulado

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:236` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Não persistir em shipments quando mode='simulated'
  - Resposta no envelope {data:{mode, events[]}}
  - Front exibir/avisar modo simulado em vez de sempre 'Rastreio atualizado!'
  - Contract test 'sem credencial → simulated e zero writes'
- **Evidência no HEAD:**
  - supabase/functions/carrier-track/index.ts:32-43 — mode 'real'\|'simulated' existe; 'real' só com carrier=correios + hasCredentials()
  - supabase/functions/carrier-track/index.ts:45-72 — sem eventos, inventa 4 eventos fixos (posted→delivered)
  - supabase/functions/carrier-track/index.ts:76-89 — grava status/tracking_events em shipments SEMPRE, inclusive em mode 'simulated' (defeito central continua)

### E-075. E-075 send-email-alert: safeParse → parseBody + contract test

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:238` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Mover schema para _shared/schemas.ts com .strict(), subject 1..200, template enum
  - Usar corpoValidado/parseBody retornando 422 padronizado
  - Contract test com múltiplos casos de payload
- **Evidência no HEAD:**
  - supabase/functions/send-email-alert/index.ts:12-17 — EmailAlertSchema local, sem .strict(), subject max 500 opcional, sem 'template' enum (usa html/tipo livres)
  - supabase/functions/send-email-alert/index.ts:26-33 — EmailAlertSchema.safeParse direto, erro 400 {error:'Validation failed', details} (shape próprio)
  - grep 'EmailAlert' em _shared/schemas.ts: inexistente; diretório só tem index.ts (sem contract test)

### E-076. E-076 WebAuthn: 4 funções fora do GenericPayloadSchema

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:240` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Schemas por etapa com validação de rawId base64url e type 'public-key' em _shared/contracts/webauthn.ts
  - Validação via corpoValidado retornando 422
  - 4 contract tests com credencial de exemplo
- **Evidência no HEAD:**
  - supabase/functions/webauthn-register-options/index.ts:6,24 — validateInput(GenericPayloadSchema)
  - supabase/functions/webauthn-register-verify/index.ts:39-53 — GenericPayloadSchema + checagem manual de credential.id/clientDataJSON/attestationObject com 400; rawId não é verificado
  - supabase/functions/webauthn-auth-options/index.ts:6,31 e webauthn-auth-verify/index.ts:6,31 — GenericPayloadSchema, erros 400

### E-077. E-077 gerar-desafios-diarios: validar entrada e tornar idempotente

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:242` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Schema zod via corpoValidado para user_id/data opcionais
  - Dedup garantido no banco (UNIQUE/upsert), não só check-then-insert
  - Resposta {data:{criados, existentes}}
  - Contract test
- **Evidência no HEAD:**
  - supabase/functions/gerar-desafios-diarios/index.ts:1-4 — sem import de zod/schemas; body nunca é lido (req.json ausente)
  - supabase/functions/gerar-desafios-diarios/index.ts:188 — data fixa no servidor (hoje = new Date()), ignora body.data enviado em src/hooks/useDesafiosDiarios.ts:191-192
  - supabase/functions/gerar-desafios-diarios/index.ts:193-214 — idempotência existe por check-then-insert em data_ativo (não por user_id, sem constraint única; corrida possível) e retorna {success, message, desafios: n}

### E-078. E-078 backend-health: contrato de resposta (não só de entrada)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:244` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - BackendHealthResponseSchema em _shared/contracts/responses.ts
  - assertResponse na saída em dev/test
  - Contract test que falha quando o shape muda
- **Evidência no HEAD:**
  - supabase/functions/backend-health/index.ts:1-14 — sem import de zod/schemas; CORS próprio com '*' (não usa _shared/cors)
  - grep 'BackendHealthResponse\|assertResponse' em supabase/ e src/: zero ocorrências
  - supabase/functions/_shared/contracts/ não existe; diretório backend-health só tem index.ts

### E-079. E-079 integration-* (6): união discriminada por ação

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:246` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - z.discriminatedUnion('action', ...) por integração em _shared/contracts/integrations.ts
  - Erro 422 unsupported_action padronizado
  - 6 contract tests cobrindo ação válida/inexistente/payload errado
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:625-630 — IntegrationActionSchema com action: z.string() livre e data: z.record(z.unknown())
  - supabase/functions/integration-sap/index.ts:5,23; integration-totvs:5,23; integration-amazon:5,24; integration-mercado-livre:5,30; integration-ifood:5,24; integration-rappi:5,24 — todas usam validateInput(IntegrationActionSchema)
  - integration-sap/index.ts:119-120 e integration-mercado-livre/index.ts:115-116 — ação inexistente cai em default: throw new Error('Ação desconhecida') → 400 genérico, não 422 unsupported_action

### E-080. E-080 integration-mercado-livre: tabela integration_logs inexistente

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:248` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Checar explicitamente o {error} retornado pelo insert e logar/reportar
  - Contract test com fake cobrindo a gravação do log
  - Confirmar em produção que a migration ERP01 foi aplicada (não verificável estaticamente)
- **Evidência no HEAD:**
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6-14 — CREATE TABLE IF NOT EXISTS public.integration_logs (integration, action, request, response, status, created_at) — colunas batem com o insert
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:24-33 — ENABLE RLS + policy SELECT authenticated USING (true) + GRANT SELECT authenticated / ALL service_role (criada no PR #161, commit 3b8fbde)
  - supabase/functions/integration-mercado-livre/index.ts:119-130 — insert em integration_logs dentro de try { } catch { } 'best-effort'; o retorno {error} do supabase-js não é checado, então falha de gravação continua silenciosa

### E-081. E-081 · Funções do SimulationPage (health-check, dashboard-stats, nfe-import)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:250` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - SimulationPage não migrada para invokeFn (que nem existe)
  - Nenhum contract_test.ts para as 3 funções
  - nfe-import não devolve 422 para XML inválido (devolve 500)
- **Evidência no HEAD:**
  - src/pages/admin/SimulationPage.tsx:70 — ainda faz fetch direto em `${SUPABASE_URL}/functions/v1/${s.fn}`, exatamente como descrito no problema
  - src/pages/admin/SimulationPage.tsx:52 — body fixo `xml_content: "<nfe>test</nfe>"` para nfe-import
  - grep -rn 'invokeFn' src → 0 ocorrências; não existe src/lib/edge/invoke.ts nem função invokeFn no repo

### E-082. E-082 · Envelope de sucesso padronizado

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:252` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Não existe helper de sucesso ok()/{data,meta}
  - carrier-webhooks e stripe-webhook não migrados
  - Nenhum contract test de envelope de sucesso
- **Evidência no HEAD:**
  - find supabase/functions/_shared -iname '_http_' → vazio; não existe _shared/http.ts
  - grep -n 'export function ok\\|contract_version' supabase/functions/_shared/*.ts → 0 ocorrências
  - supabase/functions/_shared/envelope.ts:1-13 — existe, mas é só o ENVELOPE DE ERRO (E-013/E-014 do próprio PLANO_190, item diferente), sem nenhuma função de sucesso `ok(data, meta)`

### E-083. E-083 · Testes de contrato orientados ao consumidor

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:254` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - scripts/sync-contracts.mjs inexistente
  - src/contracts/** inexistente
  - src/lib/edge/**tests**/consumer-contract.test.ts inexistente
- **Evidência no HEAD:**
  - find src -iname 'contracts*' / find src -path '_lib/edge_' → não existe src/lib/edge/contracts.ts nem src/contracts/
  - find . -iname 'sync-contracts.mjs' → não existe
  - não há src/lib/edge/**tests**/consumer-contract.test.ts no repo

### E-084. E-084 · Guard de CI: schema do front igual ao da Edge

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:256` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - step node scripts/sync-contracts.mjs --check inexistente em qa.yml
  - script-base (E-083) inexistente
- **Evidência no HEAD:**
  - grep -n 'sync-contracts' .github/workflows/qa.yml → 0 ocorrências
  - depende de scripts/sync-contracts.mjs (E-083), que não existe

### E-085. E-085 · Rate limit nas funções chamadas pelo front que custam dinheiro

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:258` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - ai-assistant sem rate limit
  - previsao-demanda sem rate limit
  - scanner-ocr sem rate limit
  - UI não mostra retry_after_seconds (sem rate limit no backend o 429 nem existe)
- **Evidência no HEAD:**
  - grep -rln 'RateLimitPresets' supabase/functions --include=index.ts → 11 arquivos, o mesmo número citado no problema ('só 11 funções têm')
  - supabase/functions/ai-assistant/index.ts, supabase/functions/previsao-demanda/index.ts, supabase/functions/scanner-ocr/index.ts — nenhuma das 3 tem 'RateLimitPresets' nem 'rate-limit' (grep sem match)

### E-086. E-086 · withLogging nas 18

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:260` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - as 18 funções-alvo (chamadas pelo front) não usam withLogging
  - sem contract test verificando x-request-id nas 18
- **Evidência no HEAD:**
  - grep -rln 'withLogging' supabase/functions --include=index.ts → exatamente 2 arquivos (db-alert-monitor/index.ts, metrics/index.ts), igual ao problema ('só 2 de 248')

### E-087. E-087 · Autorização explícita nas 18

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:262` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - requireRole(req, roles) inexistente em _shared/auth.ts
  - as 18 funções específicas do plano (E-087) não foram identificadas/migradas para exigirSessao+papel
  - sem contract test 'sem Authorization → 401' para essas 18
- **Evidência no HEAD:**
  - supabase/functions/_shared/auth.ts:28-48 — existe `exigirSessao(req)` (equivalente a um `requireUser(req)`: usa `auth.getUser` com o header recebido e devolve 401) e `exigirSessaoOuCron` (auth.ts:77-80)
  - grep -rl 'exigirSessao' supabase/functions --include=index.ts → 52 arquivos já usam esse guard
  - supabase/functions/_shared/auth.ts — não existe `requireRole`/checagem de papel nenhuma

### E-088. E-088 · adjust-inventory: reativar a checagem comentada

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:264` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - checagem de papel (admin/supervisor) não reativada em adjust-inventory/index.ts:22-24
  - contract.test.ts existente cobre só Zod, sem os 3 casos de auth (401/403/200)
- **Evidência no HEAD:**
  - supabase/functions/adjust-inventory/index.ts:22-24 — `// Auth check (optional but recommended in real scenarios)` / `// const authHeader = req.headers.get("Authorization");` / `// ... logic to verify user ...` ainda comentado, texto quase idêntico ao citado no achado
  - supabase/functions/adjust-inventory/index.ts:26-29 — cria client com `SUPABASE_SERVICE_ROLE_KEY` logo após, sem nenhuma chamada a `requireRole`/`exigirSessao` antes da escrita
  - find supabase/functions/adjust-inventory -iname contract_test.ts → não existe

### E-089. E-089 · Painel /admin/api consumindo o OpenAPI gerado

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:266` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - não consome src/contracts/openapi.json gerado (depende de E-025/E-026, fora do escopo desta leitura)
  - sem filtro v1/v2
  - sem botão de copiar curl de exemplo
- **Evidência no HEAD:**
  - src/pages/admin/ApiPortalPage.tsx:26 — `url: "/openapi.json"` aponta para public/openapi.json (arquivo estático de 13379 linhas), não para src/contracts/openapi.json gerado
  - grep -n 'v1\\|v2\\|curl\\|versão\\|filtro' src/pages/admin/ApiPortalPage.tsx → 0 ocorrências: sem filtro por versão de contrato e sem botão 'copiar curl de exemplo'
  - find src -iname 'openapi.json' → não existe em src/contracts; só existe em public/openapi.json

### E-090. E-090 · Documentar as 18 no docs/agentes/edge-functions.md

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:268` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - tabela por função (chamador/schema/versão/rate limit/auth) não existe em edge-functions.md
  - script gerador scripts/gen-openapi.mjs inexistente
- **Evidência no HEAD:**
  - grep -n 'função \| chamador\\|gen-openapi' docs/agentes/edge-functions.md → 0 ocorrências; não existe a tabela 'função \| chamador no front \| schema \| versão \| rate limit \| auth'
  - find . -iname 'gen-openapi.mjs' → script inexistente no repo
  - docs/agentes/edge-functions.md:39-46 tem uma tabela de métricas gerais (traço/quantas), diferente da tabela por função pedida
