# Expedição e romaneio

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 10            | 25       | 6                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge function proof-of-delivery (Comprovante de Entrega)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:419` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - as mesmas 3 do achado antigo, intactas: proof-of-delivery inexistente; shipping-pod só eco, sem lógica nem gravação em comprovantes_entrega; sem withLogging
- **Evidência no HEAD:**
  - find supabase/functions -iname '_proof-of-delivery_' -o -iname '_proof_of_delivery_': nenhum resultado
  - supabase/functions/shipping-pod/index.ts (conteúdo integral lido, 27 linhas): idêntico ao da auditoria antiga — cria client service_role sem usar (linhas 13-16), valida com GenericPayloadSchema, apenas ecoa o payload com success:true, sem withLogging, erro interno devolve 400
  - git log 1412962..HEAD -- supabase/functions/shipping-pod/index.ts: vazio — nenhum commit tocou o arquivo

### M2. Edge function shipment-cancel (Cancelar Embarque)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:422` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma função cancela embarque de fato (sem update em shipments/romaneios, sem API de transportadora)
  - shipping-cancel e carrier-cancel continuam sem chamador no front e sem withLogging
  - Ambas devolvem success:true sem efeito, falso positivo para qualquer chamador futuro
- **Evidência no HEAD:**
  - ls supabase/functions/ não tem shipment-cancel (nome não existe)
  - supabase/functions/shipping-cancel/index.ts:1-29 — ainda stub: só valida GenericPayloadSchema e devolve eco success:true, sem tocar banco
  - supabase/functions/carrier-cancel/index.ts:1-53 — ainda só valida CarrierCancelSchema (e agora checa sessão via supabaseClient.auth.getUser(), linhas 19-27) mas devolve eco success:true sem cancelar nada em shipments/romaneios

### M3. Página Detalhe de Romaneio

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:409` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Continua sem página/rota de detalhe dedicada para romaneio; o 'detalhe' é um dialog dentro da listagem
- **Evidência no HEAD:**
  - find src -iname '_RomaneioDetalhe_': só retorna src/components/romaneios/RomaneioDetalhesDialog.tsx (dialog, não página)
  - src/routes/wmsRoutes.tsx:277-285 — rota 'romaneios' continua sem variante ':id' (grep 'romaneios/:id' em src/ sem resultado)
  - src/pages/Romaneios.tsx:663 continua abrindo RomaneioDetalhesDialog como detalhe (dialog, não rota/página própria)

### M4. Status de entrega `reagendado`

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:444` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma ação da UI permite marcar 'reagendado'
  - state-machines.ts continua código morto, não importado
  - Sem campo de data de reagendamento capturado em nenhum formulário
- **Evidência no HEAD:**
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:136-155 continua só com os botões 'Entregue' (:142) e 'Recusado' (:150); nenhuma ação de UI define 'reagendado'
  - registrarEntrega/shippingService.ts:276-322 aceita qualquer StatusEntrega mas nenhum chamador em src passa 'reagendado' (grep '"reagendado"' em src/**/*.tsx fora de configs de label: nenhum)
  - src/lib/state-machines.ts continua sem nenhum import em src/ (grep 'state-machines' fora do próprio arquivo: sem resultado) — entregaTransitions continua código morto

### M5. create-sales-order usa sales_orders inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:148` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Tabela sales_orders inexistente: insert sempre falha
  - Sem chamador em src/, migrations, outras edges ou e2e
  - Sem withLogging()
  - Usa service_role sem validar JWT de quem chama
- **Evidência no HEAD:**
  - supabase/functions/create-sales-order/index.ts:24 ainda .from("sales_orders").insert(...) — arquivo idêntico ao da auditoria antiga
  - `grep -rln 'CREATE TABLE.*sales_orders' supabase/migrations/` retorna vazio: tabela continua inexistente
  - supabase/functions/create-sales-order/index.ts:17-20 ainda usa service_role sem ler Authorization de entrada

