# Integrações externas (ERP, marketplaces)

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 2             | 24       | 9                 | 1                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge Function ecommerce-integration (Integração E-commerce)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:836` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nome documentado (ecommerce-integration) continua não existindo; integration-ecommerce continua stub sem lógica
  - Sem Zod, sem withLogging, sem tabela/RPC associada
  - Sem chamador em src, migrations, outras edges, e2e ou CI
- **Evidência no HEAD:**
  - ls supabase/functions: pasta 'ecommerce-integration' continua não existindo; equivalente é integration-ecommerce
  - supabase/functions/integration-ecommerce/index.ts (21 linhas): ainda só cria cliente service_role (não usado) e retorna {ok:true, fn:"integration-ecommerce"}, sem Zod, sem withLogging, import handleCors não usado
  - git show 3b8fbde -- supabase/functions/integration-ecommerce/index.ts: só 2 linhas tocadas (remoção de linha órfã 'await supabase', 'no-op semântico' segundo a própria mensagem do commit) — nenhuma lógica adicionada

### M2. Edge Function erp-integration (Integração ERP)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:835` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nome documentado (erp-integration) continua não existindo; integration-erp continua stub sem lógica
  - Sem Zod, sem withLogging; handleCors importado e não usado
  - Sem chamador nem agendamento
- **Evidência no HEAD:**
  - ls supabase/functions: 'erp-integration' continua não existindo; equivalente é integration-erp
  - supabase/functions/integration-erp/index.ts (21 linhas): stub idêntico, cria cliente service_role não usado e retorna {ok:true, fn:"integration-erp"}
  - git show 3b8fbde -- supabase/functions/integration-erp/index.ts: 2 linhas (remoção de 'await supabase' órfão) — sem lógica de ERP adicionada

### M3. Edge Function external-sync (Sync Externo)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:841` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nome documentado (external-sync) continua não existindo
  - Nenhuma chamada externa real, nenhuma leitura/escrita de tabela
  - Sem withLogging; sem chamador nem cron
- **Evidência no HEAD:**
  - ls supabase/functions: 'external-sync' continua não existindo; equivalente é sync-external-api
  - supabase/functions/sync-external-api/index.ts (28 linhas): valida GenericPayloadSchema e só ecoa o payload com timestamp, cliente service_role criado e não usado, catch devolve 400
  - git log 1412962..HEAD -- supabase/functions/sync-external-api/index.ts: vazio, arquivo não tocado

### M4. Edge Function integration-accounting (Integração Contabilidade)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:838` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Stub sem nenhuma integração contábil
  - Sem Zod, sem withLogging, sem tabela associada
  - Sem chamador
- **Evidência no HEAD:**
  - supabase/functions/integration-accounting/index.ts (21 linhas): stub idêntico, retorna {ok:true, fn:"integration-accounting"} sem lógica contábil
  - git show 3b8fbde -- supabase/functions/integration-accounting/index.ts: só 2 linhas (remoção da linha órfã), sem lógica nova
  - src/pages/admin/IntegrationsPage.tsx não chama integration-accounting

### M5. Edge Function marketplace-integration (Integração Marketplace)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:837` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nome documentado não existe; integration-marketplace genérico continua stub sem lógica
  - Sem Zod, sem withLogging
  - Sem chamador
  - Funções por canal (integration-amazon etc.) melhoraram nesse período (commit 3b8fbde) mas seguem fora do escopo deste item específico
- **Evidência no HEAD:**
  - ls supabase/functions: 'marketplace-integration' continua não existindo; equivalente genérico é integration-marketplace
  - supabase/functions/integration-marketplace/index.ts (21 linhas): stub idêntico, retorna {ok:true, fn:"integration-marketplace"} sem lógica
  - git show 3b8fbde -- supabase/functions/integration-marketplace/index.ts: só 2 linhas (remoção de linha órfã)

