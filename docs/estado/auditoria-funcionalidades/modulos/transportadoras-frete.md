# Transportadoras e frete

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 1             | 25       | 5                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge function carrier-booking (Booking de Transporte)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:458` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - stub sem lógica de negócio (só ecoa o payload validado)
  - sem chamador
  - sem withLogging()
- **Evidência no HEAD:**
  - supabase/functions/carrier-booking não existe; nome real continua supabase/functions/carrier-book/index.ts
  - supabase/functions/carrier-book/index.ts:37-42 — ainda apenas devolve {success:true, function:'carrier-book', data: v.data, timestamp}, sem chamar transportadora nem gravar nada (stub inalterado)
  - grep do nome 'carrier-book' fora da própria pasta em src/, supabase/, .github/, scripts/ vazio — sem chamador

### M2. Edge function carrier-cancel (Cancelar Transporte)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:459` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - stub sem lógica de negócio
  - sem chamador
  - sem withLogging()
  - sem nenhum teste
- **Evidência no HEAD:**
  - supabase/functions/carrier-cancel/index.ts:37-42 — stub inalterado, apenas ecoa validation.data, nenhum cancelamento real
  - ls supabase/functions/carrier-cancel/ só tem index.ts — continua sem nenhum teste
  - grep do nome fora da própria pasta vazio — sem chamador; grep 'withLogging' vazio

### M3. Edge function carrier-integration (Integração Transportadora)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:454` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - nenhuma edge function carrier-integration foi criada
  - cotação de frete (quote) não tem tela associada depois da remoção do hook mock
- **Evidência no HEAD:**
  - ls supabase/functions \| grep carrier-integ — vazio; função com esse nome continua inexistente
  - src/hooks/useCarrierIntegration.ts NÃO existe mais no HEAD atual (find/grep vazio); git log --diff-filter=D confirma remoção em beb469c, 2026-11-23, PR #235 'fix: apaga hooks simulados, remove leitura falsa da balanca e usa a fila real de armazenagem (E-161)'
  - src/pages/IntegracaoTransportadoras.tsx (rota /transportadoras, featureRoutes.tsx:287-291) não tem mais setTimeout/Math.random de simulação para rastreio — chama carrier-track de verdade (ver idx 405); linhas 206-207 mostram só as abas 'Rastrear Código' e 'Romaneios em Trânsito', sem aba de cotação/integração

### M4. Edge function carrier-rates-cache (Cache de Tarifas)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:462` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - stub sem cache algum
  - tabela carrier_rates_cache não existe em migrations
  - sem chamador
  - sem nenhum teste
- **Evidência no HEAD:**
  - supabase/functions/carrier-rates-cache/index.ts:37-42 — stub inalterado, só ecoa validation.data, nenhum cache implementado
  - grep 'carrier_rates_cache' em supabase/migrations/ vazio — tabela de cache continua inexistente
  - ls supabase/functions/carrier-rates-cache/ só tem index.ts — continua sem teste; grep do nome fora da própria pasta vazio — sem chamador

### M5. carrier-label usa shipping_labels inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:143` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Tabela shipping_labels nunca criada em migration — todo insert falha com throw
  - tracking_code e label_url continuam fake/inexistentes
  - Sem withLogging
  - Sem qualquer chamador (código morto)
