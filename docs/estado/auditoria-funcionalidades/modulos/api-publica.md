# API pública

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 12            | 26       | 2                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Endpoint data-erase por titular

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:152` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem edge function data-erase, sem tela de portal do titular, sem RPC de anonimização — nada encontrado
- **Evidência no HEAD:**
  - ls supabase/functions \| grep -iE 'erase\|lgpd\|gdpr\|titular\|anonim' = nenhum resultado
  - grep -rlE 'data-erase\|data_erase' supabase/functions/*/index.ts src/ = nenhum resultado

### M2. Endpoint data-export por titular

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:128,152` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem endpoint data-export por titular; export-data continua exportação genérica de tabelas operacionais, não LGPD por titular
- **Evidência no HEAD:**
  - ls supabase/functions \| grep -iE 'export\|lgpd\|gdpr\|titular' = export-data, export-pdf, export-products, report-export-excel, report-export-pdf — nenhum endpoint por titular
  - supabase/functions/export-data/index.ts:13-22 — ALLOWED_TABLES continua só com tabelas operacionais (produtos, lotes, posicoes_estoque, estoque_posicao, fornecedor_scores, alertas_config, metas_kpi, metricas_operacionais, inventario_ciclos), não dados pessoais por titular
  - grep -rlE 'data-export\|dataExport' supabase/functions/*/index.ts = nenhum resultado

### M3. API pública documentada

- **Fonte:** `docs/ROADMAP.md:24` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Portal ainda so admin, sem menu confirmado
  - Sem chave de API propria para clientes externos
  - Descricao ainda cita Lovable Cloud
  - Contratos de varias operacoes hand-written ainda divergem do Zod real (idx 156, 160)
- **Evidência no HEAD:**
  - public/openapi.json:15-18 server agora aponta para o projeto oficial ookjbflsnoefnsixrspc (antes wrhidiguevvnqywlueps); contact.name agora 'ESTOKI' / url 'https://estoki.app' (antes citava Lovable/cart-bloom-connect)
  - public/openapi.json agora tem 248 paths cobrindo as 248 edge functions (antes 13/248), ainda que 235 delas só com schema genérico Ok/Error (ver idx162)
  - public/openapi.json:3-6 description ainda cita 'Lovable Cloud' como camada de execução

### M4. Cliente Supabase criado por request

- **Fonte:** `docs/agentes/edge-functions.md:51` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Mesmas 4 funções continuam com cliente em escopo de módulo, fora do padrão por request documentado
- **Evidência no HEAD:**
  - grep -rlE '^(const\|let) x = createClient' supabase/functions/*/index.ts → ainda exatamente as mesmas 4: backend-health, db-alert-monitor, metrics, simulation-test
  - supabase/functions/backend-health/index.ts:14 — const admin = createClient(...) em escopo de módulo (fora do Deno.serve)
  - supabase/functions/simulation-test/index.ts:12 — const supabase = createClient(...) idem

### M5. Endpoint POST /external-db-bridge

- **Fonte:** `docs/ARCHITECTURE.md:202` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem method guard (405) restringindo a POST
  - Sem withLogging()
  - Validação Zod só com schema genérico; body tratado como any
  - Continua sem nenhum chamador
- **Evidência no HEAD:**
  - supabase/functions/external-db-bridge/index.ts:131-141 — Deno.serve ainda só trata OPTIONS (linha 132); nenhum guard restringindo a POST, grep '405' no arquivo = vazio
  - supabase/functions/external-db-bridge/index.ts:1-6 — imports não incluem _shared/logger.ts; sem withLogging
  - supabase/functions/external-db-bridge/index.ts:138-144 — continua criando client com service_role dentro do serve e usando GenericPayloadSchema genérico + 'body as any'

### M6. Imports por URL (deno std 0.168.0, supabase-js@2) sem import_map/deno.json

- **Fonte:** `docs/agentes/edge-functions.md:45-46` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Padrão continua não-universal: ~24 funções sem std@0.168.0 e ~33 sem supabase-js@2; nenhum import_map/deno.json criado
- **Evidência no HEAD:**
  - find supabase -maxdepth 2 -iname import_map.json -o -iname deno.json = nenhum resultado
  - grep -l 'std@0.168.0' supabase/functions/*/index.ts \| wc -l = 225 de 249 pastas de função
  - grep -l 'supabase-js@2' supabase/functions/*/index.ts \| wc -l = 216 de 249

### M7. Method guard manual → 405

