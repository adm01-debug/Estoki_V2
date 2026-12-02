# Edge Functions que acessam tabela inexistente

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 70 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 56.

### V1. Persistência de plugins habilitados e tabela plugins_instalados inexistentes

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O registry promete persistência em localStorage no MVP e tabela plugins_instalados depois. Nada disso existe: o registro fica só em memória e nenhuma migration cria a tabela.
- **O que falta:**
  - Sem persistência real (nem localStorage nem tabela)
- **Evidência no HEAD:**
  - src/plugins/registry.ts:5-6 — comentário ainda promete localStorage/tabela 'plugins_instalados' futura; registry só guarda em Map em memória (sem localStorage real)
  - grep 'plugins_instalados' em todo o repo: só o comentário em src/plugins/registry.ts:6, nenhuma migration cria essa tabela

### V2. Rota TSP (nearest neighbor + 2-opt) existe só em edge sem chamador e grava tabela inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** picking-optimize e wave-optimize implementam o TSP, mas não são chamadas por src/. picking-optimize grava em picking_routes, que nenhuma migration cria. Na UI de ondas, 'rota' é um campo de texto livre.
- **O que falta:**
  - edge functions sem chamador em src/, outra edge ou migration com cron/pg_net
  - tabela picking_routes não existe em supabase/migrations/
- **Evidência no HEAD:**
  - supabase/functions/picking-optimize/index.ts:70-78 .from("picking_routes").insert(...)
  - supabase/functions/wave-optimize/index.ts:1-30 (mesmo padrão, usa optimizeRoute)
  - grep -rn "picking-optimize" src/ e grep -rn "wave-optimize" src/ → sem resultado (nenhum chamador)

### V3. carrier-label gera etiqueta com código fabricado, grava em tabela inexistente e devolve URL inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** tracking_code = prefixo + Date.now() + 'BR' (não vem da transportadora), insert em shipping_labels (não criada em migration nem em types.ts) e label_url '/api/labels/<id>/pdf' que não existe. Sem chamador e sem botão na UI.
- **O que falta:**
  - Tabela shipping_labels inexistente em migration
  - Código de rastreio não vem da transportadora
  - URL da etiqueta não existe
  - Sem chamador nem botão na UI
- **Evidência no HEAD:**
  - supabase/functions/carrier-label/index.ts:23: trackingCode = prefixo + Date.now() + 'BR'
  - supabase/functions/carrier-label/index.ts:26: .from('shipping_labels')
  - supabase/functions/carrier-label/index.ts:46: label_url '/api/labels/<id>/pdf'

### V4. cleanup-sessions limpa 5 tabelas inexistentes e loga em cron_logs inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** A limpeza agendada deleta de `user_sessions`, `temp_tokens`, `temp_files`, `cache_entries` e registra em `cron_logs`; nenhuma existe nas migrations. A função inteira não faz nada útil. Sem chamador nem cron no repo.
- **O que falta:**
  - Criar as 5 tabelas (ou remover a função) continua pendente
  - Sem agendamento (cron.schedule) e sem chamador