### M6. packing-start usa packings inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:167` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Tabela packings inexistente: insert sempre falha, fluxo para antes de atualizar orders e audit_log
  - Sem chamador
  - Sem withLogging()
  - Identificador com Math.random() (colisão) e substr depreciado
  - Validação ainda GenericPayloadSchema (genérica), não um schema próprio de packing
  - Usa service_role sem validar JWT de quem chama
- **Evidência no HEAD:**
  - supabase/functions/packing-start/index.ts:36 ainda .from("packings").insert(...) — arquivo idêntico ao da auditoria antiga
  - supabase/functions/packing-start/index.ts:34 packingNumber ainda gerado com Math.random() + substr depreciado
  - `grep -rln 'CREATE TABLE.*packings' supabase/migrations/` retorna vazio: tabela continua inexistente

### M7. Componente Comprovante de Entrega

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:410` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Falta UI de captura de recebedor, documento, assinatura e foto; backend já aceita esses campos mas nada no front os preenche
- **Evidência no HEAD:**
  - src/features/shipping/hooks/useRomaneios.ts:125-139 registrarEntrega não é mais placeholder: chama shippingService.registrarEntrega(...) de verdade e usa toast em PT-BR ('Entrega registrada com sucesso!', linha 134) — o antigo toast.info em espanhol desapareceu
  - src/features/shipping/services/shippingService.ts:276-320 registrarEntrega grava (insert/update) em comprovantes_entrega com status, data_entrega, recebedor_nome, recebedor_documento, assinatura_url, foto_entrega_url, observacoes, e chama sincronizarEntregasRealizadas
  - src/pages/Romaneios.tsx:663 liga RomaneioDetalhesDialog via onFinalizarEntrega={(rid,iid,status)=>registrarEntrega(rid,iid,status)} — wiring de ponta a ponta confirmado (rota /romaneios)

### M8. Comprovante de entrega (POD) na expedição

- **Fonte:** `README.md:22 \| README_PT.md:22 \| docs/agentes/regras-dominio.md:13` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem captura de assinatura/foto ligada ao fluxo: recebedor_nome, recebedor_documento, assinatura_url e foto_entrega_url chegam sempre undefined porque RomaneioDetalhesDialog não coleta nem passa o 4º argumento
  - Edge shipping-pod permanece stub sem lógica real e sem chamador
  - INSERT/UPDATE em comprovantes_entrega continua permitido pela policy antiga 'FOR ALL USING (true)'; a policy restritiva por tenant (20261122134000) é adicional, não substitui a antiga
- **Evidência no HEAD:**
  - src/features/shipping/hooks/useRomaneios.ts:125-139 registrarEntrega agora chama `await shippingService.registrarEntrega(romaneioId, itemId, status, dados)` de fato (antes era placeholder com toast 'em desenvolvimento') — ligado via src/pages/Romaneios.tsx:663 -> src/components/romaneios/RomaneioDetalhesDialog.tsx:46-67
  - Commit que introduziu: 9e239dd 'fix(expedicao): romaneio sai de rascunho - confirmar + registrar entrega real (F008/F009/F011) (#192)'
  - src/features/shipping/services/shippingService.ts:276-319 registrarEntrega agora lê comprovante existente e faz UPDATE ou INSERT real em comprovantes_entrega (romaneio_id, romaneio_item_id, status, data_entrega, recebedor_nome, recebedor_documento, assinatura_url, foto_entrega_url, observacoes) com tratamento de erro via logger.error + throw

### M9. Correção de tipo: romaneios/trocas_devolucoes sem Record<string, any>

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:43` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - shippingService.ts:99 e :280 ainda com 'any'; useTrocasDevolucoes.ts:142 ainda com Record<string, any>
  - typecheck real continua não executado (sem tsc instalado neste checkout)