### M6. Edge Function sync-inventory (Sync de Estoque)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:844` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Stub de eco: nenhuma leitura/escrita real de tabela nem chamada externa
  - Sem withLogging; catch devolve 400 em erro interno
  - Sem chamador nem cron
- **Evidência no HEAD:**
  - supabase/functions/sync-inventory/index.ts (27 linhas): valida GenericPayloadSchema e só ecoa {success:true, function:'sync-inventory', ...payload}, cliente service_role não usado
  - git log 1412962..HEAD -- supabase/functions/sync-inventory/index.ts: vazio, arquivo não tocado
  - grep 'sync-inventory' em src/, migrations, outras edges, .github → nenhum chamador

### M7. Edge Function sync-orders (Sync de Pedidos)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:842` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Função inexistente; buscado sync-orders, orders-sync, sync-pedidos sem resultado
- **Evidência no HEAD:**
  - ls supabase/functions \| grep -iE 'sync-orders\|orders-sync\|sync-pedidos' → nenhum resultado, função continua inexistente

### M8. Edge Function sync-products (Sync de Produtos)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:843` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Função inexistente; buscado sync-products, products-sync, sync-produtos sem resultado
- **Evidência no HEAD:**
  - ls supabase/functions \| grep -iE 'sync-products\|products-sync\|sync-produtos' → nenhum resultado, função continua inexistente

### M9. edi-process usa edi_documents inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:152` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela edi_documents ainda não existe em nenhuma migration
  - Sem withLogging e sem chamador em src/