- **Evidência no HEAD:**
  - supabase/functions/cleanup-sessions/index.ts:34,49,58,67,74 — ainda usa `user_sessions`, `temp_tokens`, `temp_files`, `cache_entries`, `cron_logs`
  - grep -rl em supabase/migrations/*.sql por essas 5 tabelas: 0 ocorrências (nenhuma migration cria qualquer uma)
  - grep por 'cleanup-sessions' em src/, outras edge functions e migrations: nenhum chamador, nenhum cron.schedule

### V5. cleanup-sessions sem agendamento e só sobre tabelas inexistentes

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Limpa user_sessions, temp_tokens, temp_files, cache_entries e loga em cron_logs — nenhuma criada em migration. Sem disparo.
- **O que falta:**
  - As 5 tabelas continuam inexistentes no schema
  - Sem agendamento/chamador
- **Evidência no HEAD:**
  - supabase/functions/cleanup-sessions/index.ts:29-77 ainda referencia user_sessions, temp_tokens, temp_files, cache_entries e cron_logs
  - `grep -rln "CREATE TABLE.*\b<tabela>\b" supabase/migrations/*.sql` para as 5 tabelas → nenhuma criada em nenhuma migration
  - Nenhum caller/cron encontrado para cleanup-sessions

### V6. create-sales-order grava em sales_orders inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Insere pedido em `sales_orders`; não existe (schema tem `orders`/`order_items`). Pedido de venda via esta função nunca é criado. Sem chamador no repo.
- **O que falta:**
  - Reapontar para `orders`/`order_items` continua pendente
  - Sem chamador na UI
- **Evidência no HEAD:**
  - supabase/functions/create-sales-order/index.ts:24 — ainda `.from("sales_orders")`
  - grep -rn 'sales_orders' em supabase/migrations/*.sql: nenhuma ocorrência
  - git log -- supabase/functions/create-sales-order/index.ts: só o bump de dependência 52b02f6, nada tocou a lógica

### V7. edi-process grava em edi_documents inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Processamento EDI persiste em `edi_documents`, tabela sem migration; documentos EDI processados não ficam registrados. Sem chamador no repo.
- **O que falta:**
  - Tabela edi_documents continua inexistente
  - Sem chamador na UI
- **Evidência no HEAD:**
  - supabase/functions/edi-process/index.ts:64 — ainda `.from("edi_documents")`, :78 `if (error) throw error;`
  - grep -rl 'edi_documents' em supabase/migrations/*.sql: nenhuma ocorrência
  - git log -- supabase/functions/edi-process/index.ts: só o bump 52b02f6

### V8. edi-process grava em edi_documents, tabela inexistente; parser EDI básico

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Parser genérico separa por [+:~] e insere em edi_documents, que não existe em migrations/types.ts; sem Zod no body; sem chamador.
- **O que falta:**
  - Tabela edi_documents não existe
  - Zod importado e nunca chamado
  - Sem chamador em src
- **Evidência no HEAD:**
  - supabase/functions/edi-process/index.ts:26 const edi: EDIDocument = await req.json() — sem validateInput (GenericPayloadSchema importado na linha 5 mas nunca chamado)
  - supabase/functions/edi-process/index.ts:35 // Parser básico de EDI (split por [+:~])
  - supabase/functions/edi-process/index.ts:64 .from('edi_documents')

### V9. generate-pick-list lê location_stock inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Geração de lista de picking consulta saldo em `location_stock`, tabela sem migration (saldo real está em `posicoes_estoque`/`estoque_posicao`). Nenhuma lista é gerada. Sem chamador no repo.
- **O que falta:**
  - Tabela location_stock continua inexistente (saldo real está em posicoes_estoque/estoque_posicao)
  - Insert em pick_orders com colunas items/strategy ainda não confirmado contra o schema real
  - Sem chamador na UI
- **Evidência no HEAD:**
  - supabase/functions/generate-pick-list/index.ts:26 — ainda `.from("location_stock")`
  - grep -n 'location_stock' em supabase/migrations/*.sql: 0 ocorrências (tabela não criada)
  - pick_orders já existe desde antes (supabase/migrations/20260522135907_...sql:105), isso não mudou

### V10. inventory-reserve grava em inventory_reservations inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Reserva de estoque insere em `inventory_reservations`; a tabela real é `stock_reservations`. Reserva por esta função falha. Sem chamador no repo.
- **O que falta:**
  - Reapontar o insert para `stock_reservations` (ou criar `inventory_reservations` com GRANT+RLS)
  - Remover o `success:true` que mascara falha do insert
  - Nenhum chamador real no front/outra function/migration com cron
- **Evidência no HEAD:**
  - supabase/functions/inventory-reserve/index.ts:28-37 — ainda insere em `.from("inventory_reservations")`, encadeado com `.catch(console.error)` e sempre retorna `success:true` (linha 40) mesmo se o insert falhar
  - busca `CREATE TABLE ... inventory_reservations` em supabase/migrations/*.sql — nenhum resultado
  - tabela real `stock_reservations` continua existindo (supabase/migrations/20240118_stock_reservations.sql) e não é usada pela função

### V11. invoice-generate grava em invoices inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Fatura gerada é inserida em `invoices`, tabela sem migration; faturas não são persistidas. Sem chamador.
- **O que falta:**
  - Migration `invoices` com GRANT+RLS
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/invoice-generate/index.ts:45 — ainda `.from("invoices")`
  - busca `CREATE TABLE ... invoices` em supabase/migrations/*.sql — nenhum resultado
  - busca por `invoice-generate` em src/ e supabase/functions/ (fora da própria função) — nenhum chamador

### V12. merge-pdfs grava em merged_documents inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Após mesclar PDFs registra em `merged_documents`, tabela sem migration; o registro falha. Sem chamador.
- **O que falta:**
  - Migration `merged_documents` com GRANT+RLS (ou remover o registro)
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/merge-pdfs/index.ts:58 — ainda `await supabase.from("merged_documents").insert({`
  - busca `merged_documents` em supabase/migrations/*.sql — nenhum resultado
  - busca por `merge-pdfs` em src/ e supabase/functions/ (fora da própria função) — nenhum chamador

### V13. nfe-process grava em nfe inexistente (tabela real é nfe_documents)

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Processamento de NF-e insere em `nfe`; a migration criada para o fluxo de NF-e é `nfe_documents` (+ `nfe_items`). A função nunca persiste a nota. Sem chamador.
- **O que falta:**
  - Reapontar para `nfe_documents`
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/nfe-process/index.ts:64 — ainda `.from("nfe")`
  - tabelas reais `nfe_documents`/`nfe_items` continuam sendo as únicas criadas (confirmadas também em supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54, que lista `nfe_documents` no RLS mas não `nfe`)
  - busca por `nfe-process` em src/ e supabase/functions/ (fora da própria função) — nenhum chamador

### V14. nfe-process grava em tabela `nfe` inexistente; nfe-validate duplica a validação do cliente; ambas sem chamador

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** nfe-process insere em public.nfe (não criada em migration nem em types.ts; a real é nfe_documents). nfe-validate valida chave e DV no servidor, mas a UI usa validateNFeXML local.
- **O que falta:**
  - nfe-process continua apontando para public.nfe, que não existe
  - nfe-validate continua sem chamador; a UI valida só no cliente
- **Evidência no HEAD:**
  - supabase/functions/nfe-process/index.ts:64 - .from("nfe")
  - grep -E 'create table ... nfe\b' em supabase/migrations: zero; 0 entradas 'nfe: {' em src/integrations/supabase/types.ts (a tabela real é nfe_documents)
  - supabase/functions/nfe-validate/index.ts:24-49 - valida a chave de 44 dígitos e o DV no servidor

### V15. packing-start grava em packings inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Início de embalagem insere em `packings`, tabela sem migration; o processo de packing não é registrado. Sem chamador.
- **O que falta:**
  - Migration `packings` com GRANT+RLS
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/packing-start/index.ts:36 — ainda `.from("packings")`
  - busca `packings` em supabase/migrations/*.sql — nenhum resultado
  - busca por `packing-start` em src/ e supabase/functions/ (fora da própria função) — nenhum chamador

### V16. payment-create grava em payments inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Criação de pagamento insere em `payments`, tabela sem migration; o pagamento não é persistido. Sem chamador.
- **O que falta:**
  - Migration `payments` com GRANT+RLS
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/payment-create/index.ts:40 — ainda `.from("payments")`
  - busca `CREATE TABLE ... public.payments` em supabase/migrations/*.sql — nenhum resultado
  - busca por `payment-create` em src/ e supabase/functions/ (fora da própria função) — nenhum chamador

### V17. picking-assign lê public.users e opera em pick_lists, ambas inexistentes

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Busca pickers em `users` (só existe `auth.users`, não exposto no schema public — o repo usa `profiles`/`user_roles`) e atribui em `pick_lists` (3 pontos), tabela sem migration (existe `pick_orders`). Atribuição automática de picking não funciona. Sem chamador.
- **O que falta:**
  - Reapontar para `profiles`+`user_roles` e `pick_orders`
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/picking-assign/index.ts:24 — ainda `.from("users")` com `.eq("role","picker")`
  - supabase/functions/picking-assign/index.ts:42,56,85 — ainda `.from("pick_lists")` (3 pontos)
  - busca `pick_lists` em supabase/migrations/*.sql — nenhum resultado; `pick_orders` continua sendo a tabela real (20260522135907_...sql)

### V18. shipping-manifest usa shipments e shipping_manifests inexistentes

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Manifesto de embarque lê `shipments`, insere em `shipping_manifests` e atualiza `shipments`; nenhuma existe (domínio real: `romaneios`/`romaneio_itens`). Manifesto nunca é gerado. Sem chamador.
- **O que falta:**
  - Migration `shipping_manifests`
  - Reapontar `shipments` para o schema real ou usar `romaneios`/`romaneio_itens`
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/shipping-manifest/index.ts:31,52,72 (inalterado) — lê `shipments`, insere em `shipping_manifests`, atualiza `shipments` com `manifest_id/status`
  - `shipping_manifests`: grep -rn "CREATE TABLE[^;]_\bshipping_manifests\b" supabase/migrations/_.sql — 0 resultados (continua inexistente)
  - `shipments` passou a existir via supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql, mas sem as colunas `manifest_id/status/total_weight/total_volume` que esta função tenta atualizar (schema é o do `carrier-track`)

### V19. transfer-stock usa location_stock (5 pontos) e stock_transfers inexistentes

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Transferência entre endereços lê/atualiza `location_stock` em 5 pontos e registra em `stock_transfers`; nenhuma existe (há RPC `transferir_estoque` e tabela `posicoes_estoque`). Transferência por esta função nunca ocorre. Sem chamador.
- **O que falta:**
  - Usar RPC `transferir_estoque` (como `inventory-transfer`) e `stock_movements`/`estoque_posicao`
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/transfer-stock/index.ts:17,25,29,36,41 — `.from("location_stock")` (5 pontos); linha 45 — `.from("stock_transfers")`, tudo confirmado igual no HEAD
  - grep -rn "CREATE TABLE[^;]_\blocation_stock\b\\|CREATE TABLE[^;]_\bstock_transfers\b" supabase/migrations/*.sql — 0 resultados
  - git log --oneline -- supabase/functions/transfer-stock/index.ts (desde 2026-11-20) — vazio

### V20. wave-planning grava em picking_waves inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Planejamento de ondas insere em `picking_waves`; a tabela real é `ondas_separacao`. Onda nunca é criada. Sem chamador.
- **O que falta:**
  - Reapontar para `ondas_separacao`
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/wave-planning/index.ts:96 — `.from("picking_waves")`, confirmado igual no HEAD
  - grep -rn "CREATE TABLE[^;]_\bpicking_waves\b" supabase/migrations/_.sql — 0 resultados (existe `ondas_separacao`)
  - git log --oneline -- supabase/functions/wave-planning/index.ts (desde 2026-11-20) — vazio

### V21. wave-release usa picking_waves, pick_lists e pick_list_items inexistentes

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Liberação de onda lê `picking_waves`, cria `pick_lists`/`pick_list_items` e atualiza `picking_waves`; nenhuma existe (reais: `ondas_separacao`, `pick_orders`, `eventos_picking`). Liberação de onda inoperante. Sem chamador.
- **O que falta:**
  - Reapontar para `ondas_separacao`/`pick_orders`
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/wave-release/index.ts:30,93 — `.from("picking_waves")`; linha 72 — `.from("pick_lists")`; linha 84 — `.from("pick_list_items")`, todas confirmadas iguais no HEAD
  - grep -rn "CREATE TABLE[^;]_\b(picking_waves\|pick_lists\|pick_list_items)\b" supabase/migrations/_.sql — 0 resultados
  - git log --oneline -- supabase/functions/wave-release/index.ts (desde 2026-11-20) — vazio

### V22. Buckets backups, files e images usados por edges/serviço mas nunca criados

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A única criação de bucket em migrations é triagem-fotos. backup-database e backupService usam 'backups'; upload-file/delete-file usam 'files'; upload-image usa 'images'. backupService não é importado por nenhuma tela (só reexport em services/index.ts).
- **O que falta:**
  - backup-database (bucket 'backups') e upload-file/delete-file (bucket 'files') continuam gravando em buckets inexistentes, sem checagem de erro no primeiro caso
- **Evidência no HEAD:**
  - grep 'INSERT INTO storage.buckets' supabase/migrations/*.sql: único resultado é triagem-fotos (20251220143942_...sql:2) — backups/files/images continuam sem CREATE
  - supabase/functions/upload-image/index.ts:8-13 comentário 'Antes escrevia no bucket images, que não existe; a app usa triagem-fotos' + BUCKETS = new Set(["triagem-fotos","backups"]) com default triagem-fotos — CORRIGIDO para usar bucket existente por padrão
  - supabase/functions/backup-database/index.ts:38-39 await supabase.storage.from("backups").upload(...) sem checar erro — bucket 'backups' continua inexistente, falha é ignorada silenciosamente

### V23. Edge functions consultam dezenas de tabelas que não existem em nenhuma migration nem em types.ts

- **Hoje (37217c6):** **PARCIAL** · confiança media
- **Problema:** Exemplos (primeira ocorrência de cada): stock_balances, sales_orders, shipments, invoices, payments, pix_payments, boletos, lots, lot_tracking, pick_lists, picking_waves, suppliers, categories, users, sessions, user_sessions, cron_logs, activity_logs, ai_logs, stock_alerts, stock_transfers, location_stock, nfe, edi_documents, ajustes_inventario, alerts, cache_entries. São 43 nomes no total.
- **O que falta:**
  - Não reverifiquei todos os ~43 nomes do achado original (lista completa vem de docs/agentes/edge-functions.md, fora do escopo desta checagem).
- **Evidência no HEAD:**
  - Verifiquei 26 dos ~43 nomes citados no achado original via grep 'CREATE TABLE.*<nome>' em todas as migrations
  - 3 passaram a existir: supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql cria suppliers e stock_alerts (commit 79577c0, #138); supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql cria shipments (commit 5cdd8ec, #167)
  - Os outros 23 verificados (stock_balances, sales_orders, invoices, payments, pix_payments, boletos, lots, lot_tracking, pick_lists, picking_waves, categories, users, sessions, user_sessions, cron_logs, activity_logs, ai_logs, stock_transfers, location_stock, nfe, edi_documents, ajustes_inventario, alerts, cache_entries) continuam sem CREATE TABLE em supabase/migrations

### V24. Edges de expedição gravam em shipments e shipping_manifests, tabelas inexistentes

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** create-shipment, shipping-label, shipping-manifest e carrier-track usam shipments; shipping-manifest também shipping_manifests. Nenhuma das duas é criada em migrations nem aparece em src/integrations/supabase/types.ts (o domínio real usa romaneios).
- **O que falta:**
  - shipments existe agora (migration 20261121201000) mas com esquema minimalista incompatível com estas 3 funções — inserts falharão em runtime por coluna inexistente
  - shipping_manifests e carriers continuam sem migration
  - Nenhuma das 3 funções tem chamador em src
- **Evidência no HEAD:**
  - supabase/functions/create-shipment/index.ts:28-35 insert em shipments com colunas order_id/status/shipped_at — nenhuma dessas existe no schema real (types.ts:4714-4724: carrier, current_status, id, last_tracking_update, tenant_id, tracking_events, tracking_number)
  - supabase/functions/shipping-label/index.ts:60-70 insert em shipments com carrier_id/service_type/label_data/total_weight/total_volume — também não existem na tabela
  - supabase/functions/shipping-manifest/index.ts:31 .from('shipments').select('_, ... carrier:carriers(_)') e linha 52 .from('shipping_manifests').insert(...) — tabela 'carriers' não existe em types.ts e 'shipping_manifests' não existe em nenhuma migration

### V25. Geradores de alertas de negócio gravam em 'alerts' (inexistente); tela lê alertas_historico

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** alert-stock-low, alert-expiration e alert-pending-orders inserem em 'alerts' e leem products/location_stock, tabelas sem migration. Não têm chamador nem agendamento. /alertas lê alertas_historico, que só recebe alertas de banco (wal/rollback) e de divergência de fornecedor; alertas de estoque mínimo e vencimento não chegam à tela.
- **O que falta:**
  - alert-stock-low e alert-pending-orders continuam gravando em stock_alerts (tabela que a tela /alertas não lê) e sem cron/chamador
- **Evidência no HEAD:**
  - supabase/functions/alert-expiration/index.ts — reescrita: lê public.lotes (schema PT) e grava em public.alertas_historico (linhas finais do arquivo); tem cron.schedule 'alert-expiration-daily' em supabase/migrations/20261121130000_AUTO01_alert-expiration-cron.sql e reafirmado em 20261126090000/20261126120000/20261126190000
  - supabase/functions/stock-alert/index.ts — função nova/separada que lê produtos+estoque_posicao, respeita alertas_config e grava em alertas_historico (tabela lida pela tela), com cron 'stock-alert-daily' (20261126190000_PERF_cron_timeout_pgnet.sql:87-119) e presente no PADRAO de deploy (.github/workflows/deploy-functions.yml:75)
  - supabase/functions/alert-stock-low/index.ts:41 — ainda grava em public.stock_alerts (tabela que existe desde supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql), mas /alertas (src/pages/AlertasInteligentes.tsx:56-59) só lê alertas_historico — alert-stock-low continua sem ser lido pela tela

### V26. Motor de alertas desconectado: alert-* gravam em `alerts` (inexistente), a UI lê alertas_historico e nada avalia alertas_config

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A tela /alertas lista alertas_historico e permite editar limites em alertas_config. alert-stock-low, alert-expiration e alert-pending-orders gravam na tabela `alerts`, que não existe em migration nem em types.ts, e alert-expiration lê location_stock, também inexistente. Nenhuma edge ou função SQL lê alertas_config para gerar alerta: só policies, seed e import/export. Nenhum agendamento chama as alert-*. A configuração que o usuário edita não dispara nada.
- **O que falta:**
  - alert-stock-low e alert-pending-orders gravam em stock_alerts, mas /alertas lê alertas_historico; o comentário em alert-stock-low/index.ts:12 está incorreto
  - alert-stock-low e alert-pending-orders não têm chamador nem cron agendado
  - alert-stock-low grava type='stock_low'/status='active', divergindo do schema documentado (low_stock\|out_of_stock, default 'open')
  - alert-expiration não lê threshold_dias de alertas_config: usa days_threshold do body do cron (default 30)
  - Tipos posicao_ociosa, gargalo_triagem e item_sem_movimentacao de alertas_config não são avaliados por nenhuma edge
  - Não verificado se os jobs estão de fato ativos em produção (cron.job) e se o segredo cron_secret existe no vault
- **Evidência no HEAD:**
  - src/routes/analyticsRoutes.tsx:57 -> src/pages/AlertasInteligentes.tsx:59 (lê alertas_historico) e :95/:102 (lê e grava alertas_config)
  - supabase/functions/stock-alert/index.ts:33-37 - lê alertas_config e monta os alertas com montarAlertas (supabase/functions/_shared/alertas.ts:46-56: regraAtiva/severidadeDe); grava em alertas_historico em :57
  - supabase/functions/alert-expiration/index.ts:44 (lê lotes, não mais location_stock) e :116 (grava em alertas_historico)

### V27. PIX: payload gerado localmente com chave padrão hardcoded e tabela pix_payments inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** pix-generate monta BR Code estático (não há PSP nem confirmação de pagamento); se PIX_KEY/MERCHANT_NAME faltarem usa 'estoki@empresa.com.br'/'ESTOKI WMS'; cidade fixa 'SAO PAULO'; insere em pix_payments, que não existe. Publicada na OpenAPI.
- **O que falta:**
  - Tabela pix_payments não existe
  - Nenhum código em src chama pix-generate
  - Sem PSP real nem confirmação de pagamento
- **Evidência no HEAD:**
  - supabase/functions/pix-generate/index.ts:69 Deno.env.get('PIX_KEY') \|\| 'estoki@empresa.com.br'
  - supabase/functions/pix-generate/index.ts:70 MERCHANT_NAME \|\| 'ESTOKI WMS'
  - supabase/functions/pix-generate/index.ts:26 formatField('60','SAO PAULO') cidade fixa

### V28. Services mortos apontam para tabelas que não existem (categorys, customers, lots, suppliers, warehouses, location_stock)

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** categoryService usa 'categorys', customerService 'customers', lotService 'lots', supplierService 'suppliers', warehouseService 'warehouses' e stockService 'location_stock' — nenhuma tem CREATE TABLE em supabase/migrations (as reais são categorias, clientes, lotes, armazens). Todos via (supabase.from as any) para fugir do tipo. Se forem ligados à UI, quebram.
- **O que falta:**
  - 5 dos 6 alvos (categorys, customers, lots, warehouses, location_stock) continuam apontando para tabelas inexistentes
  - supplierService.ts só é importado por src/services/index.ts (barrel), que por sua vez não tem nenhum importador real em src/ — a tabela suppliers nova existir não ligou o service à UI; foi criada para o fluxo reorder-check/EST01, não para o CRUD de supplierService
- **Evidência no HEAD:**
  - src/services/categoryService.ts:4,12,20,28,37 ainda usa (supabase.from as any)("categorys") — tabela "categorys" não existe (a real é "categorias", supabase/migrations/20260520120000_create_cadastros_tables.sql:2)
  - src/services/customerService.ts:4,12,20,28,37 ainda usa "customers" — tabela não existe (a real é "clientes", mesmo arquivo:56)
  - src/services/lotService.ts:5,10,15,20,25 ainda usa from("lots") — não existe CREATE TABLE lots em supabase/migrations

### V29. adjust-inventory grava em tabela inexistente ajustes_inventario

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A função registra o ajuste em `ajustes_inventario`, mas nenhuma migration cria essa tabela (existe `ajustes_estoque`). Em produção o INSERT retorna erro PostgREST e o ajuste nunca é persistido. Sem chamador no repo (base_fatos: src 0).
- **O que falta:**
  - Trocar o INSERT para a tabela real (`ajustes_estoque`) ou criar `ajustes_inventario` com GRANT+RLS
  - Adicionar chamador (UI, cron ou outra edge)
- **Evidência no HEAD:**
  - supabase/functions/adjust-inventory/index.ts:67 ainda faz `.from("ajustes_inventario")`
  - grep -rln 'ajustes_inventario' supabase/migrations/*.sql retorna vazio — tabela continua inexistente (só existe `ajustes_estoque`)
  - grep -rln 'adjust-inventory' em src/ e supabase/migrations/ (excluindo a própria função) retorna vazio — ainda sem chamador

### V30. ai-classification grava log em ai_logs inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Após classificar, a função insere em `ai_logs`; a tabela não existe em nenhuma migration, então o log de IA falha silenciosamente/erro 500. Sem chamador no repo.
- **O que falta:**
  - Criar tabela `ai_logs` com GRANT+RLS, ou remover o insert de log morto
  - Adicionar chamador
- **Evidência no HEAD:**
  - supabase/functions/ai-classification/index.ts:107 ainda faz `.from("ai_logs")`
  - grep -rln 'CREATE TABLE._ai_logs' supabase/migrations/_.sql retorna vazio
  - git log --oneline -- supabase/functions/ai-classification/index.ts só mostra o bump de dependência (#56), sem fix de schema

### V31. alert-pending-orders grava em alerts inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Insere alertas de pedidos pendentes em `alerts`, tabela que não existe nas migrations; o alerta nunca é persistido. Sem chamador no repo.
- **O que falta:**
  - Nenhuma UI, edge ou cron.schedule invoca alert-pending-orders — função corrigida mas não é disparada em produção
- **Evidência no HEAD:**
  - supabase/functions/alert-pending-orders/index.ts:36,64 agora lê `orders` e grava em `stock_alerts` (comentário no próprio arquivo: 'Antes consultava orders com join em customers e gravava em alerts... Agora usa orders -> grava em stock_alerts')
  - `stock_alerts` existe e tem RLS+GRANT em supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql (CREATE TABLE ... stock_alerts; ALTER TABLE ... ENABLE ROW LEVEL SECURITY; GRANT SELECT ... TO authenticated)
  - Função já tem validação Zod (AlertPendingOrdersSchema) e try/catch (erroInterno)

### V32. alert-pending-orders sem agendamento e com join em tabela inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Embed customer:customers(name) falha (customers não existe) e o erro é descartado; grava em alerts (inexistente). Sem disparo.
- **O que falta:**
  - sem cron.schedule e sem chamador no frontend — continua 'sem chamador = parcial'
- **Evidência no HEAD:**
  - supabase/functions/alert-pending-orders/index.ts:9-14 (comentário explica a troca), :35-39 lê `orders` com colunas reais `codigo`/`cliente_nome` (sem embed em customers), :64 grava em `stock_alerts`
  - CREATE TABLE public.orders: supabase/migrations/20260512180116_3205b2c7-9a11-48f3-b9b2-e5ed6a3ae7b9.sql:10; CREATE TABLE public.stock_alerts: supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:46 — ambas existem
  - git log --follow alert-pending-orders/index.ts → commit 37217c6 'fix(edges): conecta 6 funcoes as tabelas reais de producao (#368)'

### V33. alert-stock-low grava em alerts inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Alerta de estoque baixo insere em `alerts`, tabela inexistente; nenhum alerta de estoque baixo gerado por esta função chega ao usuário. Sem chamador no repo.
- **O que falta:**
  - Nenhum chamador/cron invoca alert-stock-low automaticamente nem pela UI
- **Evidência no HEAD:**
  - supabase/functions/alert-stock-low/index.ts:22,59,91 agora lê `estoque_posicao`+`produtos` e grava em `stock_alerts` (comentário no arquivo confirma a troca de `products`/`location_stock`/`alerts` para as tabelas reais)
  - `stock_alerts` com GRANT+RLS em supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql
  - Validação Zod (AlertStockLowSchema) + try/catch (erroInterno) presentes

### V34. alert-stock-low sem agendamento e sobre schema inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Filtra products.active e embute location_stock (coluna/tabela inexistentes) e grava em alerts (inexistente). Sem disparo.
- **O que falta:**
  - sem cron.schedule e sem chamador de UI
- **Evidência no HEAD:**
  - supabase/functions/alert-stock-low/index.ts:9-14 (comentário explica a troca), :17-35 pagina `estoque_posicao` (produto_id, quantidade) em vez de location_stock, :57-63 lê `produtos` real, :91 grava em `stock_alerts`
  - CREATE TABLE public.produtos: supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:56; CREATE TABLE public.estoque_posicao: mesma migration:96; CREATE TABLE public.stock_alerts: supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:46
  - git log --follow alert-stock-low/index.ts → commit 37217c6 'fix(edges): conecta 6 funcoes as tabelas reais de producao (#368)'

### V35. batch-import consulta categories, units_of_measure, suppliers e receiving_documents inexistentes

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A importação em lote resolve categorias/unidades/fornecedores e cria documento de recebimento em 4 tabelas que não existem (o repo tem `categorias`, `recebimentos`, `receivings`, mas não `categories`, `units_of_measure`, `suppliers`, `receiving_documents`). Importação de produtos e recebimentos via esta função falha. Sem chamador no repo.
- **O que falta:**
  - `categories`, `units_of_measure`, `receiving_documents` continuam sem tabela real (mesmo com `suppliers` já existindo por outro motivo, o lookup de categories/units ainda falha e o insert em receiving_documents ainda quebra)
  - Adicionar chamador
- **Evidência no HEAD:**
  - supabase/functions/batch-import/index.ts:115,116,207,218 ainda fazem `.from("categories")`, `.from("units_of_measure")`, `.from("suppliers")`, `.from("receiving_documents")`
  - `suppliers` passou a existir (criada em supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql), mas `categories`, `units_of_measure` e `receiving_documents` continuam sem CREATE TABLE em nenhuma migration (grep -rln não retorna nada para os três)
  - git log --oneline -- supabase/functions/batch-import/index.ts só mostra o bump de dependência (#56) — nenhum fix aplicado ao arquivo desde o commit antigo

### V36. boleto-generate grava em boletos inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Gera boleto e persiste em `boletos`; tabela não existe em nenhuma migration — o boleto é devolvido na resposta mas nunca armazenado. Sem chamador no repo.
- **O que falta:**
  - Criar tabela `boletos` com GRANT+RLS ou redirecionar para persistência real
  - Adicionar chamador
- **Evidência no HEAD:**
  - supabase/functions/boleto-generate/index.ts:65 ainda faz `.from("boletos")`
  - grep -rln 'CREATE TABLE._boletos' supabase/migrations/_.sql retorna vazio — tabela continua inexistente
  - git log --oneline -- supabase/functions/boleto-generate/index.ts só mostra o bump de dependência (#56)

### V37. bulk-delete aceita tabela produtos_precos inexistente na whitelist

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A whitelist compartilhada `BulkTableEnum` (usada via `createBulkHandler`) permite `produtos_precos`, tabela que nenhuma migration cria; chamada com ela passa na validação Zod e falha no banco (service_role, sem RLS). Sem chamador no repo.
- **O que falta:**
  - Tabela produtos_precos continua na whitelist sem existir no banco; chamada com essa tabela ainda falharia no service_role
  - Função ainda sem nenhum chamador no repositório
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:241 — "produtos_precos" ainda dentro de BulkTableEnum (lido no HEAD 37217c6)
  - supabase/functions/bulk-delete/index.ts:8 — .from(table).delete(...).in("id", ids) sem checagem extra de tabela
  - grep -rln produtos_precos supabase/migrations/ src/ → vazio: nenhum CREATE TABLE produtos_precos existe

### V38. bulk-insert aceita tabela produtos_precos inexistente na whitelist

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Mesmo `BulkTableEnum` com `produtos_precos`; insert em massa nessa tabela falha após passar na validação. Sem chamador.
- **O que falta:**
  - produtos_precos não existe no banco; insert nessa tabela falha após passar a validação Zod
  - Sem chamador
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:241 — "produtos_precos" ainda no enum
  - supabase/functions/bulk-insert/index.ts:6 — const { data, error } = await supabase.from(table).insert(records).select();
  - grep -rln produtos_precos supabase/migrations/ → vazio

### V39. bulk-update aceita tabela produtos_precos inexistente na whitelist

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Mesmo `BulkTableEnum` com `produtos_precos`; update em massa nessa tabela falha. Sem chamador.
- **O que falta:**
  - produtos_precos não existe no banco
  - Falha continua silenciosa: função devolve {updated:0} com HTTP 200 em vez de erro
  - Sem chamador
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:241 — "produtos_precos" ainda no enum
  - supabase/functions/bulk-update/index.ts:12 — const { error } = await supabase.from(table).update(record).match(match); return !error; (mesmo padrão de antes)
  - bulk-update/index.ts: outcomes.filter(Boolean).length — ainda retorna sucesso com updated:0 em vez de erro quando toda linha falha

### V40. bulk-upsert aceita tabela produtos_precos inexistente na whitelist

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Mesmo `BulkTableEnum` com `produtos_precos`; upsert em massa nessa tabela falha. Sem chamador.
- **O que falta:**
  - produtos_precos não existe no banco
  - Sem chamador
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:241 — "produtos_precos" ainda no enum (mesmo arquivo usado por delete/insert/update/upsert)
  - supabase/functions/bulk-upsert/index.ts:7 — .from(table).upsert(records, {...}).select()
  - grep -rln produtos_precos supabase/migrations/ src/ → vazio: tabela não existe em nenhum lugar do repo (nem em types gerados)

### V41. cancel-order opera em sales_orders inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Busca e atualiza o pedido em `sales_orders`; a tabela real é `orders`. Cancelamento de pedido por esta função sempre falha. Sem chamador no repo.
- **O que falta:**
  - Sem chamador: função corrigida mas não integrada a nenhum fluxo real (UI, edge ou cron)
- **Evidência no HEAD:**
  - supabase/functions/cancel-order/index.ts:42,63 agora usa `.from("orders")` (tabela real) em vez de `sales_orders`; comentário no arquivo confirma a troca e respeita o fluxo de status do kanban (FINAIS = enviado/cancelado)
  - `orders` existe no schema real (referenciada também por alert-pending-orders e em todo o domínio de pedidos)
  - Validação Zod (CancelOrderSchema) + try/catch (erroInterno) presentes

### V42. carrier-label grava em shipping_labels inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Etiqueta de transportadora é inserida em `shipping_labels`, tabela sem migration; a etiqueta não fica registrada. Sem chamador no repo.
- **O que falta:**
  - Criar tabela `shipping_labels` com GRANT+RLS, ou gravar em tabela real de romaneios/rastreamento
  - Adicionar chamador
- **Evidência no HEAD:**
  - supabase/functions/carrier-label/index.ts:26 ainda faz `.from("shipping_labels")`
  - grep -rln 'CREATE TABLE._shipping_labels' supabase/migrations/_.sql retorna vazio — tabela continua inexistente
  - git log --oneline -- supabase/functions/carrier-label/index.ts só mostra o bump de dependência (#56), não foi um dos 6 corrigidos em 37217c6

### V43. carrier-label grava em shipping_labels, tabela inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** carrier-label insere em shipping_labels, que não é criada em nenhuma migration nem existe em types.ts.
- **O que falta:**
  - Migration da tabela shipping_labels com GRANT/RLS/POLICY (não criada nos 224 commits desde o achado original)
  - Geração real de etiqueta pela transportadora
- **Evidência no HEAD:**
  - supabase/functions/carrier-label/index.ts:25-33 .from('shipping_labels').insert({...})
  - grep -rln 'shipping_labels' supabase/migrations: nenhum resultado
  - grep -n 'shipping_labels:' src/integrations/supabase/types.ts: nenhum resultado

### V44. carrier-track atualiza shipments inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Rastreio de transportadora grava status em `shipments`; não há `CREATE TABLE shipments` em nenhuma migration (o domínio real usa `romaneios`/`rastreamento_historico`). Status de rastreio nunca é persistido.
- **O que falta:**
  - Persistência real quebrada: update usa coluna `status`, que não existe em `shipments` (só existe `current_status`) — toda chamada falha silenciosamente e nunca grava o rastreio no banco
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql cria `CREATE TABLE IF NOT EXISTS public.shipments` com `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`, 3 `CREATE POLICY` (select/insert/update para authenticated) e `GRANT SELECT, INSERT, UPDATE, DELETE ... TO authenticated` — comentário da migration diz 'reabilita carrier-track (BANCO-01 removeu deploy por tabela inexistente)'
  - supabase/functions/carrier-track/index.ts:80 continua fazendo `.from("shipments")`, agora apontando para tabela real
  - Tem chamador real: src/pages/IntegracaoTransportadoras.tsx:98 invoca `supabase.functions.invoke("carrier-track", ...)`
- **Contestação adversarial mudou o status:** A migration supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-11 cria `shipments` com RLS/policies/GRANT, e src/pages/IntegracaoTransportadoras.tsx:98 chama `supabase.functions.invoke("carrier-track", ...)` de fato — isso está correto. Porém supabase/functions/carrier-track/index.ts:81-86 faz `.from("shipments").update({ status: currentStatus, ... })`, e a coluna real da tabe

### V45. create-lot grava em lots inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Criação de lote insere em `lots`; a tabela real é `lotes`. Toda criação por esta função falha. Sem chamador no repo.
- **O que falta:**
  - Sem chamador de UI real: só existe teste estático (src/lib/**tests**/create-lot-tabela-real.test.ts) que lê o código-fonte