- **Evidência no HEAD:**
  - supabase/functions/carrier-label/index.ts:26 '.from("shipping_labels")' — grep 'shipping_labels' em supabase/migrations/*.sql: nenhum resultado, tabela continua sem migration
  - supabase/functions/carrier-label/index.ts:23 tracking_code ainda inventado com Date.now()
  - supabase/functions/carrier-label/index.ts:46 label_url ainda aponta para '/api/labels/${label.id}/pdf', rota que não existe

### M6. Cliente compartilhado Correios _shared/correios.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Só carrier-track (1 de 3 consumidores) tem chamador real; carrier-quote-correios e integration-correios continuam código morto
  - Nenhuma das 3 edges usa withLogging()
  - _resetTokenCache ainda não usado
- **Evidência no HEAD:**
  - supabase/functions/_shared/correios.ts continua existindo, exportando quote/track/prepostagem (grep confirma uso em carrier-quote-correios, carrier-track, integration-correios)
  - NOVO: supabase/functions/carrier-track/index.ts:5,34-42 usa track() (correiosTrack) do módulo, e agora há chamador real: src/pages/IntegracaoTransportadoras.tsx:92-100 invoca supabase.functions.invoke('carrier-track', ...) dentro de buscarRastreio()
  - A página é carregada por rota real: src/routes/featureRoutes.tsx:39 (lazy import) e :291 (<IntegracaoTransportadoras />) — commit 5cdd8ec 'fix(qual01): rastreio real via carrier-track + codigo de onda sem colisao (#167)'

### M7. Correios Prazo v1

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Prazo de entrega (quote/Prazo v1) continua sem nenhum chamador alcançável
  - Sem teste do mapeamento prazoEntrega/dataMaxima
  - Efetividade das credenciais Correios em produção continua NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/functions/_shared/correios.ts: quote() continua mapeando prazoEntrega/dataMaxima para delivery_days/delivery_date
  - quote() só é chamado por carrier-quote-correios/index.ts e integration-correios/index.ts (grep confirma), e nenhum dos dois tem chamador em src/, migrations, cron ou outra edge (grep vazio, igual à auditoria anterior)
  - carrier-track/index.ts (que agora tem chamador real, ver idx 401) usa apenas track(), não quote() — então o caminho do prazo de entrega continua inalcançável em runtime

### M8. Correios Prepostagem v2

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - sem chamador em src/, migrations, outras edges ou workflows
  - __raw ainda desestruturado em vez de validation.data
  - codigoObjeto da prepostagem não é persistido
  - sem withLogging()
- **Evidência no HEAD:**
  - supabase/functions/integration-correios/index.ts:17-20 — ainda desestrutura __raw (não validation.data)
  - supabase/functions/integration-correios/index.ts:131-144 — case 'prepostagem' retorna o resultado mas não persiste codigoObjeto em nenhuma tabela
  - grep 'withLogging' em integration-correios/index.ts vazio

### M9. Correios Preço v1

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - continua sem chamador em src/
  - código permanece no repositório mas já foi retirado do deploy de produção (404 na chave pública) — função morta tanto no código quanto agora formalmente em produção
  - contract.test.ts só valida o schema Zod e não roda como gate de CI
  - sem withLogging()
- **Evidência no HEAD:**
  - supabase/functions/carrier-quote-correios/index.ts — conteúdo idêntico ao da auditoria antiga (hasCredentials()/correiosQuote inalterados)
  - scripts/edge-functions/decisao-edges.json:352-357 — slug 'carrier-quote-correios', decisao='removido', 'REMOVIDA de producao em 25/11/2026 (edges-obsoletas modo=aplicar); prova: HTTP 404 com a chave publica'
  - grep do slug fora da própria pasta só aparece em scripts/edge-functions/decisao-edges.json (registro da remoção, não chamador real)

### M10. Correios SRO Rastro v1

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - sem withLogging() em carrier-track/index.ts
  - contract.test.ts/contract_test.ts não são gate de CI (qa.yml só roda deno test em _shared/, continue-on-error:true)
  - o único chamador real envia carrier:'auto', que nunca ativa o modo Correios — usuário final sempre recebe dados simulados mesmo com credenciais configuradas
  - UPDATE em shipments por tracking_number sem checagem de propriedade/tenant (RLS USING(true))
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-30 — CREATE TABLE public.shipments + ENABLE ROW LEVEL SECURITY + POLICY + GRANT (tabela antes inexistente)
  - src/pages/IntegracaoTransportadoras.tsx:91-103 — buscarRastreio() chama supabase.functions.invoke('carrier-track', ...) de verdade; não há mais Math.random/setTimeout de simulação neste arquivo
  - src/routes/featureRoutes.tsx:39,287-291 — rota '/transportadoras' carrega exatamente este arquivo

### M11. Correios: autenticação v1 com cache de token

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - sem teste do cache nem do retry 401; _resetTokenCache (correios.ts:257-259) continua exportado e sem uso
  - mesmo com chamador existindo para carrier-track, o caminho que exercitaria esta autenticação nunca é acionado na prática (carrier enviado é 'auto', não 'correios')
- **Evidência no HEAD:**
  - supabase/functions/_shared/correios.ts:25-64 — cache de token e fetchToken() inalterados em relação à auditoria antiga
  - carrier-track agora tem chamador real (src/pages/IntegracaoTransportadoras.tsx:99), mas esse chamador envia carrier:'auto', que nunca satisfaz a condição 'correios' de carrier-track/index.ts:34 — então o código de autenticação Correios continua, na prática, nunca executado pelo único caminho real existente
  - grep de arquivo de teste para correios.ts em supabase/functions/_shared/ vazio (só existem agv_test.ts, alertas_test.ts, auth_test.ts, cors_test.ts, envelope.test.ts, erp_test.ts, forecast_test.ts, inventory_test.ts, prometheus_test.ts, shared_test.ts, tsp_test.ts, webauthn_test.ts — nenhum de correios)

### M12. Correios: fallback para simulação sem CORREIOS_USER/CORREIOS_TOKEN com mode real\|simulated

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Math.random no prazo de carrier-quote-correios continua
  - carrier-quote-correios e integration-correios continuam sem chamador
  - carrier-track tem chamador mas na prática nunca ativa o modo real (ver idx 405)
  - testes de contrato das 3 funções não são gate de CI
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3 — tabela shipments agora existe, então o update em carrier-track/index.ts:78-89 não falha mais por tabela ausente
  - supabase/functions/carrier-quote-correios/index.ts:60 — ainda usa Math.random() para o prazo de entrega simulado (inalterado)
  - supabase/functions/integration-correios/index.ts:131-134 — ação 'prepostagem' ainda lança erro sem fallback quando faltam credenciais

### M13. Correios: retry automático em 401

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - sem teste do retry 401
  - resposta de um 401 persistente (credencial inválida) ainda não é tratada de forma especial — só propaga erro genérico
  - caminho de código continua não exercitado por nenhum chamador real existente
- **Evidência no HEAD:**
  - supabase/functions/_shared/correios.ts:77-82 — lógica de retry em 401 inalterada (zera cachedToken, busca novo token e repete a chamada uma vez)
  - mesma situação do idx 406: único chamador real de carrier-track (src/pages/IntegracaoTransportadoras.tsx:99) envia carrier:'auto', nunca 'correios', então authedFetch() nunca é exercitado na prática
  - _resetTokenCache (correios.ts:257-259) continua exportado 'para testes' e sem nenhum teste ou uso real; nenhum arquivo *_test.ts para correios.ts em supabase/functions/_shared/

### M14. Cotação/rastreio Correios na expedição (carrier-quote-correios, integration-correios, exemplo do SDK)

- **Fonte:** `README.md:22 \| README_PT.md:22 \| docs/PLUGIN_SDK.md:19 \| docs/agentes/regras-dominio.md:13` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Cotação ainda não é chamada por nenhuma tela (só o rastreio foi plugado)
  - Fallback de cotação ainda usa Math.random no prazo
  - Sem withLogging nas duas edges de cotação
  - Exemplo do PLUGIN_SDK.md continua incompatível com o schema real
- **Evidência no HEAD:**
  - src/pages/IntegracaoTransportadoras.tsx:92-98 /transportadoras agora chama carrier-track de verdade (sem Math.random/setTimeout no fluxo de rastreio; grep 'Math.random\|setTimeout' no arquivo: 0 resultados)
  - src/hooks/useCarrierIntegration.ts foi apagado do repo (ls: 'No such file or directory') — código morto removido
  - supabase/functions/carrier-quote-correios/index.ts:60 'Math.floor(Math.random() * ...)' ainda calcula o prazo no fallback simulado

### M15. Edge function carrier-quote (Cotação de Frete)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:455` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - cálculo continua hardcoded, sem usar o cliente real Correios de _shared/correios.ts
  - sem chamador — e a função já foi removida do deploy de produção (404), então hoje é código morto também em produção, não só no código
  - sem withLogging, sem verificação de usuário, usa any
  - carrier-quote.test.ts não roda como gate de CI
- **Evidência no HEAD:**
  - supabase/functions/carrier-quote/index.ts:20-41 — fórmula fixa com multiplicadores hardcoded por transportadora, idêntica à auditoria antiga; usa 'any' na linha 41 (b: any)
  - scripts/edge-functions/decisao-edges.json:351-357 — slug 'carrier-quote', decisao='removido', 'REMOVIDA de producao em 25/11/2026 (edges-obsoletas modo=aplicar); prova: HTTP 404 com a chave publica'
  - grep do nome fora da própria pasta vazio — sem chamador; grep 'withLogging' vazio

### M16. Edge function carrier-tracking (Tracking de Transporte)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:460` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - sem withLogging()
  - contract tests não são gate de CI
  - continua só Correios com modo real, e na prática nunca é ativado porque o único chamador manda carrier:'auto' (ver idx 405)
  - UPDATE por tracking_number ainda sem checagem de propriedade/tenant — RLS USING(true) permite sobrescrever rastreio de qualquer código
- **Evidência no HEAD:**
  - carrier-tracking não existe; nome real continua supabase/functions/carrier-track/index.ts
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-30 — tabela shipments criada com RLS/GRANT (antes inexistente)
  - src/pages/IntegracaoTransportadoras.tsx:91-103 — tela agora chama carrier-track de verdade, sem mais 'simularRastreio'/setTimeout para código digitado nem código falso de romaneio

### M17. Edge function carrier-webhook (Webhook de Transportadora)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:461` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - stub sem processamento nem persistência
  - exige JWT de usuário, inviável para transportadora externa chamar via webhook; sem verificação de assinatura/segredo
  - sem chamador conhecido
  - sem withLogging()
- **Evidência no HEAD:**
  - carrier-webhook não existe; nome real continua supabase/functions/carrier-webhooks/index.ts
  - supabase/functions/carrier-webhooks/index.ts:19-27 — ainda exige auth.getUser() de usuário logado (inviável para webhook externo de transportadora)
  - supabase/functions/carrier-webhooks/index.ts:37-42 — ainda só ecoa o payload validado (stub), nada é persistido ou processado

### M18. Edge function correios-quote (Cotação Correios)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:456` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador em src/, migrations, outras edges ou workflows
  - Sem withLogging; sem verificação de Authorization
  - Fallback simulado ainda usa Math.random() para prazo de entrega
  - Testes cobrem só o schema
- **Evidência no HEAD:**
  - supabase/functions/carrier-quote-correios/index.ts:31-45 cotação real via _shared/correios.ts quando hasCredentials()
  - supabase/functions/carrier-quote-correios/index.ts:48-65 fallback 'simulated' com Math.random() no campo delivery_days (linha ~58)
  - Sem withLogging e sem leitura de Authorization em todo o arquivo (grep vazio)

### M19. Edge function freight-calculate (Cálculo de Frete)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:420` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - freight-calculate com esse nome continua não existindo
  - calculate-shipping continua com tarifas e prazos hardcoded, sem integração real com transportadora
  - Sem withLogging
  - Sem chamador real no front ou em outras edges — ainda código morto, só com teste de contrato
- **Evidência no HEAD:**
  - ls supabase/functions \| grep -i freight — nenhum resultado: supabase/functions/freight-calculate/ continua inexistente
  - supabase/functions/calculate-shipping/index.ts:21-27 — tabela de tarifas por transportadora (correios/jadlog/azul/fedex/dhl) ainda hardcoded
  - supabase/functions/calculate-shipping/index.ts:38-45 — prazo de entrega ainda hardcoded por transportadora

### M20. Edge function jadlog-quote (Cotação Jadlog)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:457` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nome documentado jadlog-quote não existe
  - Cotação simulada sem chamada real à API Jadlog
  - Prazo via Math.random
  - Sem withLogging
  - Sem nenhum chamador
- **Evidência no HEAD:**
  - supabase/functions/jadlog-quote/ continua inexistente (só supabase/functions/carrier-quote-jadlog/)
  - supabase/functions/carrier-quote-jadlog/index.ts:25,28 preço por constantes fixas (30/22, 2.8/2.0 por kg), sem chamada à API Jadlog
  - supabase/functions/carrier-quote-jadlog/index.ts:31-32 Math.random() ainda gera o prazo de entrega

### M21. Enum tipo_evento_rastreamento: valores sem gravador (carregamento, conferencia, conferencia_expedicao, entrega, reserva, triagem_fim, triagem_inicio)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:1040-1049` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum fluxo grava carregamento/conferencia/conferencia_expedicao/entrega/reserva/triagem_inicio/triagem_fim em rastreamento_historico
  - Previsão de demanda que filtra 'entrega' continua sem esse componente na série
- **Evidência no HEAD:**
  - grep literal de cada um dos 7 valores em supabase/migrations, supabase/functions, src/services e src/hooks só encontra os CREATE TYPE/ENUM ADD VALUE (ex.: supabase/migrations/20251216162229_...sql:4-13); nenhum INSERT/UPDATE com esses literais
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:152-160 (RPC concluir_tarefa_picking) grava rastreamento_historico, mas com tipo_evento='separacao', não com nenhum dos 7 valores
  - src/types/movimentacao.ts:5-19 TipoMovimentacao inclui TipoEventoRastreamento, mas nenhum chamador de movimentacaoService.ts envia os 7 valores (confirmado por grep)

### M22. Integração Correios (P1)

- **Fonte:** `.qa-report/simulacao-preventiva.md:23` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Fallback de cotação ainda usa Math.random
  - Sem withLogging em nenhuma das 4 edges
  - Credencial real em produção não verificável estaticamente
- **Evidência no HEAD:**
  - src/pages/IntegracaoTransportadoras.tsx:92-98 a tela /transportadoras chama carrier-track (edge real dos Correios quando há credencial), substituindo o Math.random antigo
  - src/hooks/useCarrierIntegration.ts (mockRates, código morto) foi removido do repo
  - supabase/functions/carrier-quote-correios/index.ts:60 fallback de prazo ainda usa Math.random() quando não há credenciais

### M23. Integração completa com Correios API

- **Fonte:** `docs/ROADMAP.md:11` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - integration-correios e carrier-quote-correios continuam código morto (sem chamador)
  - Nenhuma das três edges (carrier-track, carrier-quote-correios, integration-correios) tem withLogging
  - carrier-quote-correios ainda cai em fallback com Math.random sem credencial
  - Modo real depende de CORREIOS_USER/TOKEN/CARTAO em produção — NÃO VERIFICÁVEL ESTATICAMENTE
- **Evidência no HEAD:**
  - src/hooks/useCarrierIntegration.ts não existe mais (removido pelo commit beb469c 'fix: apaga hooks simulados...' #235, git log -- src/hooks/useCarrierIntegration.ts)
  - src/pages/IntegracaoTransportadoras.tsx:91-113 não simula mais rastreio no front: chama supabase.functions.invoke('carrier-track', ...) de verdade
  - supabase/functions/carrier-track/index.ts:34-43 usa correiosTrack real quando há credencial (carrier='correios' && hasCredentials()); só cai no fallback fixo de linhas 46-71 sem credencial (sem Math.random nesse fallback)

### M24. Rastreio de transportadoras

- **Fonte:** `README.md:22 \| README_PT.md:22` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Persistência do rastreio em shipments continua falhando de fato (coluna errada, erro não tratado)
  - shipping-track-webhook continua sendo stub sem processar nada, sem chamador
  - Sem withLogging
- **Evidência no HEAD:**
  - src/pages/IntegracaoTransportadoras.tsx:92-109 a tela /transportadoras agora chama carrier-track de verdade (buscarRastreio) — resolve 'não chama carrier-track'
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql cria public.shipments (antes inexistente)
  - supabase/functions/carrier-track/index.ts:78-89 o update ainda grava na coluna 'status', que não existe na tabela (só 'current_status'), e o retorno de erro do PostgREST não é checado — a 'falha silenciosa' na persistência continua, só que agora por mismatch de schema em vez de tabela ausente

### M25. Tabela rastreamento_historico (Histórico de rastreamento)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:993` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem GRANT explícito para rastreamento_historico (grep confirmado)
  - SELECT ainda USING(true) na policy permissiva — dentro do mesmo tenant, qualquer authenticated lê todo o histórico (a RESTRICTIVE só isola entre tenants, não entre usuários do mesmo tenant)
  - RLS/policy efetiva em produção permanece NÃO VERIFICADO (análise estática apenas, nenhum acesso a produção foi feito)
- **Evidência no HEAD:**
  - Nenhum GRANT explícito para public.rastreamento_historico em nenhuma migration (grep -rn "GRANT._rastreamento_historico" supabase/migrations/_.sql sem resultado) — gap antigo intacto
  - supabase/migrations/20260315152726_5575178e...:87-90 ainda tem a policy SELECT `USING (true)` para authenticated, nunca substituída (confirmado lendo o arquivo atual)
  - supabase/migrations/20260317222825_5882d6e9...:10-14 (nova desde o audit antigo? não, já citada como :apenas INSERT restrito; 20260317222353 já estava nas evidências antigas) restringe INSERT a `operador_id = auth.uid()` (era 'qualquer authenticated' antes)

### M26. _shared/correios.ts integração Correios

- **Fonte:** `docs/agentes/edge-functions.md:75` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - carrier-quote-correios e integration-correios continuam sem nenhum chamador no repo — quote() de correios.ts permanece não exercitada ponta a ponta
  - Existência de CORREIOS_USER/CORREIOS_TOKEN/CORREIOS_CARTAO em produção é NÃO VERIFICADO (secret); sem eles carrier-track cai em modo simulado
- **Evidência no HEAD:**
  - src/pages/IntegracaoTransportadoras.tsx:98 agora chama 'supabase.functions.invoke("carrier-track", { body: { tracking_number, carrier: "auto" } })' — a rota /transportadoras (base_fatos_head.md:90,155) carrega esse arquivo e invoca a edge — carrier-track passou a ter chamador real no front, o que a auditoria antiga não encontrou
  - supabase/functions/carrier-track/index.ts:5,34-36 importa 'track as correiosTrack' de _shared/correios.ts e chama-o quando 'carrier===correios' e 'hasCredentials()'; cai em simulação senão (fallback, não quebra o rastreio)
  - grep -rln 'carrier-quote-correios' (fora do próprio diretório) e 'integration-correios' (fora do próprio diretório) no repo retornam vazio — essas 2 das 3 edges continuam sem qualquer chamador (src, outra edge, e2e, cron/pg_net ou workflow)

### M27. carrier-quote-correios refatorada para usar _shared/correios.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador real no app (nem mock, nem real) — a função ficou ainda mais isolada que antes, já que o próprio hook mock foi removido
  - Sem withLogging()
  - Fallback simulado continua usando Math.random() sem indicar claramente que é dado fictício
- **Evidência no HEAD:**
  - supabase/functions/carrier-quote-correios/index.ts:4 ainda importa de ../_shared/correios.ts; lógica real/simulado idêntica (linhas 34-51 real, 53-70 fallback)
  - supabase/functions/carrier-quote-correios/index.ts:59-60 fallback ainda usa Math.random() para o prazo (dias), igual ao achado antigo
  - supabase/functions/carrier-quote-correios/index.ts:76-80 catch ainda devolve `error.message` cru com status 500

### M28. carrier-track refatorada para usar _shared/correios.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem withLogging() (grep confirmado, 0 ocorrências)
  - Update em shipments continua fire-and-forget (try/catch ignora falha), por design mas ainda frente ao padrão do AGENTS.md
  - Achado adicional não citado nas evidências originais: a migration cria a coluna 'current_status' (linha 7), mas o index.ts (linha 82) grava no campo 'status' — divergência de nome de coluna que pode fazer o update em shipments falhar silenciosamente sempre (seria engolido pelo try/catch non-fatal); não testei contra banco, fica como achado estático adicional que reforça (não contradiz) o caráter 'parcial'
- **Evidência no HEAD:**
  - NOVO: supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-9 cria public.shipments (tracking_number, status, last_tracking_update, tracking_events); :14 ENABLE ROW LEVEL SECURITY; :20-26 policies SELECT/INSERT/UPDATE authenticated; :30 GRANT SELECT,INSERT,UPDATE,DELETE TO authenticated — tabela antes inexistente agora existe com RLS e GRANT
  - NOVO: src/pages/IntegracaoTransportadoras.tsx:98 chama `supabase.functions.invoke("carrier-track", ...)` — função agora tem chamador real na UI (busca de rastreio)
  - NOVO: supabase/functions/carrier-track/index.ts:6,10-11 importa e chama `exigirSessao(req)` de _shared/auth.ts, devolvendo 401 sem sessão — função deixou de ser 'service_role sem checar Authorization'

### M29. carrier-track usa shipments inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:144` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Persistência em shipments continua não funcionando (mismatch 'status' vs 'current_status', erro do PostgREST nunca é checado)
  - Sem correios+credenciais, resposta é sempre 4 eventos fixos simulados
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-30 cria public.shipments com RLS+GRANT (commit 5cdd8ec, PR #167) — resolve 'tabela não existe'
  - src/pages/IntegracaoTransportadoras.tsx:92-98 agora chama supabase.functions.invoke('carrier-track', ...) — resolve 'sem chamador em src/'
  - supabase/functions/carrier-track/index.ts:78-89 o update usa a coluna 'status', mas a migration só criou 'current_status' (coluna 'status' não existe na tabela) — persistência continua quebrada; e o .update() não é checado (sem throw, sem log de error), só captura exceção JS, que nem ocorre porque o PostgREST retorna {error} sem lançar

### M30. integration-correios com nova ação prepostagem

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 'prazo' continua aceito pelo schema mas sem case, gerando 400 indevido
  - catch genérico ainda devolve 400 para qualquer erro
  - sem chamador algum no app — função continua não integrada
  - sem withLogging()
  - dependência de CORREIOS_USER/TOKEN/CARTAO em produção continua NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:633 IntegrationCorreiosSchema.action ainda inclui "prazo" no enum
  - supabase/functions/integration-correios/index.ts:23-149 switch(action) só trata cep/frete/rastreio/prepostagem; 'prazo' continua cadindo no default de :147-148 ('Ação inválida...'), devolvendo 400
  - supabase/functions/integration-correios/index.ts:154-158 catch ainda devolve status 400 para qualquer erro (inclusive falha real da API dos Correios)