- **Fonte:** `docs/agentes/edge-functions.md:48` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda só 6/249 funções devolvem 405; helper methodGuard continua não usado por nenhuma função
  - Padrão documentado em docs/agentes/edge-functions.md:48 continua não refletindo a base
- **Evidência no HEAD:**
  - grep -lE 'status: ?405' supabase/functions/*/index.ts = exatamente as mesmas 6: auth-login, auth-register, broadcast-event, create-customer, metrics, nfe-import
  - grep -rl 'methodGuard' supabase/functions/*/index.ts = nenhum resultado — helper em supabase/functions/_shared/validation.ts:6 continua sem nenhum uso (código morto)

### M8. OpenAPI cobre Auth (auth-login, auth-register)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Spec ainda exige min 8 enquanto a edge aceita min 6 — mismatch de contrato não corrigido
- **Evidência no HEAD:**
  - public/openapi.json paths /auth-login e /auth-register continuam presentes, agora com respostas 400/401/429 documentadas
  - components.schemas.AuthLoginInput ainda exige password minLength 8
  - supabase/functions/_shared/schemas.ts:7-10 LoginSchema ainda aceita password com min(6) — divergência entre spec e código persiste

### M9. OpenAPI cobre Estoque (adjust-inventory, stock-movement, inventory-reserve)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Contrato de stock-movement no spec ainda não reflete o envelope {action,data} real da edge
  - inventory-reserve ainda documenta só 200, sem erros
- **Evidência no HEAD:**
  - public/openapi.json path /stock-movement ainda usa StockMovementInput com lote_id/quantidade/tipo_evento no corpo direto (sem envelope)
  - supabase/functions/stock-movement/index.ts agora importa StockMovementActionSchema (_shared/schemas.ts:808-823), que exige {action: 'create_movement'\|'get_balance'\|'get_movements', data:{...}} — o código evoluiu para o envelope mas a doc continua descrevendo o formato antigo: mismatch de contrato persiste
  - public/openapi.json path /inventory-reserve continua só com response 200, sem 400/401 (lacuna antiga 2 não corrigida)

### M10. OpenAPI cobre IA (ai-assistant)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Contrato ainda diverge do Zod real (prompt vs message)
  - Respostas de erro reais (400/500) ainda nao documentadas
- **Evidência no HEAD:**
  - public/openapi.json:15-18 server agora aponta para ookjbflsnoefnsixrspc (fixado, antes era wrhidiguevvnqywlueps)
  - public/openapi.json:13363-13372 AiAssistantInput ainda exige `prompt`; a edge valida com AiAssistantSchema que exige `message` (supabase/functions/_shared/schemas.ts:359-360); seguir o spec continua gerando 400 (supabase/functions/ai-assistant/index.ts:16-19)
  - public/openapi.json:206-225 a operação /ai-assistant só documenta response 200; a edge emite 400 (index.ts:19) e 500 (index.ts:78), que continuam fora do spec

### M11. OpenAPI cobre Observabilidade (backend-health)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 403 (admin-only) e 500 continuam não documentados
  - Sem schema da resposta 200
- **Evidência no HEAD:**
  - public/openapi.json:1756-1765 operação /backend-health continua só com response 200 ('Métricas em JSON'), sem schema de resposta
  - supabase/functions/backend-health/index.ts:57 devolve 403 'Admin required' quando quem chama não é admin, e index.ts:189 devolve 500 no catch — nenhum dos dois está documentado no spec
  - public/openapi.json:15-18 server agora correto (ookjbflsnoefnsixrspc), mas isso não estava entre as lacunas específicas deste item

### M12. OpenAPI cobre Pagamentos (pix-generate, boleto-generate)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Schemas de input continuam totalmente divergentes do Zod real em ambas as edges
  - 400 real não documentado
- **Evidência no HEAD:**
  - public/openapi.json:13330-13346 PixGenerateInput ainda usa valor/descricao/expiracao_segundos; Zod real (PixGenerateSchema) exige amount/description/expiration_minutes (supabase/functions/_shared/schemas.ts:193-198)
  - public/openapi.json:13347-13362 BoletoGenerateInput ainda usa valor/vencimento/pagador; Zod real (BoletoGenerateSchema) exige amount/due_date/payer{name,document}+description obrigatório (_shared/schemas.ts:51-61)
  - public/openapi.json:1929-1949 e :8339-8355 ambas operações só documentam response 200; as edges emitem 400 de fato (supabase/functions/pix-generate/index.ts:62,115; boleto-generate/index.ts:54,99), não documentado

### M13. OpenAPI cobre Picking (picking-confirm)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Contrato do spec continua divergindo totalmente do Zod real
  - 400/500 reais não documentados