- **Evidência no HEAD:**
  - src/hooks/useTrocasDevolucoes.ts:142 ainda 'const updates: Record<string, any> = { status }' — não corrigido
  - src/features/shipping/services/shippingService.ts: dos 3 'any' apontados na auditoria antiga (linhas :39, :76, :99), os dois primeiros desapareceram no refactor de romaneios (dados agora tipados como ComprovanteResumo[], ver linhas ~30-78); restam 2: linha 99 'item: any' (map de romaneio_itens) e linha 280 'dados?: any' (parâmetro de registrarEntrega)
  - node_modules não instalado neste checkout (sem node_modules/.bin/tsc) — typecheck continua NÃO VERIFICADO nesta sessão, como na auditoria antiga

### M10. Edge function shipment-create (Criar Embarque)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:416` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela shipments existe mas com schema incompatível com o insert de create-shipment (order_id/status/shipped_at ausentes) — quebraria em produção
  - Sem chamador em src/ (código morto); sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/create-shipment/index.ts: arquivo idêntico ao da auditoria antiga (git log 1412962..HEAD não lista esse arquivo) — insere em 'shipments' (linhas 27-37: order_id, carrier, tracking_number, status, shipped_at) e atualiza orders (linhas 41-47)
  - Tabela shipments AGORA existe: supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-12 (CREATE TABLE IF NOT EXISTS public.shipments) + RLS linhas 14-30 — criada pelo PR #167 (commit 5cdd8ec), não para esta função
  - Mas as colunas não batem: a tabela só tem id, tracking_number, carrier, current_status, last_tracking_update, tracking_events, created_at, updated_at — não existem order_id, status nem shipped_at que create-shipment tenta inserir (migration :3-12); insert falharia em runtime (coluna inexistente)

### M11. Edge function shipment-tracking (Rastreamento)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:421` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Persistência em shipments usa coluna errada ('status' em vez de 'current_status'), falha silenciosa capturada no try/catch
  - Fallback sem credenciais simula entrega 'delivered' fixa
  - track-shipment continua stub de eco sem chamador; sem withLogging em nenhuma das duas funções