- **Evidência no HEAD:**
  - supabase/functions/edi-process/index.ts:64 .from("edi_documents") — sem mudança
  - grep -rln 'edi_documents' supabase/migrations/*.sql não retorna nenhum arquivo — tabela continua inexistente
  - grep withLogging em edi-process/index.ts = 0; grep 'edi-process' em src/ vazio

### M10. Cliente _shared/agv.ts — subset VDA 5050 v2.0.0 (nodes/edges/actions)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:25` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Protocolo 'mqtt' declarado no tipo mas sem implementação
  - agv-dispatch (única consumidora do cliente) continua sem chamador fora de testes unitários
- **Evidência no HEAD:**
  - supabase/functions/_shared/agv.ts:1-124 inalterado desde a auditoria antiga (tipos Vda5050Node/Action/Order, buildVda5050Order, dispatchOrder com modo simulação)
  - supabase/functions/_shared/agv_test.ts: 5 Deno.test (confirmado por grep -c), arquivo com 52 linhas, inalterado
  - .github/workflows/qa.yml:102-112 comentário explícito 'supabase/functions/_shared/*_test.ts existiam sem nenhum workflow que os executasse ... agv ...' e step 'Testes das Edge Functions (deno)' roda `deno test --allow-all --node-modules-dir=none supabase/functions/_shared/`

### M11. Edge Function agv-dispatch com validação Zod / Integração AGV sem chamador na UI

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:25` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador (UI, hook, service, cron ou outra edge) — nenhuma rota/tela/menu para AGVs ou missões
  - Sem withLogging()
  - Sem endpoint configurado, o despacho continua simulado (simulated:true)
- **Evidência no HEAD:**
  - supabase/functions/agv-dispatch/index.ts:8-27 ActionSchema/BodySchema em Zod, inalterado (149 linhas, sem commit desde 1412962)
  - supabase/functions/agv-dispatch/index.ts:33-35 validateInput(BodySchema) com 400 se inválido
  - supabase/functions/agv-dispatch/index.ts:38-47 exige JWT do usuário (401 sem usuário)

### M12. Edge Function webhook-handler (Webhook Genérico)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:839` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem withLogging()
  - Só grava o evento em alertas_historico; não roteia nem processa por tipo
  - WEBHOOK_SECRET continua opcional — aceita qualquer chamada sem ele
  - Testes próprios (contract.test.ts, index.test.ts) continuam fora de qualquer runner (vitest exclui supabase/**, deno do CI só cobre _shared/) e continuam redefinindo o schema em vez de testar o código real
  - Import z não usado e `tipo: 'webhook' as any` persistem
- **Evidência no HEAD:**
  - supabase/functions/webhook-handler/index.ts:14-18 CORS, só POST (405) e rate limit — inalterado (sem commit desde 1412962)
  - supabase/functions/webhook-handler/index.ts:28-33 segredo WEBHOOK_SECRET só exigido 'if (webhookSecret && providedSecret !== webhookSecret)' — ainda aceita qualquer chamada sem a env
  - supabase/functions/webhook-handler/index.ts:49-55 grava em alertas_historico com `tipo: "webhook" as any`, só isso — sem roteamento por tipo de evento

### M13. Edge Function webhook-inbound (Webhook de Entrada)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:840` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nome documentado 'webhook-inbound' continua não existindo
  - webhook-receiver: sem autenticação de origem, sem withLogging, cliente service_role não usado, continua stub de eco
  - webhook-handler: segredo continua opcional, sem withLogging (ver idx 219)
  - Nenhum processamento de negócio do evento, apenas eco/gravação genérica
  - Nenhum chamador/configuração externa versionada
- **Evidência no HEAD:**
  - ls supabase/functions: 'webhook-inbound' continua não existindo; equivalentes continuam webhook-receiver (stub) e webhook-handler (funcional, ver idx 219)
  - supabase/functions/webhook-receiver/index.ts:1-27 inalterado: valida GenericPayloadSchema e só ecoa o payload, cliente service_role criado e não usado, sem autenticação de origem, sem withLogging
  - git log 1412962..HEAD -- supabase/functions/webhook-receiver/index.ts: vazio, arquivo não tocado

### M14. Integração AGV (P1)

- **Fonte:** `.qa-report/simulacao-preventiva.md:23` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador no front/menu (código morto do ponto de vista de UI)
  - Sem withLogging() em agv-dispatch/index.ts
  - Sem endpoint real configurado → sempre simulated:true quando despacha
  - Integração com AGV físico real continua NÃO VERIFICADO estaticamente
- **Evidência no HEAD:**
  - supabase/functions/agv-dispatch/index.ts e supabase/functions/_shared/agv.ts sem diff entre o commit 1412962 e o HEAD atual (git diff 1412962 HEAD -- esses arquivos = vazio)
  - supabase/functions/_shared/agv.ts:85-91 dispatchOrder(): if (!opts.endpoint) return { success: true, simulated: true, ... } — continua simulação quando não há endpoint configurado
  - supabase/functions/agv-dispatch/index.ts: nenhuma linha com 'withLogging' (grep vazio)

### M15. Integração ERP SAP

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:22` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Usa __raw (dado não validado pelo Zod) em vez do resultado de validateInput — index.ts:25
  - Erro ao gravar integration_logs é silenciado (catch vazio) — index.ts:133
  - Sem withLogging e sem teste próprio da function
- **Evidência no HEAD:**
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6-13 cria CREATE TABLE integration_logs (antes inexistente) com GRANT+RLS+policy (:22-31)
  - supabase/functions/integration-sap/index.ts:13-14 agora chama exigirSessao(req) (guarda de autenticação, antes ausente)
  - src/pages/admin/IntegrationsPage.tsx:1-231 deixou de ser placeholder: tela real com formulário e chamada supabase.functions.invoke('integration-sap', ...) em handleTest (linhas 94-134)

### M16. Integração ERP TOTVS

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:22` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - sync_inventory não trata erro do select em products (variável 'error' ignorada)
  - Usa __raw em vez do dado validado pelo Zod
  - Sem withLogging; sem teste dedicado da function
- **Evidência no HEAD:**
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:17-20 adiciona coluna products.totvs_product_id (antes inexistente)
  - src/integrations/supabase/types.ts:3430-3478 já reflete stock_quantity e totvs_product_id em products
  - supabase/functions/integration-totvs/index.ts:107-132 sync_inventory agora lê totvs_product_id/stock_quantity que existem de fato e consegue sincronizar

### M17. Integração SAP (P1)

- **Fonte:** `.qa-report/simulacao-preventiva.md:23` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - session_id continua manual no body, sem sapLogin/isSimulationMode integrados
  - integration-erp continua stub
  - sem withLogging(); funcionamento contra SAP real continua NÃO VERIFICÁVEL estaticamente
- **Evidência no HEAD:**
  - src/pages/admin/IntegrationsPage.tsx:25-33 (kind 'sap', fn 'integration-sap') e :105-106,117 — agora há chamador real na UI (rota /admin/integracoes)
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql — integration_logs (integration-sap/index.ts:125) agora existe
  - supabase/functions/integration-sap/index.ts:27-28 ainda exige config.base_url e config.session_id manualmente no body — sem mudança

### M18. Integração TOTVS (P1)

- **Fonte:** `.qa-report/simulacao-preventiva.md:23` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - totvsHeaders de _shared/erp.ts continua não usado
  - sem withLogging(); credenciais reais e funcionamento contra TOTVS real continuam NÃO VERIFICÁVEIS estaticamente
- **Evidência no HEAD:**
  - src/pages/admin/IntegrationsPage.tsx:34-42 (kind 'totvs', fn 'integration-totvs') e :106,117 — agora há chamador real na UI (rota /admin/integracoes)
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql — integration_logs (integration-totvs/index.ts:141) agora existe
  - supabase/functions/integration-totvs/index.ts:6 ainda importa só { erpFetch, ErpCircuitOpenError }; totvsHeaders (erp.ts:148) continua sem uso

### M19. Integração com AGVs e automação

- **Fonte:** `docs/ROADMAP.md:31` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador de agv-dispatch em src/, outras edges, migrations ou cron (código morto)
  - Sem tela/rota/menu para AGV ou missões
  - Sem withLogging em agv-dispatch/index.ts
  - Protocolo mqtt/custom não implementado: dispatchOrder sempre faz POST HTTP, ignorando opts.protocol
  - Catch genérico devolve 400 em vez de 500 para erro interno (agv-dispatch/index.ts:146)
- **Evidência no HEAD:**
  - grep -rln 'agv-dispatch' src/ supabase/functions supabase/migrations (excluindo a própria pasta): nenhum resultado — ainda sem chamador
  - grep -rni 'agv' src/routes src/components/layout/sidebar: nenhum resultado — ainda sem rota/menu para AGV
  - grep 'withLogging' supabase/functions/agv-dispatch/index.ts: nenhum resultado

### M20. Integração com ERP SAP

- **Fonte:** `docs/ROADMAP.md:25` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Bug update_stock (falta '!' antes de data?.warehouse em index.ts:68) continua
  - Schema Zod (IntegrationActionSchema) não valida 'config'; função lê de __raw sem validação
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/integration-sap/index.ts:123-133 — insert em integration_logs agora dentro de try/catch (bug do .catch() encadeado direto no builder foi corrigido)
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6-14 — CREATE TABLE IF NOT EXISTS public.integration_logs agora existe (antes inexistente)
  - src/pages/admin/IntegrationsPage.tsx:27-34,94-139 + src/routes/adminRoutes.tsx:11,135-140 — rota /admin/integracoes agora carrega IntegrationsPage.tsx, que tem UI e chama supabase.functions.invoke('integration-sap', ...): há chamador real

### M21. Integração com ERP TOTVS

- **Fonte:** `docs/ROADMAP.md:25` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Schema (IntegrationActionSchema) não declara 'config', lido sem validação de __raw
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:17-20 — ALTER TABLE products ADD COLUMN totvs_product_id text (coluna agora existe)
  - supabase/functions/integration-totvs/index.ts:109-132 — sync_inventory lê products.totvs_product_id, coluna agora existe
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6-14 — integration_logs agora existe; integration-totvs/index.ts:139-149 grava nela dentro de try/catch

### M22. Integração com marketplace Amazon

- **Fonte:** `docs/ROADMAP.md:17` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem refresh de token LWA/OAuth (access_token vem direto de credentials no body)
  - Endpoint/marketplace padrão ainda EUA (AMAZON_SP_API_BASE e marketplace_id default)
  - fetch nativo sem timeout/retry/circuit breaker
  - integration-marketplace continua stub sem lógica real
- **Evidência no HEAD:**
  - src/pages/admin/IntegrationsPage.tsx:45-54,94-139 — agora há chamador real (antes IntegrationsPage era placeholder); rota /admin/integracoes carrega este arquivo (adminRoutes.tsx:11,135-140)
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6-14 — integration_logs agora existe; integration-amazon/index.ts:100-110 grava nela
  - supabase/functions/integration-amazon/index.ts:26 — marketplace_id ainda default 'ATVPDKIKX0DER' (EUA), :8 base ainda sellingpartnerapi-na.amazon.com — não mudou

### M23. Integração com marketplace Mercado Livre

- **Fonte:** `docs/ROADMAP.md:17` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem OAuth/refresh real de token (refresh_token é campo declarado mas não usado em nenhum fluxo)
  - Feature flag 'integration.mercado_livre' continua false em src/lib/featureFlags.ts:152
  - Sem withLogging
- **Evidência no HEAD:**
  - src/pages/admin/IntegrationsPage.tsx:55-64,94-139 — chamador real via supabase.functions.invoke('integration-mercado-livre', ...)
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:17-20 — ALTER TABLE products ADD COLUMN ml_item_id text (coluna agora existe); integration-mercado-livre/index.ts:90-113 sync_products a usa
  - integration-mercado-livre/index.ts:120-130 grava em integration_logs (agora existente)

### M24. Itens P1 #7, #11, #12, #14, #15, #17 pendentes

- **Fonte:** `.qa-report/simulacao-preventiva.md:23` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Correios (integration-correios, carrier-quote-correios) continua sem chamador no front
  - App Store continua sem edge function/código correspondente
  - AGV (agv-dispatch) continua sem chamador
  - integration-erp continua stub
  - nenhuma das integrações (SAP/TOTVS/Correios/AGV/App Store) tem withLogging() nos arquivos revisados
- **Evidência no HEAD:**
  - src/pages/admin/IntegrationsPage.tsx:27-38 agora define 'sap' e 'totvs' com fn:'integration-sap'/'integration-totvs' e dispara supabase.functions.invoke(def.fn, { body }) em :117
  - src/routes/adminRoutes.tsx:11 lazy(() => import('@/pages/admin/IntegrationsPage')); :140 <IntegrationsPage /> — rota real carregando a tela
  - git diff 1412962 HEAD mostra alteração em supabase/functions/integration-sap/index.ts e integration-totvs/index.ts (hunk em torno da linha 4-14, criação do client)

### M25. Modo de simulação automático do AGV sem endpoint

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:25` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - agv-dispatch continua sem chamador em uso real (só aparece em tipos gerados)
  - Missão simulada fica 'running' e AGV 'busy' indefinidamente (sem endpoint de conclusão/heartbeat)
  - CORREÇÃO: diferente do alegado, o deno test (que cobre agv_test.ts) É parte do gate final do CI (qa.yml:201) e barra o merge se falhar — a lacuna 'não é gate' não se sustenta
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:102-110 — step 'Testes das Edge Functions (deno)' agora roda `deno test --allow-all supabase/functions/_shared/`, incluindo agv_test.ts (antes não rodava em workflow nenhum)
  - .github/workflows/qa.yml: esse step tem `continue-on-error: true` e não aparece entre os checks que barram a PR (linhas ~186-193 do gate final não citam steps.deno) — não barra CI
  - grep 'agv-dispatch\|agv_missions' em src/: só aparece em src/integrations/supabase/types.ts (tipos gerados), nenhum chamador real — código ainda morto
- **Contestação adversarial mudou o status:** Mantida a conclusão geral (parcial), mas a evidência do item sobre o CI está incorreta e preciso corrigi-la. O step 'Testes das Edge Functions (deno)' (qa.yml:109-112, id: deno) tem sim 'continue-on-error: true', mas isso NÃO significa que ele não barra: o step final 'Falhar se qualquer verificação crítica quebrou' (qa.yml:186-201) checa '[ "${{ steps.deno.outcome }}" = "success" ] \|\| fail "deno

### M26. Schema Zod específico para integrations

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - `config` nunca entrou no schema compartilhado
  - 4 integrações seguem stub sem validação
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:625-630 — IntegrationActionSchema inalterado: action, credentials, data, marketplace_id; ainda não declara `config` (base_url, session_id, company_db, username, token)
  - supabase/functions/integration-sap/index.ts:25 e integration-totvs/index.ts:25 — ainda desestruturam de `__raw`, não de `__v.data`; `config` segue não validado
  - supabase/functions/integration-erp/index.ts:1-20, integration-accounting/index.ts:1-20, integration-ecommerce/index.ts:1-20, integration-marketplace/index.ts:1-20 — todos ainda stubs sem Zod, retornando só {ok:true}

### M27. _shared/agv.ts VDA 5050

- **Fonte:** `docs/agentes/edge-functions.md:79` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - agv-dispatch continua sem chamador em src/, tests/, .github/ ou migrations — código morto
  - continua sem withLogging()
- **Evidência no HEAD:**
  - supabase/functions/_shared/agv_test.ts agora roda via qa.yml:112 (mesmo step deno test da _shared/, gate em qa.yml:201) — commit ad723f5 (#333)
  - grep -rln 'agv-dispatch' em src/, tests/, .github/, supabase/migrations/ não retorna nada (o único hit de 'agv' em src/integrations/supabase/types.ts:17,79 é sobre tabelas agv_devices/agv_missions geradas, não é chamador da edge function)
  - grep withLogging em agv-dispatch/index.ts = 0

### M28. _shared/erp.ts com circuit breaker SAP/TOTVS

- **Fonte:** `docs/agentes/edge-functions.md:76` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - breaker ainda em Map local — estado perdido em cold start, não compartilhado entre instâncias
  - sapLogin/sapHeaders/totvsHeaders/isSimulationMode/MissingErpCredentialsError continuam exportados sem uso real nas funções consumidoras
- **Evidência no HEAD:**
  - src/pages/admin/IntegrationsPage.tsx:29,38 (fn: "integration-sap"/"integration-totvs") e :117 supabase.functions.invoke(def.fn, { body }) — rota /admin/integracoes agora É o chamador real (antes código morto)
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6 CREATE TABLE integration_logs; :27-28 ENABLE RLS + CREATE POLICY; :32-33 GRANT — tabela antes inexistente, agora existe com RLS+policy+grant (commit 3b8fbde #161)
  - supabase/functions/_shared/erp_test.ts agora roda no CI via qa.yml:112/201 (commit ad723f5 #333)

### M29. `agv-dispatch` aloca AGV idle (maior bateria) ou enfileira

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:25` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador real
  - Sem withLogging
  - device_id explícito não garante idle/404
- **Evidência no HEAD:**
  - supabase/functions/agv-dispatch/index.ts:62-68 — sem device_id, seleciona agv_devices ativo, status idle, order battery_pct desc, limit 1 (lógica igual à antiga)
  - supabase/functions/agv-dispatch/index.ts:71-88 — sem AGV, insere agv_missions status 'queued' (igual)
  - grep 'agv-dispatch' em src/: nenhum chamador real (só tipos gerados em types.ts) — código morto permanece

### M30. `agv-dispatch` monta a ordem, despacha com timeout e atualiza status dispositivo/missão

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:25` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nada conclui a missão/libera o AGV
  - Erros de update não verificados
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/agv-dispatch/index.ts:105-120 — buildVda5050Order + dispatchOrder com timeoutMs 8000 (igual ao antigo)
  - supabase/functions/_shared/agv.ts:90-94,121-122 — simulação sem endpoint + AbortController/clearTimeout (inalterado)
  - agv-dispatch/index.ts:123-133 — updates de status (.update(...).eq(...)) continuam sem checar erro de retorno

### M31. batch-import usa categories, import_logs, receiving_documents, suppliers, units_of_measure inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:140` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - categories, units_of_measure e receiving_documents continuam sem CREATE TABLE em nenhuma migration
  - sem withLogging() e sem chamador em src/ (código morto)
- **Evidência no HEAD:**
  - supabase/functions/batch-import/index.ts:115 categories; :116 units_of_measure; :207 suppliers; :218 receiving_documents (sem alteração nas referências)
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:19 CREATE TABLE IF NOT EXISTS public.suppliers; :92 ENABLE RLS; :96-97 GRANT — suppliers agora EXISTE (commit 79577c0 #138)
  - grep -rln 'categories'/'units_of_measure'/'receiving_documents' em supabase/migrations/*.sql não retorna CREATE TABLE para nenhuma das três — continuam inexistentes

### M32. integration-amazon/ifood/mercado-livre/rappi/sap/totvs usam integration_logs inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:155-160` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - nenhuma das 6 funções tem withLogging()
- **Evidência no HEAD:**
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6,27-28,32-33 — integration_logs agora existe com CREATE TABLE + RLS + POLICY + GRANT (commit 3b8fbde #161)
  - supabase/functions/integration-mercado-livre/index.ts:118-129 e integration-sap/index.ts:123-133 agora usam try { ... } catch { /* best-effort: log nao pode quebrar a integracao */ } em vez de '.insert({...}).catch(() => {})' encadeado — resolve o risco de TypeError não capturado do builder
  - src/pages/admin/IntegrationsPage.tsx:11-83 lista as 6 integrações (sap, totvs, amazon, mercado-livre, ifood, rappi) e :117 supabase.functions.invoke(def.fn, {body}) — rota /admin/integracoes agora é chamador real de todas as 6, deixaram de ser código morto