- **Evidência no HEAD:**
  - public/openapi.json:13292-13308 PickingConfirmInput ainda usa onda_id/item_id/quantidade
  - supabase/functions/picking-confirm/index.ts:11,20 valida PickingConfirmSchema e desestrutura {pick_list_id, items, picker_id} — contrato continua incompatível, seguir o spec gera 400 (index.ts:14-17)
  - public/openapi.json:8171-8176 operação /picking-confirm continua só com response 200; a edge emite 400 (index.ts:17) e 500 (index.ts:102), não documentados

### M14. OpenAPI cobre Recebimento (nfe-import)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Schema de input ainda diverge do Zod real (xml vs xml_content/access_key)
  - 405 e 500 reais ainda nao documentados
- **Evidência no HEAD:**
  - public/openapi.json:6997-7020 /nfe-import agora documenta 400 via $ref BadRequest (antes só 200/400 genérico igual, sem mudança real aqui) — mas 405 (supabase/functions/nfe-import/index.ts:17) e 500 (index.ts:127) continuam fora do spec
  - public/openapi.json:13283-13291 NfeImportInput ainda exige só `xml`; a edge valida NfeImportSchema que exige xml_content OU access_key (supabase/functions/_shared/schemas.ts:64-76) — seguir o spec continua gerando 400
  - public/openapi.json:15-18 server agora correto (ookjbflsnoefnsixrspc)

### M15. OpenAPI cobre Shipping (calculate-shipping, carrier-track)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - calculate-shipping: schema ainda diverge do Zod real
  - carrier-track: método (GET vs POST) e nomes de campo continuam divergindo
  - 400 real não documentado em nenhuma das duas
- **Evidência no HEAD:**
  - public/openapi.json:2382-2401 /calculate-shipping ainda usa ShippingQuoteInput {cep_origem,cep_destino,peso} (public/openapi.json:13308-13323); Zod real (ShippingQuoteSchema) exige carrier/originZip/destZip/weight (supabase/functions/_shared/schemas.ts:120-124)
  - public/openapi.json:2835-2864 /carrier-track continua documentado como GET com query codigo/transportadora; a edge faz req.json() e exige tracking_number no corpo via CarrierTrackSchema (supabase/functions/carrier-track/index.ts:9,15,23; _shared/schemas.ts:168-171) — método e nomes continuam divergindo
  - Ambas operações continuam só com response 200 documentada; calculate-shipping emite 400 (index.ts:9) e carrier-track emite 400 (index.ts:21), não documentados

### M16. OpenAPI schemas de input tipados + responses 400/401/429 padronizados

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - A cobertura de 400/401/429 por operação continua idêntica à do áudito antigo nas 13 operações originais
  - As 235 operações novas não têm schema de input real, só placeholder genérico
- **Evidência no HEAD:**
  - public/openapi.json agora tem 248 paths (antes 13), mas as 235 novas operações usam só schemas genéricos Ok/Error (public/openapi.json:13135-13160), sem requestBody tipado nem relação com os Zod reais — não é o que o item afirma ('schemas de input tipados')
  - public/openapi.json:1307-1343 /auth-login continua sendo a única operação com 400+401+429; public/openapi.json:1452-1485 /auth-register continua só 400+429 (sem 401)
  - public/openapi.json:118-150 /adjust-inventory continua só 400+401; public/openapi.json:11815-11844 /stock-movement continua só 400 — exatamente como no áudito antigo

### M17. Pares redundantes PT/EN de edge functions

- **Fonte:** `docs/agentes/edge-functions.md:12-13` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - demand-forecast, rate-limit e rate-limiter continuam sem chamador
  - rate-limit/rate-limiter continuam stubs que só ecoam o payload
- **Evidência no HEAD:**
  - git log --diff-filter=D -- supabase/functions/check-expiration/index.ts → commit 1637f78 'chore: remove check-expiration, fonte morta que consultava lots (#362)' — 1 dos 5 duplicados sem chamador foi removido
  - supabase/migrations/20261121110000_EST01_reorder-check-cron.sql:14-15 — reorder-check passou a ter cron.schedule('reorder-check-daily','30 6 * * *'), resolvendo a falta de chamador
  - supabase/functions/rate-limit/index.ts:1-27 e rate-limiter/index.ts (diff só na string do nome, linha 20) — ambos continuam stubs que só ecoam o payload, sem lógica de rate limit e sem nenhum chamador (grep 'functions/v1/rate-limit' em src/ e supabase/ = vazio)