- **Evidência no HEAD:**
  - supabase/functions/carrier-track/index.ts: agora exige sessão (linha 10 exigirSessao, de #296/8874e2a) e tem chamador real: src/pages/IntegracaoTransportadoras.tsx:98 invoca 'carrier-track' — resolve a lacuna antiga 'sem chamador'
  - carrier-track/index.ts:78-89 tenta persistir em shipments com .update({status: currentStatus, ...}) — mas a coluna na tabela é 'current_status' (migration 20261121201000_QUAL01_carrier_track_shipments.sql:7), não 'status'; a persistência falha silenciosamente (catch non-fatal, linha 87-88 'persist failed (non-fatal)')
  - carrier-track/index.ts:45-71 fallback simulado ainda termina em status 'delivered' fixo quando não há credenciais Correios

### M12. Edge function shipping-label (Gerar Etiqueta de Envio)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:417` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Remetente e rastreio continuam fictícios/hardcoded
  - Tabelas packings e shipping_labels inexistentes; shipments agora existe mas com colunas incompatíveis com o insert desta função
  - Sem chamador e sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/shipping-label/index.ts: arquivo não tocado desde a auditoria antiga (não aparece em git log 1412962..HEAD) — linha 34 tracking number via Date.now()+'BR'; linhas 38-43 remetente hardcoded 'ESTOKI WMS, Rua Principal, 100'
  - Insere em 'shipments' (linhas 59-70: order_id, carrier_id, service_type, status, label_data, total_weight, total_volume) — nenhuma dessas colunas existe na tabela shipments criada em 20261121201000_QUAL01_carrier_track_shipments.sql:3-12 (que só tem tracking_number/carrier/current_status/...)
  - Lê orders com join 'packings' (linha 25) — tabela packings continua sem CREATE TABLE em supabase/migrations/ (grep vazio)

### M13. Edge function shipping-manifest (Gerar Manifesto)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:418` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - shipping_manifests nunca foi criada; shipments existente não tem as colunas usadas aqui (manifest_id, total_weight, total_volume)
  - Número de manifesto via Math.random() continua
  - Sem chamador (código morto) e sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/shipping-manifest/index.ts: arquivo idêntico ao da auditoria antiga (não aparece em git log 1412962..HEAD); linha 43 manifest_number ainda gerado com Math.random()
  - Linhas 31,51-66,72 usam tabelas shipments e shipping_manifests — shipping_manifests continua sem CREATE TABLE em supabase/migrations/ (grep vazio); shipments existe mas sem colunas manifest_id/total_weight/total_volume que a função usa
  - grep em src/: nenhum chamador; grep withLogging: 0 ocorrências

### M14. Página Gestão de Romaneios

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:408` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Componente com 668 linhas, muito acima do limite de 150 linhas da convenção do repo (piorou frente às 521 linhas anteriores)
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:278 rota 'romaneios' carrega src/pages/Romaneios.tsx (lazy import linha ~35)
  - src/pages/Romaneios.tsx:254-259 agora consome 'error' do hook e mostra <ErrorState onRetry={refetch}> — lacuna antiga resolvida
  - src/pages/Romaneios.tsx:663 onFinalizarEntrega chama registrarEntrega (linha 108) que agora persiste de verdade via shippingService.registrarEntrega (ver idx 205) — lacuna antiga do placeholder/texto em espanhol resolvida (grep não achou texto em espanhol)

### M15. Schema Zod específico para packing

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 3 de 5 funções de packing ainda usam GenericPayloadSchema (schema genérico, não específico)
  - As 2 que usam PackingActionSchema continuam sendo stubs de eco de 29 linhas, sem lógica real
  - packing-start usa tabela packings inexistente em migrations
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:777 PackingActionSchema continua existindo
  - packing-confirm/index.ts e packing-cancel/index.ts: 29 linhas cada (wc -l), ainda stubs que só ecoam v.data com success:true, usando PackingActionSchema (linha 4/11 em ambos) — idêntico à auditoria antiga
  - packing-start/index.ts, packing-repack/index.ts, packing-split/index.ts: continuam usando GenericPayloadSchema (grep confirma import/uso nas 3)

### M16. Schema Zod específico para shipping

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Funções shipping-label/manifest/cancel/pod/rate e track-shipment continuam com GenericPayloadSchema
  - create-shipment (com schema específico) continua sem chamador
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:120 ShippingQuoteSchema, :146 CreateShipmentSchema, :168 CarrierTrackSchema, :409 CarrierCancelSchema, :417 CarrierLabelSchema — linhas confirmadas no HEAD atual
  - shipping-label/index.ts:4, shipping-manifest/index.ts:5, shipping-cancel (schemas.ts GenericPayloadSchema), shipping-rate, track-shipment/index.ts:4 — todas continuam usando GenericPayloadSchema, não um schema shipping específico
  - create-shipment e calculate-shipping usam schema específico mas create-shipment continua sem chamador em src/ (confirmado idx 196)

### M17. Schema Zod packingFormSchema.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:114` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua código morto: nenhum formulário/tela importa packingFormSchema; não reexportado em index.ts
- **Evidência no HEAD:**
  - src/lib/schemas/packingFormSchema.ts existe (visto via ls, 1891 bytes)
  - grep -rn "packingFormSchema\|packingItemSchema\|packageSchema" src/ tests/: só ocorrências em src/lib/schemas/packingSchema.ts (packageSchema é de outro arquivo), nenhuma referência a packingFormSchema/packingItemSchema fora do próprio arquivo
  - src/lib/schemas/index.ts:14 reexporta só "./packingSchema", não "./packingFormSchema"

### M18. Schema Zod shipmentFormSchema.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:116` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua código morto; a tabela shipments que passou a existir não tem relação com este schema de formulário
- **Evidência no HEAD:**
  - src/lib/schemas/shipmentFormSchema.ts existe (1831 bytes)
  - grep -rn "shipmentFormSchema\|shipmentAddressSchema" src/ tests/: 0 ocorrências fora do próprio arquivo
  - src/lib/schemas/index.ts:12 reexporta só "./shipmentSchema"

### M19. Status de entrega `pendente`

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:439` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - romaneio_itens ainda não tem coluna status
  - Nenhuma rotina atualiza o status do item após a entrega — o badge nunca muda de 'pendente' na prática
- **Evidência no HEAD:**
  - supabase/migrations/20251216162229_9c79ef99-3503-4fdf-ad96-34eba3110e3a.sql:65-77 (CREATE TABLE romaneio_itens) continua sem coluna status; grep 'alter table.*romaneio_itens' + 'add column' em todas as migrations: só acha ENABLE ROW LEVEL SECURITY (linha 106), nenhuma coluna status adicionada
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:123 'const itemStatus = (item.status \|\| "pendente")' continua usando fallback fixo, porque romaneio_itens não tem a coluna
  - Apesar de registrarEntrega agora gravar de fato em comprovantes_entrega (idx 335), nenhuma escrita atualiza romaneio_itens.status — grep 'romaneio_itens' em shippingService.ts só aparece em getRomaneios (select), não em update de status por item

### M20. Status de entrega `recusado`

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:442` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Captura de motivo_recusa continua ausente no fluxo real de clique (finalizarEntrega chamado sem 'dados')
- **Evidência no HEAD:**
  - src/features/shipping/services/shippingService.ts:276-323 registrarEntrega agora grava de verdade em comprovantes_entrega (insert/update) e chama sincronizarEntregasRealizadas, não é mais stub
  - src/features/shipping/hooks/useRomaneios.ts:125-139 registrarEntrega chama shippingService.registrarEntrega de verdade (antes só mostrava toast)
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:136-155 botões Entregue/Recusado só aparecem com romaneio.status === 'em_transito' (:150 chama finalizarEntrega(item.id,'recusado'))

### M21. Status de entrega em_rota

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:440` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum fluxo do app grava/transiciona para em_rota — o mecanismo de persistência (registrarEntrega) já é real, mas nunca é chamado com esse status
  - state-machines.ts continua sem nenhum import fora de si mesmo
- **Evidência no HEAD:**
  - supabase/migrations/20251216162229_9c79ef99-3503-4fdf-ad96-34eba3110e3a.sql:22 CREATE TYPE status_entrega com 'em_rota'; src/integrations/supabase/types.ts:5671/5918 confirmam o enum
  - src/lib/state-machines.ts:46-51 ainda define transições com em_rota, mas grep -r 'state-machines' em src/ (excluindo o próprio arquivo) não retorna nenhum import — continua sem consumidor
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:136-155 — os únicos botões de entrega são 'Entregue' e 'Recusado' (passam direto para estado final), nenhum caminho de UI passa por 'em_rota'

### M22. Status de entrega parcial

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:443` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem ação de UI para marcar entrega de um item como 'parcial' — o backend (registrarEntrega) já suportaria, mas nada no front dispara esse valor
- **Evidência no HEAD:**
  - supabase/migrations/20251216162229_...sql:22 enum status_entrega com 'parcial' continua existindo
  - src/features/shipping/services/shippingService.ts:276-310 registrarEntrega aceita qualquer StatusEntrega (incluindo 'parcial') e persistiria de fato se chamado — mecanismo deixou de ser placeholder (ver idx 205)
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:136-155 — os únicos botões oferecidos são 'Entregue' e 'Recusado'; não há botão/ação de UI que envie status='parcial' para um item

### M23. Status de romaneio `cancelado`

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:433` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Filtro de status em Romaneios.tsx continua sem a opção 'cancelado'
- **Evidência no HEAD:**
  - src/features/shipping/services/shippingService.ts:236-274 cancelarRomaneio agora existe (valida status, bloqueia se 'entregue'/'cancelado', grava motivo em observacoes, update condicional)
  - src/features/shipping/hooks/useRomaneios.ts:81-92 cancelarRomaneioMutation chama shippingService.cancelarRomaneio
  - src/pages/Romaneios.tsx:553-561 DropdownMenuItem 'Cancelar Rota' abre o fluxo (setRomaneioCancelar) e :167 chama cancelarRomaneio(id, motivo) com captura de motivoCancelamento

### M24. Status de romaneio `entregue`

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:431` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Em /romaneios (Romaneios.tsx) não existe ação que marque o romaneio como entregue a nível de romaneio
  - 'Finalizar' em ShippingPage.tsx grava status 'entregue' direto, sem checar se todos os itens foram entregues
- **Evidência no HEAD:**
  - Cadeia rascunho→confirmado→em_transito agora alcançável pela UI (idx 339/340), o que torna 'entregue' alcançável também
  - src/features/shipping/pages/ShippingPage.tsx:342-365 aba 'em-rota' lista romaneios com status==='em_transito' e botão 'Finalizar' (:355-361) chama atualizarStatus(r.id,'entregue')
  - src/routes/wmsRoutes.tsx:288-292 rota /expedicao carrega ShippingPage; :278-282 rota /romaneios carrega src/pages/Romaneios.tsx

### M25. Status de romaneio `parcial`

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:432` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma ação na UI, edge function ou trigger define romaneio.status='parcial'
  - Filtro de status em Romaneios.tsx:382-386 continua sem a opção 'parcial'
- **Evidência no HEAD:**
  - grep por atualizarStatus(...,'parcial') e por "parcial" em src/features/shipping/** e src/pages/Romaneios.tsx: nenhuma chamada na UI define romaneio.status='parcial' (só StatusEntrega de item usa 'parcial', ex. src/lib/state-machines.ts:47, que é outra máquina de estado)
  - src/features/shipping/pages/ShippingPage.tsx:358 'Finalizar' só chama atualizarStatus(r.id,'entregue'), nunca 'parcial'
  - src/pages/Romaneios.tsx:382-386 filtro de status (SelectItem) lista só todos/rascunho/confirmado/em_transito/entregue — sem 'parcial'

### M26. Tabela comprovantes_entrega (Comprovantes de entrega)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:980` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Assinatura e foto nunca exibidas na UI (write-only)
  - finalizarEntrega no dialog não recebe/passa 'dados', então assinatura_url/foto_entrega_url/observacoes ficam sempre undefined no fluxo real
  - Sem GRANT explícito na migration da tabela
- **Evidência no HEAD:**
  - src/features/shipping/hooks/useRomaneios.ts:125-139 'registrarEntrega' deixou de ser stub: agora chama shippingService.registrarEntrega(romaneioId, itemId, status, dados) de fato
  - src/features/shipping/services/shippingService.ts:276-322 'registrarEntrega' grava/atualiza comprovantes_entrega (status, data_entrega, assinatura_url, foto_entrega_url, observacoes) e chama sincronizarEntregasRealizadas (:28-49), que recalcula romaneios.entregas_realizadas
  - src/pages/Romaneios.tsx:660-663 liga RomaneioDetalhesDialog.onFinalizarEntrega -> registrarEntrega(rid, iid, status) — fluxo ponta a ponta: clique em 'Entregue'/'Recusado' (src/components/romaneios/RomaneioDetalhesDialog.tsx:142,150) agora escreve de fato em comprovantes_entrega

### M27. cancel-order usa sales_orders inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:142` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem chamador em src/, outras edges, migrations ou e2e — função corrigida mas órfã
  - Sem withLogging()
- **Evidência no HEAD:**
  - supabase/functions/cancel-order/index.ts:15-20 comentário próprio: 'Antes operava em sales_orders, que não existe no banco de produção'
  - supabase/functions/cancel-order/index.ts:41-72 reescrito para operar em 'orders' (tabela real), respeitando transições de status (FINAIS = enviado/cancelado, linha 21)
  - supabase/functions/cancel-order/index.ts:25 usa CancelOrderSchema (Zod real); :25-27 exigirSessao (valida JWT, corrige o bypass de autorização); :86-88 try/catch

### M28. create-shipment usa shipments inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:149` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Tabela shipments existe mas com esquema incompatível com o insert de create-shipment: continua falhando em runtime por order_id/status/shipped_at não existirem como colunas
  - Sem chamador real em src/, migrations, outras edges ou e2e (só contract.test.ts do próprio diretório)
  - Sem withLogging()
  - Usa service_role sem validar JWT/sessão de quem chama
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-11 cria `public.shipments` (motivo declarado na linha 1-2: reabilitar carrier-track), com colunas id, tracking_number (UNIQUE), carrier, current_status, last_tracking_update, tracking_events, created_at, updated_at; :13-27 RLS + GRANT a authenticated — tabela deixou de ser inexistente
  - Commit da tabela: 5cdd8ec 'fix(qual01): rastreio real via carrier-track + codigo de onda sem colisao (#167)'
  - supabase/functions/create-shipment/index.ts:27-34 insert continua usando colunas order_id, status, shipped_at — nenhuma existe na tabela criada (ela tem current_status, não status; não tem order_id nem shipped_at) — o insert ainda falha em runtime por coluna inexistente

### M29. romaneio_itens legível por operador (intencional)

- **Fonte:** `.qa-report/execucao-final.md:29` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem policy para o papel 'operador'; leitura só para responsavel_id/admin/supervisor, como no commit 1412962
- **Evidência no HEAD:**
  - supabase/migrations/20260404161033_eefc2a75-1b2a-446c-90a1-dee10e84c4e8.sql:20-33 ainda é a última migration que toca a policy SELECT de romaneio_itens: admin OR supervisor OR romaneios.responsavel_id = auth.uid()
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54 inclui romaneio_itens só na lista de tabelas que ganham coluna tenant_id + policy RESTRICTIVE tenant_isolation; não cria policy por papel
  - grep -rn "has_role(._operador" supabase/migrations/_.sql: 0 ocorrências em todo o repo

### M30. shipping-label usa shipments inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:176` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Função ainda quebra em runtime: insere colunas que não existem na tabela shipments real
  - Sem withLogging()
  - Sem chamador (código morto)
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-12 criou public.shipments, mas só com colunas tracking_number/carrier/current_status/last_tracking_update/tracking_events/created_at/updated_at
  - supabase/functions/shipping-label/index.ts (lido integralmente): faz .from("shipments").insert({order_id, carrier_id, tracking_number, service_type, status, label_data, total_weight, total_volume}) — nenhuma dessas colunas (order_id, carrier_id, service_type, status, label_data, total_weight, total_volume) existe na tabela real; grep 'ALTER TABLE._shipments' em supabase/migrations/_.sql só retorna
  - supabase/functions/carrier-track/index.ts:76-97 é quem de fato bate com o schema novo (tracking_number, current_status, tracking_events) — confirma que a tabela foi criada para outro consumidor

### M31. shipping-manifest usa shipments, shipping_manifests inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:177` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - shipping_manifests continua inexistente; shipments real não tem as colunas/relações usadas
  - Sem withLogging()
  - Sem chamador (código morto)
- **Evidência no HEAD:**
  - supabase/functions/shipping-manifest/index.ts (lido integralmente): .from("shipments").select("_, order:orders(_,customer:customers(_)), carrier:carriers(_)") e .from("shipping_manifests").insert(...) — shipments real não tem essas relações/colunas e shipping_manifests não existe
  - grep -rln "shipping_manifests" supabase/migrations/*.sql: 0 arquivos (tabela nunca foi criada)
  - grep withLogging em shipping-manifest/index.ts: sem resultado