### M33. integration-mercado-livre chama API real em 7 ações com validação de schema

- **Fonte:** `docs/estado/EVIDENCIAS.md:428-430` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - access token continua sem storage seguro de credencial
  - sem withLogging()
  - chamadas reais à API do Mercado Livre continuam NÃO VERIFICADAS em runtime
- **Evidência no HEAD:**
  - src/pages/admin/IntegrationsPage.tsx:58-65 (kind 'mercado-livre', fn 'integration-mercado-livre') e :110,117 handleTest/supabase.functions.invoke — função agora tem chamador real na UI, em item de menu (rota /admin/integracoes)
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6 — integration_logs (index.ts:122) agora existe
  - supabase/functions/integration-mercado-livre/index.ts:34-35 'credentials?.access_token' ainda vem só do body (IntegrationsPage.tsx:113 body.credentials = { access_token: cfg.cred } — campo de formulário em memória), sem storage seguro de credencial

### M34. Backend as a Service Lovable Cloud (Supabase)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:114` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Continua não verificável no código se o backend em produção é provisionado pelo Lovable Cloud (depende de infraestrutura/produção)
  - Nenhum workflow em .github referencia Lovable — divergência com AGENTS.md sobre CI persiste
- **Evidência no HEAD:**
  - supabase/config.toml:1 project_id = "ookjbflsnoefnsixrspc" (projeto Supabase Cloud oficial, igual à auditoria antiga)
  - src/integrations/supabase/client.ts:5-17 cliente Supabase criado via VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY, sem referência a Lovable
  - src/integrations/lovable/index.ts ainda existe (wrapper @lovable.dev/cloud-auth-js)