- **Evidência no HEAD:**
  - supabase/functions/create-lot/index.ts:44 — agora grava em `lotes` (não mais `lots`), com colunas mapeadas: numero_lote, produto_id, quantidade_inicial, quantidade_atual, fornecedor, data_fabricacao, data_validade, status
  - git log -- supabase/functions/create-lot/index.ts: commit 5d60d81 'fix: create-lot volta a gravar em lotes com a sessao do chamador (#360)'
  - src/lib/**tests**/create-lot-tabela-real.test.ts:5 — teste de guarda confirma a correção da tabela/colunas

### V46. create-shipment grava em shipments inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Cria embarque em `shipments`, tabela sem migration; o embarque nunca é persistido. Sem chamador no repo.
- **O que falta:**
  - Insert ainda falha por coluna inexistente (order_id/status/shipped_at) — persistência continua quebrada
  - Sem chamador na UI
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-11 — tabela `shipments` agora existe (criada para o carrier-track, colunas: id, tracking_number, carrier, current_status, last_tracking_update, tracking_events, created_at, updated_at)
  - supabase/functions/create-shipment/index.ts:28-35 — insert usa colunas `order_id`, `status`, `shipped_at`, que NÃO existem no schema real de `shipments` (só tem `current_status`, sem `order_id`/`shipped_at`) — insert ainda falharia por coluna inexistente
  - grep -rn 'create-shipment' em src/ e outras edge functions: nenhum chamador