### M18. Portal /admin/api (ApiPortalPage.tsx)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem entrada no menu da UI
  - Sem estado de loading/erro
  - Textos ainda hardcoded (fora do i18n)
  - Link 'Abrir no editor' ainda relativo
  - try-it-out ainda aponta para o server do spec (agora correto, mas isso não estava entre as lacunas pendentes aqui)
  - `any` com eslint-disable ainda presente
- **Evidência no HEAD:**
  - src/pages/admin/ApiPortalPage.tsx é byte-idêntico ao estado antigo auditado: linha 22-23 eslint-disable @typescript-eslint/no-explicit-any, linha 24 boot() retorna silenciosamente sem SwaggerUIBundle (sem estado de erro/loading), linhas 56-86 textos hardcoded fora do i18n (não usam t()), linha 76 download, linha 82 link relativo editor.swagger.io/?url=/openapi.json, linha 30 tryItOutEnabled: true
  - src/routes/adminRoutes.tsx:20,51,56 continua a única referência à rota, protegida por admin mas sem entrada em src/config/menu.ts nem em nenhum outro componente de navegação (grep 'admin/api' e 'ApiPortalPage' em src/ só retorna adminRoutes.tsx e o próprio arquivo da página)

### M19. Portal API: botões download do spec e abrir no editor.swagger.io

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Link 'Abrir no editor' ainda não usa URL absoluta
- **Evidência no HEAD:**
  - src/pages/admin/ApiPortalPage.tsx:82 continua `<a href="https://editor.swagger.io/?url=/openapi.json">`, URL relativa que o editor.swagger.io resolve no próprio domínio, não no domínio do Estoki — nenhuma mudança para window.location.origin

### M20. Portal de API interativo /admin/api

- **Fonte:** `README.md:109 \| README_PT.md:109` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem entrada no menu/sidebar: só acessível via URL direta
  - Sem onerror/estado de erro para falha de carregamento do script Swagger via CDN
- **Evidência no HEAD:**
  - src/routes/adminRoutes.tsx:20,51,56 — rota admin/api continua carregando ApiPortalPage via lazy, igual ao achado antigo
  - grep -rln 'ApiPortal\\|/admin/api' src/components/layout src/config = nenhum resultado — ainda sem entrada no menu/sidebar
  - src/pages/admin/ApiPortalPage.tsx:7-8,49 — Swagger ainda carregado via CDN jsdelivr com script.onload (linha 49); grep 'onerror' no arquivo = nenhum resultado, sem estado de erro se o CDN falhar

### M21. Preflight OPTIONS com getCorsHeaders(req)

- **Fonte:** `docs/agentes/edge-functions.md:47` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - As 8 funções bulk-*/batch-processor/backend-health/metrics/simulation-test continuam sem getCorsHeaders
- **Evidência no HEAD:**
  - supabase/functions/_shared/cors.ts usado em 239/247 index.ts (grep -l getCorsHeaders supabase/functions/*/index.ts)
  - Faltam getCorsHeaders em 8 funções: backend-health, batch-processor, bulk-delete, bulk-insert, bulk-update, bulk-upsert, metrics, simulation-test (migrate-helper, a 9ª da lista antiga, foi removida — ver docs/agentes/edge-functions.md linha com 'fix(seguranca): remove edge function migrate-helper', commit e8f9298)
  - 242/247 index.ts têm checagem de OPTIONS

### M22. Regra: CORS + Zod 400 + try/catch + log estruturado

- **Fonte:** `docs/agentes/edge-functions.md:89` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Log estruturado (withLogging) continua travado em 2/247 — nenhum progresso na adoção
  - 38 funções ainda sem Zod em nenhuma forma (nem validateInput nem corpoValidado)
- **Evidência no HEAD:**
  - withLogging ainda só em 2/247: supabase/functions/db-alert-monitor/index.ts:12,94 e supabase/functions/metrics/index.ts:10,209 — exatamente as mesmas 2 funções da auditoria antiga
  - catch ausente nas mesmas 6 funções de antes: batch-processor, bulk-delete, bulk-insert, bulk-update, bulk-upsert, health (grep -L catch supabase/functions/*/index.ts)
  - validateInput clássico cai para 175/247 (grep -l validateInput), mas surgiu um padrão novo supabase/functions/_shared/envelope.ts (corpoValidado/semValidacao, usado em 28 funções, ex. supabase/functions/abc-analysis/index.ts:30-34) que cobre parte da lacuna; combinando validateInput+corpoValidado+safeParse ainda faltam 38/247 funções sem nenhuma validação

### M23. Resposta do external-db-bridge ({ success, severity, persisted } / { success, data, severity })

- **Fonte:** `docs/ARCHITECTURE.md:149 e :213-221` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Formato de query_telemetry continua sem 'severity'
  - Sem chamador em src/
- **Evidência no HEAD:**
  - supabase/functions/external-db-bridge/index.ts:158 emit_telemetry continua { success:true, ...result } = { success, severity, persisted } (bate com ARCHITECTURE.md)
  - supabase/functions/external-db-bridge/index.ts:182 query_telemetry continua { success: true, data, count } — ainda sem 'severity', divergindo de docs/ARCHITECTURE.md:149/213-221 (texto do doc idêntico ao antigo, confirmado em docs/ARCHITECTURE.md:213-221 nesta sessão)
  - grep -rl 'external-db-bridge' src/ não retorna nada — continua sem chamador

### M24. Spec OpenAPI 3.1 em public/openapi.json

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem validacao/lint do schema OpenAPI em si
  - Descricao ainda cita Lovable Cloud
- **Evidência no HEAD:**
  - public/openapi.json agora tem 248 paths (python3 -c "json.load(...)['paths']" len=248) e 13379 linhas, cobrindo essencialmente todas as 250 edge functions do repo
  - public/openapi.json:17 servers aponta para https://ookjbflsnoefnsixrspc.supabase.co/functions/v1 — agora é o projeto oficial (supabase/config.toml:1), gap antigo resolvido
  - public/openapi.json:7-9 contact agora aponta para https://estoki.app, não mais cart-bloom-connect.lovable.app

### M25. Só 18 funções com chamador e 52 quebradas (medição 16/08/2026)

- **Fonte:** `docs/agentes/edge-functions.md:15-17` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - ESTADO_ATUAL.md ainda expõe os números obsoletos 18/52 no corpo original (linhas 63, 87-88), só a seção de atualização aponta para o dado novo
  - 206/247 funções continuam sem qualquer chamador no repo
- **Evidência no HEAD:**
  - Inventário regerado no HEAD (base_fatos_head.md linha 164): de 247 funções, 206 sem chamador no repo → 41 COM chamador (vs. 18 da auditoria de 16/08)
  - commit 37217c6 (PR #368, HEAD atual) mensagem: 'baseline: 51->43 referencias quebradas, 40->35 tabelas'
  - .edges-tabelas-baseline.json:2-3 no HEAD: total_referencias=43, total_tabelas=35 (era 52/40)

### M26. Zod 212/212 Edge Functions

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:51,114` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Número '212/212' nunca foi corrigido nem removido do doc SOC2
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:51 e :114 continuam afirmando 'Zod 212/212 Edge Functions' — texto idêntico ao da auditoria antiga
  - Hoje há 247 funções com index.ts (não 212); cobertura real combinada (validateInput+corpoValidado+safeParse) é 209/247, e só 175/247 usam validateInput clássico
  - último commit do arquivo é 52b02f6 (bump de dependência) — doc não foi atualizado

### M27. try/catch devolvendo {error: error.message}

- **Fonte:** `docs/agentes/edge-functions.md:52` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Status HTTP do catch continua não padronizado (400 em vez de 500 em rate-limit)
  - 6 funções ainda sem catch
- **Evidência no HEAD:**
  - supabase/functions/rate-limit/index.ts:27 continua '{ error: (error as Error).message }' com status 400 (deveria ser 500) — código idêntico ao citado na auditoria antiga
  - Mesmas 6 funções sem catch: batch-processor, bulk-delete, bulk-insert, bulk-update, bulk-upsert, health
  - último commit do arquivo é 52b02f6 (bump de dependência) — nenhum fix aplicado

### M28. validateInput(XSchema, body) → 400 com {error, details}

- **Fonte:** `docs/agentes/edge-functions.md:50` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Convivem 3 padrões de validação (validateInput, corpoValidado, safeParse/semValidacao) sem migração completa
  - 38 funções sem qualquer validação Zod detectável
- **Evidência no HEAD:**
  - GenericPayloadSchema cai de 96/248 para 78/247 (grep -l GenericPayloadSchema supabase/functions/*/index.ts)
  - Novo padrão supabase/functions/_shared/envelope.ts com semValidacao()->422 (ex. supabase/functions/upload-image/index.ts:38-44) substitui parte do uso de GenericPayloadSchema por validação específica por função
  - Ainda assim, 38/247 funções não usam validateInput, corpoValidado nem safeParse