### V47. cron-daily deleta de sessions e loga em cron_logs, ambas inexistentes

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A rotina diária apaga `sessions` expiradas e registra execução em `cron_logs`; nenhuma das duas existe. Também invoca `stock-alert` (L24), que por sua vez depende de RPC/tabela inexistentes. Não há `cron.schedule` no repo chamando-a (base_fatos: seção cron.schedule vazia).
- **O que falta:**
  - Tabelas sessions/cron_logs continuam inexistentes
  - Sem cron.schedule agendando a função
  - try/catch por subtarefa continua mascarando falha (supabase-js não lança erro em falha de query, só em erro de rede)
- **Evidência no HEAD:**
  - supabase/functions/cron-daily/index.ts:16 e :47 — ainda usa `sessions` e `cron_logs`
  - grep -rl 'sessions\\|cron_logs' em supabase/migrations/*.sql: nenhuma migration cria essas tabelas
  - grep -l 'cron-daily' em supabase/migrations: só comentários (referência em outra tabela), sem `cron.schedule` chamando cron-daily

### V48. invoice-generate grava em invoices, tabela inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Gera número com Math.random e insere em invoices, que não existe em migrations/types.ts; sem chamador.
- **O que falta:**
  - Tabela invoices não existe
  - Alíquota de 5% ainda hardcoded como exemplo
  - Sem chamador em src
- **Evidência no HEAD:**
  - supabase/functions/invoice-generate/index.ts:39 invoiceNumber = `INV-${Date.now()}-${Math.random()...}`
  - supabase/functions/invoice-generate/index.ts:41 tax = subtotal * 0.05; // 5% tax example
  - supabase/functions/invoice-generate/index.ts:45 .from('invoices')

### V49. label-print atualiza shipments inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Impressão de etiqueta marca o embarque em `shipments`, tabela inexistente; a marcação de impressão nunca ocorre. Sem chamador.
- **O que falta:**
  - Tabela `shipments` sem FK para `orders` e sem colunas `tracking_code`/`weight` usadas no código
  - Tabela `customers` não existe
  - Sem chamador em src/
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-12 — tabela `shipments` agora existe (`id, tracking_number, carrier, current_status, last_tracking_update, tracking_events`), com RLS/GRANT
  - supabase/functions/label-print/index.ts:62-65 — branch `shipping_label` continua fazendo `.from("shipments").select("*, order:orders(*, customer:customers(*))")`, mas `shipments` não tem coluna `order_id`/FK para `orders` e não há tabela `customers` (domínio usa `clientes`) — busca `CREATE TABLE ... public.customers` em supabase/migrations/*.sql não encontrou nada
  - label-print/index.ts:68-73 — ainda lê `shipment.tracking_code`/`shipment.weight`, colunas que não existem na tabela criada

### V50. nfe-process 'generate' gera chave de acesso aleatória, referencia variável inexistente e grava em tabela 'nfe' inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A ação generate usa nfeData (não declarado; a variável é nfe_data) -> ReferenceError; a chave de acesso inclui String(Math.random()); o insert vai para a tabela 'nfe', que não existe. O cálculo de impostos usa alíquotas fixas (ICMS 18%, PIS 1,65%, COFINS 7,6%).
- **O que falta:**
  - Ação 'generate' continua quebrada por variável inexistente antes mesmo de chegar ao insert
  - Tabela de destino ('nfe') nunca existiu nas migrations
  - validate/calculate continuam funcionais; só generate falha
- **Evidência no HEAD:**
  - supabase/functions/nfe-process/index.ts:61 usa `nfeData.emitente?.cnpj` — variável não declarada (a desestruturada na linha 18 é `nfe_data`), continua ReferenceError em runtime
  - supabase/functions/nfe-process/index.ts:61 `String(Math.random()).substring(2, 11)` ainda compõe a chave de acesso
  - supabase/functions/nfe-process/index.ts:64 `.from('nfe')` — tabela não existe (grep em supabase/migrations/*.sql e types.ts: só 'nfe_documents'/'nfe_items', nunca 'nfe')

### V51. nfe-validate valida só formato/DV localmente e atualiza colunas inexistentes

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Não consulta SEFAZ (sem fetch); calcula DV da chave e grava validation_status/validated_at em nfe_documents, colunas que não existem na migration nem em types.ts (erro do update ignorado).
- **O que falta:**
  - Nenhum código em src chama nfe-validate (igual ao achado antigo)
  - update() continua escrevendo em colunas que não existem no schema (erro silenciosamente ignorado, sem checagem de error)
- **Evidência no HEAD:**
  - supabase/functions/nfe-validate/index.ts:1-91 sem nenhum fetch/cliente externo — validação é só regex de 44 dígitos + cálculo de DV (linhas 26-47)
  - supabase/functions/nfe-validate/index.ts:73-80 update({validation_status, validated_at}) em nfe_documents
  - grep -n 'validation_status\|validated_at' src/integrations/supabase/types.ts: sem resultado nas colunas de nfe_documents (Row lista só access_key, emitter_cnpj, emitter_name, issue_date, number, operation_type, series, status, tenant_id, total_nfe, total_products, updated_at, xml_content)

### V52. picking-optimize grava em picking_routes inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Rota otimizada é salva em `picking_routes`, tabela sem migration; a otimização é calculada mas não persistida. Sem chamador.
- **O que falta:**
  - Migration `picking_routes` (ou devolver só na resposta sem persistir)
  - Chamador em src/ ou outra edge function
- **Evidência no HEAD:**
  - supabase/functions/picking-optimize/index.ts:73 — `.from("picking_routes")`, confirmado igual no HEAD
  - grep -rn "CREATE TABLE[^;]_\bpicking_routes\b" supabase/migrations/_.sql — 0 resultados
  - git log --oneline -- supabase/functions/picking-optimize/index.ts (desde 2026-11-20) — vazio, arquivo não foi tocado desde o commit 1412962

### V53. pix-generate grava em pix_payments inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Cobrança PIX gerada é inserida em `pix_payments`, sem migration; a cobrança não fica registrada. Sem chamador.
- **O que falta:**
  - Migration `pix_payments` com RLS
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/pix-generate/index.ts:84 — `.from("pix_payments")`, confirmado igual no HEAD
  - grep -rn "CREATE TABLE[^;]_\bpix_payments\b" supabase/migrations/_.sql — 0 resultados
  - git log --oneline -- supabase/functions/pix-generate/index.ts (desde 2026-11-20) — vazio

### V54. receiving-putaway grava saldo em location_stock inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Endereçamento (putaway) lê/atualiza/insere saldo em `location_stock` em 3 pontos; a tabela não existe (saldo real em `posicoes_estoque`/`estoque_posicao`). O putaway nunca movimenta estoque. Sem chamador.
- **O que falta:**
  - Reapontar para `posicoes_estoque`/`estoque_posicao` ou RPC `move_stock`
  - Chamador
- **Evidência no HEAD:**
  - supabase/functions/receiving-putaway/index.ts:82,90,94 — 3 usos de `.from("location_stock")`, confirmados iguais no HEAD
  - grep -rn "CREATE TABLE[^;]_\blocation_stock\b" supabase/migrations/_.sql — 0 resultados
  - git log --oneline -- supabase/functions/receiving-putaway/index.ts (desde 2026-11-20) — vazio

### V55. shipping-label atualiza shipments inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Etiqueta de envio grava em `shipments`, tabela sem migration; etiqueta não fica vinculada a nada. Sem chamador.
- **O que falta:**
  - Schema de `shipments` incompatível com o INSERT desta função (faltam order_id, carrier_id, service_type, status, label_data, total_weight, total_volume)
  - Sem chamador
- **Evidência no HEAD:**
  - supabase/functions/shipping-label/index.ts:59-72 (inalterado) — insere em `shipments` as colunas `order_id, carrier_id, tracking_number, service_type, status, label_data, total_weight, total_volume`
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql — `CREATE TABLE IF NOT EXISTS public.shipments` agora existe, mas só com `id, tracking_number, carrier, current_status, last_tracking_update, tracking_events, created_at, updated_at` (+ `tenant_id` via 20261122134000_WMS9_fase2_tenant_isolation.sql); nenhuma das colunas `order_id/carrier_id/service_type/status/label_data/total_w
  - git log --oneline -- supabase/functions/shipping-label/index.ts (desde 2026-11-20) — vazio: a função não foi tocada, só a tabela (criada para o `carrier-track`, não para esta função)

### V56. stock-movement opera saldo em stock_balances inexistente (7 pontos)

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A função central de movimentação lê/atualiza/insere saldo em `stock_balances` em 7 pontos; a tabela não existe em nenhuma migration (saldo real em `posicoes_estoque`/`estoque_posicao`; RPC `move_stock` já existe). É chamada por `batch-import` (L369), que portanto também falha ao movimentar.
- **O que falta:**
  - Chamador real (batch-import/index.ts:369) envia payload antigo (product_id/to_location_id/type:"adjustment") incompatível com o schema atual (produto_id/to_posicao_id, tipos em PT) — ajuste via importação em lote falha em runtime
- **Evidência no HEAD:**
  - supabase/functions/stock-movement/index.ts (reescrito, 307 linhas, cabeçalho explícito linhas 16-27) — não usa mais `stock_balances`; opera sobre `estoque_posicao` (linhas 58-116), RPC `move_stock` (linha 77) e `rastreamento_historico` (linha 129), tabelas/RPC reais; grep confirma 0 usos de `.from("stock_balances")` (só 1 menção em comentário histórico na linha 21)
  - git show --stat 37217c6 (HEAD) — `fix(edges): conecta 6 funcoes as tabelas reais de producao (#368)` reescreveu `stock-movement/index.ts` (523 linhas alteradas) junto com `_shared/schemas.ts` (StockMovementActionSchema novo)
  - supabase/functions/batch-import/index.ts:369 — ainda chama `fetch(.../functions/v1/stock-movement)` com `action:"create_movement", data:{product_id, to_location_id, type:"adjustment", ...}`
