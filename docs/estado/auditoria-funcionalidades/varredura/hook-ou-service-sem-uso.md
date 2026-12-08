# Hooks, services e componentes não ligados à UI

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 46 vieram da varredura de 20/11 e foram reconferidos no HEAD; 2 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 42 — destes, V29 e V37 foram fechados em 261207 (PR #747)
e seguem documentados como registro. Contagem aberta: **40**.

### V1. 5 de 23 services em src/services sem uso (barrel src/services/index.ts não é importado)

- **Hoje (261208):** **PARCIAL** — confiança alta · **recontado nesta data**, ver nota no fim da seção
- **Problema:** Só auditService, authService, inventoryService, movimentacaoService, orderService, productService, qualityService e receivingService são alcançados (importados direto). abc, alert, analytics, backup, barcode, batch, category, customer, gamificacao, location, lot, notificacao, relatorio, stock, supplier e warehouseService só são re-exportados pelo barrel, que não tem importador.
- **O que falta:**
  - Apareceu um service novo (fornecedorScoreService, com 3 importadores diretos) que não existia no achado original e está vivo — não afeta os 16 citados
- **Evidência no HEAD:**
  - src/services/index.ts continua existindo; grep -rn "from \"@/services\"" e "from '@/services'" em src/ → vazio

- **Recontado em 08/12:** a lista acima está **desatualizada**. Varredura nova, arquivo por arquivo de `src/services`
  (excluindo `index.ts` e testes), hoje são **23 services** e só **5** sem nenhum importador direto:
  `alertService`, `batchService`, `gamificacaoService`, `notificacaoService` e `relatorioService`.
  Saíram da lista porque foram **ligados depois** do achado: `barcodeService` (campo `barcode` no
  `ProdutoFormDialog`, PR #775), `backupService` (`useBackups` → `BackupsPage` em `/admin/backups`),
  `orderService`, `inventoryService`, `movimentacaoService`, `productService`, `qualityService`,
  `receivingService`, `auditService` e `authService`.
  Já `abc`, `analytics`, `category`, `customer`, `location`, `lot`, `stock`, `supplier` e `warehouseService`
  **não existem mais** no HEAD.
  - Checagem direta (excl. barrel/testes) de abcService, alertService, analyticsService, backupService, barcodeService, batchService, categoryService, customerService, gamificacaoService, locationService, lotService, notificacaoService, relatorioService, stockService, supplierService, warehouseService: todos com 0 importadores diretos — mesmos 16 do achado original

### V2. 32 schemas Zod de entidades em src/lib/schemas sem uso

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Schemas de user, product, order, warehouse, location, lot, serial, receiving, picking, packing, shipment, wave, cycleCount, quality, transfer, supplier, customer, carrier, adjustment, inventory e formulários (*FormSchema). O barrel src/lib/schemas/index.ts não tem importador e 7 *FormSchema nem estão no barrel. Modelos em inglês (product_id, expected_quantity) não batem com as tabelas PT reais. Também mortos: lib/validations/index.ts (estoque/triagem/recebimento/usuário) e lib/wmsSchemas.ts (só
- **O que falta:**
  - Nenhum dos 32 schemas de src/lib/schemas, nem lib/validations/index.ts, nem lib/wmsSchemas.ts ganhou importador
- **Evidência no HEAD:**
  - src/lib/schemas/index.ts ainda existe (884 bytes), sem importador externo (grep 'lib/schemas"'/'@/lib/schemas' só retorna arquivos dentro da própria pasta)
  - src/lib/validations/index.ts (7358 bytes) e src/lib/wmsSchemas.ts (2486 bytes) continuam existindo
  - src/features/inventory/components/EstoqueToolbar.tsx (único importador de wmsSchemas) continua sem importador próprio — ainda morto

### V3. Curva ABC duplicada em hook e service mortos (useABCAnalysis, abcService)

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** useABCAnalysis e src/services/abcService.ts calculam curva ABC sobre lotes×preco_venda. Nenhum é usado: a rota /curva-abc carrega src/features/analytics/pages/ABCAnalysisPage.tsx, que segue outro caminho. abcService só é re-exportado pelo barrel src/services/index.ts, que não tem importador.
- **O que falta:**
  - abcService/useABCAnalysis seguem sem nenhum chamador vivo
- **Evidência no HEAD:**
  - src/hooks/useABCAnalysis.ts existe, 0 importadores (grep confirmado)
  - src/services/abcService.ts existe; único importador é src/services/index.ts (barrel), que por sua vez tem 0 importadores em src/
  - base_fatos_head.md:39 confirma /curva-abc -> src/features/analytics/pages/ABCAnalysisPage.tsx (caminho vivo é outro, useCurvaABC)

### V4. EstoqueToolbar: filtro salvo com onApplyFilter={() => {}}, mas o componente não é importado por ninguém

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Aplicar um filtro salvo seria no-op. O componente inteiro é código morto: nenhum arquivo importa EstoqueToolbar.
- **O que falta:**
  - Componente continua sem nenhum importador (código morto)
  - onApplyFilter ainda é no-op mesmo se algum dia for usado
- **Evidência no HEAD:**
  - src/features/inventory/components/EstoqueToolbar.tsx:65-69 <SavedFiltersDropdown ... onApplyFilter={() => {}} />
  - grep -rln EstoqueToolbar src/ --include=_.tsx --include=_.ts => só o próprio arquivo (nenhum importador, nem via src/features/inventory/components/index.ts)

### V5. Fila offline (offlineQueue) nunca é usada

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** src/lib/offlineQueue.ts não é importado por ninguém. Nenhuma operação de recebimento, picking ou movimentação é enfileirada quando o aparelho está offline.
- **O que falta:**
  - Nenhuma tela de recebimento/picking/movimentação enfileira operação offline por este mecanismo
- **Evidência no HEAD:**
  - src/lib/offlineQueue.ts ainda existe
  - Grep por 'offlineQueue' em src/: só o próprio arquivo (src/lib/offlineQueue.ts) aparece

### V6. Geolocalização/geofence (useGeofencing, useGeolocation, useWatchPosition, useGeoDistance) sem uso

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Hooks de geofence por zonas, posição e distância sem importador. O controle geográfico vivo é useGeoWhitelist.
- **O que falta:**
  - Os quatro hooks seguem sem nenhum chamador
- **Evidência no HEAD:**
  - src/hooks/useGeofencing.ts, useGeolocation.ts, useWatchPosition.ts, useGeoDistance.ts continuam existindo, grep -rln de cada um (excl. definição) → vazio
  - useGeoWhitelist continua o controle vivo: único importador src/components/security/GeoBlockingManager.tsx

### V7. Header legado (layout/Header) com Search e Bell sem ação, mas o AppLayout usa outro Header

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Os botões de busca e notificação não têm onClick. O AppLayout importa '@/components/organisms/layout/Header', então este arquivo parece morto.
- **O que falta:**
  - Arquivo e seu barrel continuam sem nenhum importador; permanece código morto com botões inertes
- **Evidência no HEAD:**
  - src/components/layout/Header.tsx:23 <Button aria-label="Buscar" variant="ghost" size="icon"><Search/></Button> — sem onClick
  - src/components/layout/Header.tsx:26 <Button aria-label="Notificações" variant="ghost" size="icon"><Bell/></Button> — sem onClick
  - src/components/layout/AppLayout.tsx:19 import { Header } from "@/components/organisms/layout/Header" (usa o outro Header, não este)

### V8. Importação/exportação genérica (useImportData, useExportData, use-export, use-data-table) sem tela

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** useImportData (189 l: parse→validação→import com status) e useExportData (csv/xlsx/pdf) são importados só por src/components/DataImporter.tsx e src/components/ExportDropdown.tsx, mortos. use-export e use-data-table só por src/components/ui/data-table-advanced.tsx (morto). A rota /import-export usa outro caminho.
- **O que falta:**
  - Nenhum dos quatro hooks ganhou chamador vivo
  - EstoqueToolbar.tsx (que usava DataImporter) continua órfão
- **Evidência no HEAD:**
  - src/hooks/useImportData.ts: único importador é src/components/DataImporter.tsx
  - src/hooks/useExportData.ts: único importador é src/components/ExportDropdown.tsx
  - src/routes/featureRoutes.tsx:199-207 rota "import-export" carrega src/pages/ImportExport.tsx, que importa src/components/ImportExport/ImportSection.tsx e ExportSection.tsx (não usa useImportData/useExportData/DataImporter/ExportDropdown)

### V9. Impressão de etiquetas, etiqueta de envio e impressora serial (useLabelPrint, useShippingLabel, usePrinter) sem uso

- **Hoje (261208):** **PARCIAL** · a impressão de romaneio foi ligada; os 3 hooks seguem órfãos
- **Problema:** Três hooks de impressão construídos e não ligados: useLabelPrint (etiquetas SKU/lote/local em 3 tamanhos), useShippingLabel (etiqueta 4x6 DE/PARA com HTML interpolado sem escape) e usePrinter (impressão via window.print e raw via Web Serial a 9600 baud; lista printers nunca é populada). 0 importadores cada.
- **O que falta:**
  - Consolidar useLabelPrint/useShippingLabel/usePrinter: o fluxo real hoje é jsPDF (src/components/etiquetas/pdfGenerators.ts), então os 3 hooks devem ser substituídos por esse gerador (com escape no HTML quando houver impressão via window.print) e removidos só depois de tag arquivo/<data>/<nome>
- **Feito agora:** src/features/shipping/services/romaneiopdf.ts gera o PDF do romaneio e o PDF das etiquetas de entrega (romaneio-<codigo>.pdf e romaneio-<codigo>-etiquetas.pdf). Em src/pages/Romaneios.tsx os itens do menu "Mais ações" que estavam sem handler passaram a funcionar: "Imprimir Romaneio", "Imprimir etiquetas de entrega", "Visualizar no Mapa" (rota no Google Maps com as paradas) e "Compartilhar Rastreio" (navigator.share com fallback para cópia). Testes em src/features/shipping/services/**tests**/romaneiopdf.test.ts
- **Evidência no HEAD:**
  - src/hooks/useLabelPrint.ts, src/hooks/useShippingLabel.ts e src/hooks/usePrinter.ts continuam existindo no HEAD atual
  - grep -rln por cada nome em todo src/ (excluindo o próprio arquivo e **tests**) não encontra nenhum importador — confirmado hoje via comando de grep específico, saída vazia para os 3
  - Os 3 aparecem na lista de hooks mortos recalculada agora (scratchpad/dead2.txt)

### V10. Kit CRUD genérico (useCRUD, useSoftDelete, useDuplicate, useBulkActions, useFulltextSearch, lib/crud) sem uso

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** useCRUD (233 l: lista paginada, create/update/delete), useSoftDelete (deleted_at em qualquer tabela), useDuplicate (164 l), useBulkActions (233 l: delete/update/duplicate/export/restore/archive em lote), useFulltextSearch e o barrel src/lib/crud/index.ts que os agrega. Importadores são só componentes mortos (BulkActionsBar, DuplicateButton) e o próprio barrel, que não tem importador.
- **O que falta:**
  - Nenhuma tela roteada usa o kit CRUD; toda a cadeia (hooks + componentes + barrel) continua sem alcançabilidade real a partir de rota
- **Evidência no HEAD:**
  - src/lib/crud/index.ts (barrel) continua com 0 importadores em src/
  - useCRUD agora também é importado por src/hooks/useStock.ts:1,12 e src/hooks/useOrders.ts:1,13, mas ambos os hooks têm 0 importadores próprios (grep confirmado) — ainda morto, só criou mais uma camada de intermediário morto
  - useSoftDelete e useFulltextSearch: único importador é o barrel morto lib/crud/index.ts

### V11. Modo offline paralelo morto (useOffline, lib/offlineQueue, useConflictResolution, useIndexedDB, lib/serviceWorker)

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** useOffline enfileira ações em localStorage sem processador de reenvio; lib/offlineQueue.ts (fila singleton, id com Math.random); useConflictResolution (client-wins/server-wins/merge; 'manual' cai em client-wins); useIndexedDB; src/lib/serviceWorker.ts (135 l de SW com estratégias de cache) não é registrado — o SW vivo vem de src/lib/register-sw.ts. Nada disso é importado.
- **O que falta:**
  - Nenhum dos cinco artefatos ganhou importador ou foi removido
- **Evidência no HEAD:**
  - src/hooks/useOffline.ts, src/lib/offlineQueue.ts, src/hooks/useConflictResolution.ts, src/hooks/useIndexedDB.ts e src/lib/serviceWorker.ts continuam presentes no checkout
  - grep -rln de cada símbolo em src/ (excl. próprio arquivo) → vazio para todos os cinco
  - vite.config.ts:74-76 confirma que o SW vivo continua sendo o gerado pelo VitePWA, registrado via src/lib/register-sw.ts (comentário "registro é feito pelo wrapper guardado em src/lib/register-sw.ts")

### V12. Máquinas de estado de status WMS (lib/state-machines.ts) sem nenhum uso

- **Hoje (261208):** **RESOLVIDO** — confiança alta
- **Fechado em 261208 (PR #776):** a máquina de estados de `tarefa` agora é usada de fato. `useTarefas` passou a validar `canTransition("tarefa", atual, destino)` antes de gravar `iniciarTarefa`/`completarTarefa`, lendo o status do cache da lista ou do banco quando a tarefa não está em cache; transição inválida vira erro com motivo (`Tarefa com status "concluida" nao pode ir para "em_andamento"`) em vez de UPDATE silencioso. `useGestaoTarefasPage` mostra esse motivo no toast. O mapa `pendente` ganhou `em_andamento` porque a tela de tarefas já permitia iniciar sem distribuir (`TarefaCard.tsx:109-112`) — a regra foi alinhada ao fluxo real, não o contrário. Cobertura: `src/hooks/__tests__/useTarefas.transicoes.test.ts` (3 casos: concluir pendente recusado, iniciar pendente permitido, iniciar cancelada recusado).
- **Fechado em 261208 (PR das transições de romaneio/entrega):** a máquina de estados de `entrega` e a nova
  de `romaneio` passaram a valer no serviço de expedição. `shippingService.atualizarStatus` lê o status atual e
  recusa transição inválida (`Romaneio com status "entregue" não aceita mais mudança de status`),
  `cancelarRomaneio` e `registrarEntrega` fazem o mesmo — antes, `atualizarStatus` gravava qualquer status e um
  comprovante `entregue` podia ser sobrescrito para `pendente`, apagando a prova de entrega. O mapa
  `status_romaneio` (`rascunho → confirmado → em_transito → entregue|parcial|cancelado`, com `parcial` podendo
  voltar a `em_transito` e ser cancelado) foi adicionado a `src/lib/state-machines.ts`. Cobertura:
  `src/features/shipping/services/__tests__/shippingService.transicoes.test.ts` (5 casos).
- **Continua aberto:** `lote`, `onda`, `contagem` e `alerta` seguem sem consumidor de `canTransition` (hoje usam
  `ciclo`, `tarefa`, `entrega` e `romaneio`).
- **Problema:** Define transições permitidas para lote/recebimento, tarefa, onda, entrega, ciclo de inventário, contagem e alerta (canTransition, getNextStatuses, isTerminal, assertTransition) tipadas pelos enums do banco. Nenhum arquivo importa ou chama essas funções — as telas mudam status sem validar transição no front.
- **O que falta:**
  - Nenhuma tela ou service chama canTransition/assertTransition; front continua trocando status sem validar transição via este módulo
- **Evidência no HEAD:**
  - src/lib/state-machines.ts existe (5005 bytes, mtime do checkout original)
  - grep -rn 'state-machines\|canTransition\|assertTransition\|getNextStatuses\|isTerminal' src (fora do próprio arquivo e de **tests**) → vazio

### V13. Otimização de rota de picking e gestão de ondas em memória (usePickingOptimization, useWaveManagement) sem uso

- **Hoje (261208):** **PARCIAL** (regra de negócio entregue no servidor e ligada na tela) · confiança alta
- **Problema:** usePickingOptimization ordena por zona/endereço, agrupa e faz batch; useWaveManagement cria ondas manuais/automáticas por prioridade e limite de itens — tudo só em useState, sem persistir em ondas_separacao. 0 importadores.
- **Fechado em 261208 (PR das ondas):** a otimização de rota virou função pura e chegou ao banco.
  `supabase/functions/_shared/ondaRota.ts` (`sequenciarTarefas`) resolve a ordem de visita das posições
  pelas tarefas reais da onda e devolve o texto da rota; `wave-optimize` passou a usar essas tarefas
  (antes lia `ondas_separacao.pedidos_ids`, coluna inexistente, e gravava `status: "otimizada"`, valor
  fora do enum `status_onda` — o UPDATE falhava em silêncio e a rota nunca era salva). A tela
  `src/pages/Ondas.tsx` ganhou os botões **Planejar ondas** (`wave-planning`, que agrupa tarefas
  pendentes em ondas novas) e **Otimizar rota** (por onda, com diálogo da sequência e do ganho %).
  Os hooks `usePickingOptimization`/`useWaveManagement` continuam em memória e seguem sem importador —
  a regra de negócio deles ficou no servidor, não no navegador.
- **O que falta:**
  - Nada pendente: planejamento e otimização agora têm entrada na UI e persistem em `ondas_separacao`
- **Evidência no HEAD:**
  - src/hooks/usePickingOptimization.ts e src/hooks/useWaveManagement.ts existem no HEAD
  - grep -rln usePickingOptimization/useWaveManagement em src/ → 0 importadores fora do próprio arquivo

### V14. Permissões finas via RPC get_current_user_permissions não usadas (usePermission, PermissionGuard)

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** src/hooks/usePermission.ts e src/guards/PermissionGuard.tsx chamam a RPC get_current_user_permissions (criada em migration) com mapa de permissões legadas; ambos sem importador vivo. Também mortos: useAuthorization (lê user_roles direto) e useRoles. O controle vivo é src/hooks/usePermissions.ts.
- **O que falta:**
  - PermissionGuard.tsx continua sem importador real (só barrel morto + teste estático) e, mesmo se fosse religado, authenticated ainda não tem EXECUTE na RPC
  - useAuthorization.ts e useRoles.ts (citados na descrição original) também seguem com 0 importadores
- **Evidência no HEAD:**
  - src/hooks/usePermission.ts (hook próprio, diferente do export interno de PermissionGuard) foi removido no commit b8e48ff (#268, 'remove duplicatas mortas e barrels sem importador'), que documenta explicitamente: 'duplicatas com gemeo vivo: usePermission (vivo: usePermissions)'
  - src/guards/PermissionGuard.tsx ainda existe e ainda chama supabase.rpc("get_current_user_permissions") em :58; único 'importador' é src/guards/index.ts (barrel sem importador em src/) e um teste estático (src/features/dashboard/**tests**/status-sistema.test.ts:24, que só lê o arquivo como texto)
  - supabase/migrations/20260619201509_d5557536-26d7-4286-828b-8e84c1ec773d.sql:4,9 ainda revoga EXECUTE de authenticated/anon/PUBLIC e só concede a service_role; nenhuma migration posterior (checado até 20261124120000) devolve EXECUTE a authenticated

### V15. Plugin registry nunca é montado no shell

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** pluginRegistry não é importado fora de src/plugins. Ninguém chama register, activate ou setContextFactory, e o plugin de exemplo diz 'NÃO é registrado automaticamente'. Sem setContextFactory, dispatch() retorna logo na 1ª linha.
- **O que falta:**
  - Nenhum ponto do app chama setContextFactory/register/activate
- **Evidência no HEAD:**
  - src/plugins/registry.ts:82 — export pluginRegistry; grep 'pluginRegistry' em src/routes e src/config não retorna nada
  - src/plugins/registry.ts:19-23 — setContextFactory nunca é chamado fora de src/plugins (nenhum resultado em grep)
  - src/plugins/registry.ts:62-63 (dispatch) — ainda retorna cedo se !ctxFactory

### V16. Push: toggle 'Notificações Push' não é lido por ninguém; usePushSubscription e NotificacoesGlobais não são usados

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Configuracoes salva notificacaoPush só no localStorage e nenhum código lê o campo. NotificacoesGlobais (push nativo) não é montado em lugar nenhum. usePushSubscription assina o pushManager mas não persiste a assinatura e não é importado. Do lado servidor, send-push e push-notification são eco. Push não funciona de ponta a ponta.
- **O que falta:**
  - Toggle sem efeito: nenhum código lê notificacaoPush
  - NotificacoesGlobais não montado em layout/rota
  - Assinatura push não é salva em tabela nem enviada ao servidor
  - Edges de push são eco; nenhum envio Web Push com VAPID privado
- **Evidência no HEAD:**
  - src/components/configuracoes/AlertasConfigCard.tsx:105-114 Switch 'Notificações Push' só chama onChange({ notificacaoPush })
  - src/pages/Configuracoes.tsx:27 default notificacaoPush:false; :55 lê e :71 grava localStorage 'app-configuracoes'
  - grep notificacaoPush em src => só AlertasConfigCard.tsx e Configuracoes.tsx (ninguém consome o valor)

### V17. Rastreio de lote/série/validade/nível de estoque em memória (useLotTracking, useSerialTracking, useExpiration, useStockLevel) sem uso

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Quatro hooks puramente client-side (filtram arrays recebidos por props: vencidos, a vencer em N dias, séries, níveis) sem importador. Não consultam serial_numbers/lotes.
- **O que falta:**
  - Nenhum consumidor; continuam client-side puros, sem ligação a serial_numbers/lotes
- **Evidência no HEAD:**
  - Os 4 arquivos existem em src/hooks/
  - grep -rln em src/ para cada nome (excluindo o próprio arquivo) → 0 importadores para todos

### V18. Realtime genérico (useRealtime, useRealtimeToast, lib/realtime) sem uso

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** useRealtime assina postgres_changes de uma tabela e invalida queries; useRealtimeToast mostra toast em INSERT/UPDATE/DELETE; lib/realtime.ts cria/remove canal. Nenhum importado.
- **O que falta:**
  - Os três arquivos continuam existindo sem nenhum importador
- **Evidência no HEAD:**
  - grep -rln "useRealtime\b" src (excl. definição) → vazio
  - grep -rln "useRealtimeToast" src (excl. definição) → vazio
  - grep -rln "lib/realtime\|createRealtimeChannel" src (excl. definição) → vazio

### V19. Rotação de estoque FEFO/LIFO/FIFO (useFEFO, useLIFO, useFIFO) construída e não usada em picking

- **Hoje:** **PARCIAL** · confiança alta
- **Feito agora:** `src/lib/sugestaoLote.ts` (funcao pura de ordenacao FEFO/FIFO/LIFO + `diasParaVencer`) e `useFEFO` reescrito sobre ela (filtro por `produto_id`, so lotes com saldo, ordem de consumo e lote sugerido). Ligado em `AjustesEstoque`: a lista de lotes do ajuste ja vem na ordem de consumo, com dias para vencer e marca "sugerido (FEFO)". Coberto por `src/lib/__tests__/sugestaoLote.test.ts`.
- **Continua faltando:** `useLIFO`/`useFIFO` ainda sem consumidor e a edge `generate-pick-list` continua lendo `location_stock` (tabela inexistente).
- **Problema:** useFEFO consulta lotes com validade ordenados por data_validade (com posição), useLIFO ordena por data_recebimento desc, useFIFO ordena array em memória. Nenhum é importado; a sugestão de lote no picking/expedição não usa esses hooks.
- **O que falta:**
  - Nenhum importador: picking/expedição não chama useFEFO/useLIFO/useFIFO em lugar nenhum
- **Evidência no HEAD:**
  - src/hooks/useFEFO.ts:8-32 existe e consulta lotes ordenados por data_validade
  - src/hooks/useLIFO.ts, src/hooks/useFIFO.ts existem
  - grep -rln "import.*useFEFO\|useLIFO\|useFIFO" src → nenhum resultado (0 importadores em todo src/)

### V20. Scanner por teclado, QR Code e câmera (useBarcodeScanner, useQRCode, useCamera) sem uso; vivo é useScanner

- **Hoje:** **PARCIAL** · confiança alta
- **Feito agora:** `useBarcodeScanner` reescrito (listener `keydown`, buffer em ref com janela de 50 ms, ignora digitacao em campos de texto, flag `habilitado`) e ligado em `/scanner`: leitor USB de codigo de barras cai no mesmo fluxo do QR da camera. Coberto por `src/hooks/__tests__/useBarcodeScanner.test.tsx`.
- **Continua faltando:** `useCamera` e `useQRCode` seguem sem consumidor — a camera real ja vem do `QRScanner` (html5-qrcode) e o QR Code e gerado por `qrcode` em `Etiquetas`.
- **Problema:** useBarcodeScanner (buffer de teclas com janela de 50 ms + Enter), useQRCode (lib qrcode → dataURL) e useCamera (getUserMedia) não são importados. O scanner vivo é src/hooks/useScanner.ts.
- **O que falta:**
  - Os três hooks seguem sem nenhum chamador
- **Evidência no HEAD:**
  - src/hooks/useBarcodeScanner.ts, src/hooks/useQRCode.ts e src/hooks/useCamera.ts continuam existindo, grep -rln de cada um (excl. definição) → vazio
  - useScanner continua sendo o vivo: importado por src/features/quality/components/triagem-page/QuickScanner.tsx e src/pages/Scanner.tsx

### V21. Telemetria via log_audit_event (useTelemetry, lib/monitoring) sem uso

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** useTelemetry registra erros globais e trackAction gravando via RPC log_audit_event; src/lib/monitoring.ts (initMonitoring/logError/trackEvent) idem. Nenhum dos dois é importado.
- **O que falta:**
  - Nenhum importador real para useTelemetry ou lib/monitoring.ts
- **Evidência no HEAD:**
  - src/hooks/useTelemetry.ts e src/lib/monitoring.ts existem no HEAD
  - grep -rln "useTelemetry" src/ (excl. o próprio) → 0 resultados
  - grep -rln "from ['\"]@/lib/monitoring" src/ → 0 resultados (as ocorrências de 'logError'/'trackEvent' encontradas por nome genérico pertencem a src/config/error-handler.ts e src/lib/analytics.ts, módulos diferentes e não relacionados)

- **Revisto em 08/12 (PR da telemetria):** **RESOLVIDO por metade, com o resto justificado.** `src/lib/monitoring.ts` passou a ser usado pelo boot: `src/main.tsx` chama `logError()` nos dois handlers globais (`unhandledrejection` e `error`), então erro de runtime agora entra em `audit_log` via `log_audit_event` — que voltou a gravar depois da `20261207120000_F467b` (SECURITY DEFINER, `GRANT EXECUTE` para `authenticated`). Duas correções no caminho:
  - `initMonitoring()` foi removido: ele reabria o `Sentry.init` com `tracesSampleRate: 1.0` **sem** o scrubbing de PII de `src/lib/sentry.ts`; a inicialização real já é `initSentry()` no mesmo boot.
  - `logError` passou a delegar para `captureException`/`addBreadcrumb` de `src/lib/sentry.ts` (payload com email/token mascarado) e ganhou **dedupe** (20 mensagens distintas por sessão): um componente que quebra a cada render antes gravaria centenas de linhas iguais em `audit_log`.
  - `src/hooks/useTelemetry.ts` segue sem chamador **por decisão**: ele é um hook React e o boot não tem componente para hospedá-lo; `trackAction` grava o mesmo `log_audit_event` que `auditService.log()` já cobre nas telas.

### V22. Teste do plugin registry cobre código que nada importa

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** src/plugins/**tests**/registry.test.ts testa registry.ts e sdk.ts, mas nenhum arquivo fora de src/plugins importa @/plugins/registry, sdk ou example-plugin. O teste mantém vivo um módulo morto.
- **Evidência no HEAD:**
  - src/plugins/**tests**/registry.test.ts continua existindo, testando registry.ts e sdk.ts
  - grep -rn 'plugins/registry\|plugins/sdk\|plugins/example-plugin\|@/plugins' em src fora de src/plugins/: 0 resultados — nenhum arquivo fora de src/plugins importa esses módulos

### V23. Web push: inscrição criada no navegador nunca é salva nem usada

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** subscribeToPush (register-sw) e usePushSubscription criam PushSubscription mas não gravam em tabela (não existe push_subscriptions) nem são chamados por nenhum componente; VITE_VAPID_PUBLIC_KEY default ''.
- **O que falta:**
  - Tabela push_subscriptions não existe
  - Nenhum componente chama subscribeToPush/usePushSubscription
  - Sem envio server-side com VAPID
- **Evidência no HEAD:**
  - src/lib/register-sw.ts:123 import.meta.env.VITE_VAPID_PUBLIC_KEY \|\| ''
  - src/hooks/usePushSubscription.ts:1-25 subscribe() só faz pushManager.subscribe e setState, sem persistência
  - grep -rn 'usePushSubscription\|subscribeToPush' src/ (fora dos próprios arquivos) → vazio, sem chamador

### V24. gamificacaoService (addXP/checkConquistas) sem uso e incompatível com RLS

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O service só é reexportado em services/index.ts; nenhuma tela o chama. Faz upsert direto em gamificacao_usuarios, hoje sem policy de escrita para authenticated.
- **O que falta:**
  - gamificacaoService.addXP/checkConquistas continuam sem nenhum chamador real em telas ou hooks
  - addXP continua fazendo upsert client-side em gamificacao_usuarios sem política de escrita restaurada para authenticated
- **Evidência no HEAD:**
  - src/services/gamificacaoService.ts:22-30 — addXP continua fazendo upsert direto em gamificacao_usuarios pelo client (não via RPC)
  - src/services/index.ts:11 — export * from './gamificacaoService' continua sendo o único 'uso'; grep por 'gamificacaoService' em src/ (fora de services/index.ts e do próprio arquivo) não retorna chamador em tela/hook
  - supabase/migrations/20260317223432_ac2332bc-ab5d-4b8c-a333-61865244f08c.sql:3-4 — DROP POLICY das políticas de UPDATE/INSERT de gamificacao_usuarios para usuário comum continua sem substituta em nenhuma migration posterior (grep por 'CREATE POLICY ... ON public.gamificacao_usuarios ... FOR UPDATE/INSERT' após essa migration não encontra recriação)

### V25. gamificacaoService, notificacaoService, alertService, relatorioService, batchService duplicam lógica de hooks vivos

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** gamificacaoService (158 l: gamificacao_usuarios, xp_historico, conquistas, desafios), notificacaoService e alertService (notificacoes), relatorioService (posicoes_estoque, eventos_triagem, rastreamento_historico) e batchService (lotes) não são usados; as telas usam useGamificacao/useConquistas/useNotificacoes etc.
- **O que falta:**
  - Nenhum caminho vivo (rota, hook, outro service) chama qualquer um dos 5 services; continuam código morto
- **Evidência no HEAD:**
  - src/services/gamificacaoService.ts (existe, 4457 bytes) — zero importadores fora do próprio arquivo e de src/services/index.ts
  - src/services/notificacaoService.ts, alertService.ts, relatorioService.ts, batchService.ts — idem, zero importadores
  - grep -rln 'from "@/services"' src → vazio (barrel src/services/index.ts também sem importador)

### V26. src/config/menu.ts + SimpleSidebar.tsx são o menu morto: o layout vivo usa sidebarNavData.ts

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** menuItems só é lido por SimpleSidebar.tsx, que só é re-exportado em components/layout/index.ts — e ninguém importa esse index. AppLayout usa organisms/layout/Sidebar com sidebarNavData.ts. base_fatos listou 'Itens de menu (src/config/menu.ts)' vazio por isso. Qualquer agente que edite menu.ts para 'adicionar ao menu' não muda nada.
- **O que falta:**
  - Nenhum importador real; código morto continua integralmente presente
- **Evidência no HEAD:**
  - src/config/menu.ts ainda existe e exporta menuItems
  - src/components/layout/SimpleSidebar.tsx:3 e :24 — ainda consome menuItems
  - src/components/layout/index.ts:1-3 — ainda reexporta Header, Sidebar(SimpleSidebar), Footer

### V27. src/lib/monitoring.ts: segundo Sentry.init sem remoção de PII, código morto

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Além de src/lib/sentry.ts (usado em main.tsx), existe initMonitoring com Sentry.init, tracesSampleRate 1.0 e replay, sem beforeSend; nenhum arquivo importa lib/monitoring. Se alguém o ligar, duplica init e desliga a remoção de PII.
- **O que falta:**
  - Arquivo inteiro (initMonitoring + logError) continua sem nenhum importador; se ligado, duplicaria o Sentry.init e pularia a remoção de PII
- **Evidência no HEAD:**
  - src/lib/monitoring.ts:5-13 Sentry.init({ dsn, tracesSampleRate: 1.0, replayIntegration }) sem beforeSend
  - src/main.tsx:9 import { initSentry } from "./lib/sentry" (não importa lib/monitoring)
  - grep -rln 'lib/monitoring' src/ (excluindo o próprio arquivo): sem resultado

- **Revisto em 08/12 (PR da telemetria):** **RESOLVIDO.** O `Sentry.init` duplicado (sem `beforeSend`) foi **removido** de `src/lib/monitoring.ts`: a única inicialização é `initSentry()` de `src/lib/sentry.ts`, com scrubbing de PII. O que restou do arquivo (`logError`/`trackEvent`) agora delega para `captureException`/`addBreadcrumb` desse mesmo módulo e é chamado pelo boot (`src/main.tsx`). Ver V21.

### V28. stockService ajusta products.stock_quantity no cliente sem transação

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** stockService.createMovement lê products, calcula newQty no navegador, faz update em products e depois insert em stock_movements — sem RPC/transação. Hoje morto (só via barrel).
- **O que falta:**
  - Nenhuma mudança: ainda sem RPC/transação e sem checagem de erro no update de products
- **Evidência no HEAD:**
  - src/services/stockService.ts:34-37 lê products.stock_quantity no cliente
  - src/services/stockService.ts:58 throw "Estoque insuficiente" se newQty<0
  - src/services/stockService.ts:59 await from("products").update({ stock_quantity: newQty })... SEM capturar/checar o resultado (error) do update

### V29. useCurrentTenant/useUserTenants não são usados por nenhuma tela

- **Hoje (261207):** **RESOLVIDO** · confiança alta
- **Como foi fechado:** `useCurrentTenant` passou a ser lido por `TenantContext` (montado em
  `AppProviders.tsx:59`) e `useFilialAtual` tem 11 consumidores. Faltava a **troca**: `useTenant`
  expunha `filiais`/`setFilialAtual` sem nenhum consumidor. Produção tem 4 armazéns ativos, e sem
  seletor o provider caía sempre no primeiro em ordem de código. `FilialSwitcher` no Header
  (`src/components/layout/header/FilialSwitcher.tsx`, PR #747) resolve a troca. O bloco abaixo é o
  estado em 37217c6, mantido como registro.
- **Problema:** O hook do tenant atual existe, mas nenhum componente, página ou serviço o importa. Não há seletor de tenant nem exibição do tenant na UI.
- **O que falta:**
  - Nenhum componente/página consome os hooks
  - Não há seletor de tenant nem exibição do tenant atual na UI
- **Evidência no HEAD:**
  - src/hooks/useCurrentTenant.ts:17-50 (useUserTenants e useCurrentTenant, definidos mas sem exportar efeito colateral de UI)
  - grep -rn "useCurrentTenant\|useUserTenants" src: zero ocorrências fora de src/hooks/useCurrentTenant.ts (confirmado no HEAD 37217c6)

### V30. useIndexedDB sem uso e com bug de fechamento

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Nenhum arquivo importa o hook, e o app não usa IndexedDB para dados offline. Além disso, o cleanup fecha 'db' capturado no closure inicial (sempre null), e get() não trata onerror.
- **O que falta:**
  - Hook continua sem consumidor; bug do cleanup fechando 'db' do closure inicial não foi verificado de novo linha a linha nesta rodada (sem chamador, impacto é nulo)
- **Evidência no HEAD:**
  - src/hooks/useIndexedDB.ts ainda existe
  - Grep por 'useIndexedDB' em src/: só o próprio arquivo aparece (nenhum import em outro lugar)

### V31. useOffline sem uso

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Nenhum arquivo importa o hook. Ele também nunca reidrata 'offline_actions' do localStorage ao montar.
- **Evidência no HEAD:**
  - src/hooks/useOffline.ts:10 `export function useOffline()` e :55 `export default useOffline;`
  - Grep por 'useOffline\b' em src/: só aparece a definição e o export default dentro do próprio arquivo — nenhuma chamada 'useOffline(' em outro lugar

### V32. useOrders/useStock apontam para orders/stock_movements via useCRUD e não são usados

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** useOrders (tabela orders) e useStock (stock_movements, tipos IN/OUT/TRANSFER/ADJUSTMENT) são wrappers de useCRUD sem importador. stock_movements só é lido por arquivo vivo em AuditoriaCriticaPage.
- **O que falta:**
  - src/hooks/useOrders.ts e src/hooks/useStock.ts continuam sem nenhum importador
  - src/services/stockService.ts também usa stock_movements só via barrel morto (services/index.ts) + teste unitário
- **Evidência no HEAD:**
  - src/hooks/useOrders.ts:12 export function useOrders() — grep "useOrders" em src/ só retorna a própria definição
  - src/hooks/useStock.ts:11 export function useStock() — grep "useStock" em src/ só retorna a própria definição
  - grep -rln stock_movements src/supabase: único consumo vivo continua src/pages/admin/AuditoriaCriticaPage.tsx, mais edge functions (stock-movement, receiving-putaway, picking-confirm, reports) e migrations — nenhuma referência passa por useOrders/useStock

### V33. ~150 hooks utilitários genéricos de UI/browser sem nenhum importador

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **Problema:** Biblioteca estilo react-use gerada e nunca consumida: useAbortController, useAnimation*, useAria*, useArray, useAsync*, useAudio, useBattery, useBlobUrl, useBroadcast, useChannel, useCheckboxState, useClickAway/Outside, useClipboardAdvanced, useClock, useColorScheme, useCompass, useConfirmation, useContextMenu, useController, useCookie(s), useCopyToClipboard, useCountdown, useCounter, useDarkMode, useDebug*, useDeferredValue, useDevice*, useDevtools, useDocument*, useDoubleClick, useEffectOnce,
- **O que falta:**
  - Não foi relida a totalidade dos ~150 hooks nesta sessão (amostragem, como no achado original); dead.txt do scratchpad não foi reexecutado contra o HEAD atual
- **Evidência no HEAD:**
  - src/hooks/index.ts (o barrel citado como evidência antiga) FOI REMOVIDO em b8e48ff (#268) — não altera o achado principal, só uma das evidências ficou obsoleta
  - Amostragem repetida de 8 nomes citados (useAbortController, useBattery, useDarkMode, useClickAway, useOnlineStatus, useDebouncedValue, useMounted, useMediaQuery): useAbortController/useBattery/useDarkMode/useClickAway continuam com 0 importadores; useOnlineStatus(2), useDebouncedValue(2), useMounted(1), useMediaQuery(1) continuam com importador mas igual ao relatado ("têm importador, mas todos mor
  - src/hooks/useProfiler.ts e useProfiler.tsx continuam coexistindo

### V34. 232 de 285 hooks em src/hooks não são alcançáveis a partir de src/main.tsx

- **Hoje (37217c6):** **PARCIAL** · confiança media
- **Problema:** Grafo de imports estático (import/export from, import() dinâmico, @/ e relativos, testes excluídos) partindo de src/main.tsx: só 53 arquivos de src/hooks são alcançados (ex.: useAuth, useMovimentacoes, useInventarioCiclico, useTarefas). Os outros 232 não têm importador vivo; os poucos que têm importador são importados apenas por outros arquivos mortos (barrel src/hooks/index.ts, src/lib/crud/index.ts, componentes soltos em src/components/*.tsx). O barrel src/hooks/index.ts não tem nenhum importa
- **O que falta:**
  - ~209/271 hooks em src/hooks ainda não têm importador vivo a partir de main.tsx; limpeza foi pontual, não completa
- **Evidência no HEAD:**
  - Grafo de imports estático refeito agora (script em /tmp/.../scratchpad/graph2.mjs, partindo de src/main.tsx, mesma metodologia: import/export from, import() dinâmico, @/ e relativos, testes excluídos): hoje há 271 arquivos em src/hooks, 62 alcançáveis, 209 não alcançáveis (lista em scratchpad/dead2.txt)
  - Antes (commit 1412962): 285 hooks, 53 alcançáveis, 232 mortos
  - src/hooks/index.ts (o barrel sem importador citado no achado antigo) foi deletado — git log: commit b8e48ff 'chore: remove duplicatas mortas e barrels sem importador (E-190 lote A) (#268)'

### V35. Experimentos A/B com Math.random e tracking só em DEV (useExperiment, useABTest, useTracking, usePageView, useAnalytics) sem uso

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** useExperiment/useABTest sorteiam variante com Math.random e guardam em sessionStorage; useTracking só faz logger.debug em DEV (não envia nada). useAnalytics só é importado por src/hoc/withAnalytics.tsx, também morto. Nenhum chega à UI.
- **O que falta:**
  - useTracking, usePageView e useAnalytics/withAnalytics permanecem mortos, sem nenhum chamador real
- **Evidência no HEAD:**
  - src/hooks/useExperiment.ts e src/hooks/useABTest.ts não existem mais no HEAD (removidos em 9b5b49d, 'remove graficos/hooks orfaos e fim do eixo inventado (E-162) #236')
  - src/hooks/useTracking.ts, src/hooks/usePageView.ts e src/hooks/useAnalytics.ts ainda existem e seguem com 0 importadores reais em src/ (useAnalytics só é referenciado por src/hoc/withAnalytics.tsx, cujo barrel src/hoc/index.ts também tem 0 importadores)

- **Revisto em 08/12 (PR page-view-ga4): RESOLVIDO.** `usePageView` virou o tracker real: monta em
  `src/components/common/PageViewTracker.tsx`, que o `App.tsx` renderiza dentro do `BrowserRouter`, e envia
  `page_view` (path + query) a cada troca de rota via `lib/analytics.trackPageView`. `useTracking` e
  `useAnalytics` passaram a delegar a `lib/analytics` em vez de so logarem em DEV; o `gtag("config",
"GA_MEASUREMENT_ID")` com id literal inexistente saiu. `src/hoc/` inteiro (withAnalytics, withErrorHandler,
  withLoading e o barrel) foi removido: 0 importadores e o papel deles ja e coberto por `RouteErrorBoundary` e
  pelo `Suspense`/`RouteLoadingFallback` das rotas. Teste: `PageViewTracker.test.tsx` (2 casos).

### V36. Inicialização de app (lib/init.ts initializeApp) nunca chamada

- **Hoje (261208):** **RESOLVIDO** — confiança alta
- **Fechado em 261208 (PR #777):** `lib/init.ts` passou a ser chamado pelo `main.tsx`. O boot roda logo depois de `setupGlobalErrorHandler`/`initSentry` e **antes** do render (para o listener de `load` de `initPerformanceTracking` ainda pegar o carregamento), com `enablePWA`, `enableNotifications` e `enableErrorTracking` desligados porque o `main` já faz essas três coisas — sem isso o mesmo listener seria registrado duas vezes. O `initializeApp` de `config/index.ts` deixou de reexecutar error handler e analytics em paralelo e sem `await`; agora só valida o ambiente (`validateConfig`) e devolve `boolean`, que o `lib/init.ts` aguarda. Cobertura: `src/config/__tests__/initializeApp.test.ts` (2 casos).
- **Problema:** initializeApp (PWA, notificações, analytics, error tracking, validação de config) não é importada; main.tsx usa outro bootstrap. Também mortos: lib/env.ts (validateEnv), lib/queryClient.ts (outro QueryClient), lib/logger.ts (186 l, duplica src/utils/logger.ts que é o vivo), lib/supabase.ts (re-export).
- **O que falta:**
  - lib/init.ts, lib/env.ts, lib/logger.ts e lib/supabase.ts continuam sem importador — só o queryClient.ts duplicado foi removido
- **Evidência no HEAD:**
  - src/main.tsx:1-51 — bootstrap real usa prefetch.ts, web-vitals.ts, config/error-handler.ts, sentry.ts, register-sw.ts; nenhuma linha importa lib/init.ts, lib/env.ts, lib/logger.ts ou lib/supabase.ts
  - grep -rn 'lib/init\|lib/env\|lib/logger"\|lib/supabase"' src (exceto os próprios arquivos) → vazio: init.ts, env.ts, logger.ts, supabase.ts continuam sem importador
  - src/lib/queryClient.ts foi REMOVIDO no commit 6fe1756 (#263, 24/11/2026): 'src/lib/queryClient.ts: exportava um segundo QueryClient com 0 importadores'; guard src/lib/**tests**/cache-unico.test.ts:26 agora falha se o arquivo voltar a existir

- **Revisto em 08/12 (PR #769):** a parte de configuração/monitoração do bootstrap foi **ligada** em
  `src/main.tsx` — `validateConfig()` (avisa no console quando falta `VITE_SUPABASE_URL`/`ANON_KEY`),
  `initPerformanceTracking()` e `initAnalytics()` (loader do GA4, sem o qual `window.gtag` nunca existia e
  todo `trackEvent` era no-op). `lib/init.ts` continua órfão **por decisão**: `initializeApp()` pede
  permissão de notificação, o que não deve acontecer no arranque — o bootstrap canônico é o do `main.tsx`.
  `lib/env.ts`, `lib/logger.ts` e `lib/supabase.ts` seguem sem importador (duplicatas do módulo vivo).

- **Revisto em 08/12 (PR logger-PII):** `src/lib/logger.ts` foi **consolidado e removido** - a mascara de PII
  (`password`, `senha`, `token`, `secret`, `apikey`, `cpf`, `cnpj`, `authorization`, `cookie`, `session`) e a
  serializacao de `Error` foram portadas para `src/utils/logger.ts`, que e o logger vivo. Antes, o logger vivo
  fazia `JSON.stringify(metadata)` cru: qualquer `logger.info({ token })` ia para o console e para o breadcrumb do
  Sentry. `src/lib/supabase.ts` (re-export de 4 linhas, 0 importadores) tambem removido; `lib/env.ts` e
  `lib/queryClient.ts` ja tinham saido na #774.

### V37. Inventário cíclico: contagem, finalização e exclusão sem tela

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** useInventarioCiclico expõe registrarContagem, finalizarCiclo, getContagensCiclo e deleteCiclo, mas nenhuma tela os chama. Só criar/iniciar/pausar são usados, então inventario_contagens nunca é gravado pela UI e o status 'cancelado' não tem transição.
- **O que falta:**
  - deleteCiclo ainda não é chamado por nenhuma tela
- **Fechado em 261207 (PR #747):** `cancelarCiclo` em `src/hooks/useInventarioCiclico/index.ts`
  (select status → `canTransition("ciclo", atual, "cancelado")` → UPDATE com `.eq("status", atual)`
  para não sobrescrever transição concorrente) e botão `Cancelar Ciclo` em
  `src/pages/InventarioCicloDetalhe.tsx`, visível em `agendado` e `em_andamento`.
- **Fechado em 261208 (PR da exclusão de ciclo):** `deleteCiclo` deixou de ser código morto.
  Botão `Excluir ciclo` no estado vazio do detalhe (`src/pages/InventarioCicloDetalhe.tsx`), com
  `AlertDialog` de confirmação; só aparece para `admin` e só para ciclo **sem nenhuma contagem**
  (`agendado`, `em_andamento` ou `cancelado`) — ciclo com contagem se encerra por finalizar/cancelar,
  que preservam o histórico para auditoria. O `delete` no hook ganhou `.in("status", [...])` +
  `.select("id")`: se o ciclo saiu do status no meio do caminho (duas abas), nada é apagado e a tela
  avisa para recarregar. Textos em `inventarioCiclico.excluir` nos três locales.
- **Evidência no HEAD:**
  - src/pages/InventarioCicloDetalhe.tsx:34 const { ciclos, registrarContagem, getContagensCiclo, finalizarCiclo } = useInventarioCiclico()
  - src/pages/InventarioCicloDetalhe.tsx:48,77,100 chamam getContagensCiclo/registrarContagem/finalizarCiclo de fato
  - src/routes/wmsRoutes.tsx:187-195 rota 'inventario/:id' renderiza InventarioCicloDetalhe

### V38. Notificações: canais e push fictícios (useNotifications, useNotificationChannel, usePushSubscription) sem uso

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** useNotifications mantém notificações só em useState (não lê notificacoes/notifications); useNotificationChannel tem canais Push/Email/SMS hardcoded em estado local; usePushSubscription assina PushManager com vapidKey passado mas não grava a inscrição em lugar nenhum. O fluxo vivo é useNotificacoes/usePushNotifications.
- **O que falta:**
  - useNotificationChannel.ts e usePushSubscription.ts continuam mortos — só 1 dos 3 artefatos citados no achado original foi removido
- **Evidência no HEAD:**
  - src/hooks/useNotifications.ts (o hook fictício homônimo, useState local) FOI REMOVIDO — `ls` confirma ausência; `git log --diff-filter=D -- src/hooks/useNotifications.ts` → commit b8e48ff "chore: remove duplicatas mortas e barrels sem importador (E-190 lote A) (#268)"
  - O fluxo vivo continua sendo src/contexts/NotificationContext.tsx:179 export function useNotifications(), consumido por src/components/notifications/NotificationCenter.tsx:20,48,101
  - src/hooks/useNotificationChannel.ts e src/hooks/usePushSubscription.ts ainda existem e grep confirma zero importadores (excl. definição)

### V39. Utilitários de lib sem uso (api, cache, healthcheck, encryption, websocket, rateLimit, pdf, print, sanitize, security, analytics, backup, webVitals, transitions)

- **Hoje (261208):** **RESOLVIDO** · confiança alta
- **Problema:** Sem importador vivo: api.ts (apiGet/Create/Update genéricos por tabela), cache.ts, healthcheck.ts (checkHealth em posicoes_estoque), encryption.ts (encrypt/decryptData), websocket.ts (wsManager), rateLimit.ts/rateLimiter.ts, pdf.ts, print.ts, sanitize.ts, security.ts (validateCPF/CNPJ), analytics.ts, backup.ts, webVitals.ts (o vivo é web-vitals.ts), transitions/index.ts, index.ts (barrel), stubs crypto.ts/errors.ts/queue.ts/schemas.ts (5 linhas cada exportando objeto vazio).
- **O que falta:**
  - Dos arquivos apontados, só webVitals.ts e o barrel lib/index.ts foram removidos; os demais 15 continuam mortos
- **Evidência no HEAD:**
  - src/lib/webVitals.ts foi REMOVIDO — commit 6fe1756 (#263): 're-export morto de ./web-vitals (usado é o web-vitals.ts)'; src/lib/web-vitals.ts continua vivo e com mtime recente
  - src/lib/index.ts (barrel) foi REMOVIDO — commit b8e48ff (#268, 24/11/2026): 'barrels sem importador: ... src/lib/index.ts'
  - ~~api.ts, cache.ts, healthcheck.ts, encryption.ts, websocket.ts, rateLimit.ts, rateLimiter.ts, pdf.ts, print.ts, sanitize.ts, security.ts, analytics.ts, backup.ts, crypto.ts, errors.ts, queue.ts, schemas.ts — todos ainda existem, grep sem importador externo para qualquer um~~
  - **Fechado em 261208 (PR da limpeza de lib):** varredura nova, arquivo por arquivo, com `grep` por _símbolo_ (não só por caminho de import):
    - **Vivos, doc estava desatualizada:** `print.ts` (4 importadores: `PrintButton`, `export.ts`, `usePrint`, `use-export`), `sanitize.ts` (`MarkdownEditor`), `analytics.ts` (`RouteErrorBoundary`, `NotFound`, `flowTelemetry`), `transitions/` (`usePageTransition` + `TransitionContext` + `PageTransition` — animação de rota da U-053 está ligada) e `web-vitals.ts`.
    - **Já não existiam:** `rateLimit.ts`, `rateLimiter.ts`, `security.ts`.
    - **Removidos por serem código morto comprovado** (0 importadores por caminho e por símbolo; suíte inteira verde depois da remoção):
      - `api.ts` — CRUD genérico por tabela; o vivo é `src/lib/crud/index.ts` e o cliente Supabase direto.
      - `cache.ts` — cache TTL em `Map`; vivo é o TanStack Query (`queryClient`/`mutationCache.ts`).
      - `healthcheck.ts` — `checkHealth` (SELECT 1 em `posicoes_estoque` + `navigator.onLine`); `BackendHealthPage` já mostra saúde real do banco pelas métricas do Postgres.
      - `encryption.ts` — AES-GCM com chave derivada por `padEnd` no bundle do cliente; cifrar no navegador com chave no próprio bundle não protege nada, e o dado sensível nunca sai do servidor.
      - `websocket.ts` — `wsManager` próprio; o sistema usa Realtime do Supabase.
      - `pdf.ts` — gerador jsPDF genérico; os quatro geradores reais são `components/etiquetas/pdfGenerators.ts`, `lib/etiquetasPosicao.ts`, `ImportExport/ExportButton.tsx` e `TrocasDevolucoes.tsx`.
      - `backup.ts` — backup em `localStorage`; o vivo é a edge `backup-database` + `offlineQueue.ts`.
      - `crypto.ts`, `errors.ts`, `queue.ts`, `schemas.ts` — stubs de 5 linhas exportando objeto vazio (`// Add ... utilities here`), zero conteúdo a perder.
    - Verificação: `npx tsc --noEmit` limpo e `npx vitest run` **179 arquivos / 961 testes** verdes sem esses arquivos.

### V40. barcodeService gera EAN com Math.random; backupService usa bucket 'backups'; analyticsService grava analytics_events — todos mortos

- **Hoje (261208):** **RESOLVIDO em parte** — confiança alta
- **Fechado em 261208 (PR #775):** `barcodeService` deixou de ser código morto. A coluna `produtos.barcode` já era lida pelo picking (`useBarcodeScanner`, `PickingPage:438`), mas nenhuma tela permitia cadastrar o código — o gap real era de UI, não de serviço. Agora `ProdutoFormDialog` tem o campo `barcode` com botão de gerar (`barcodeService.generateBarcode("EAN13")`, guarda contra duplo clique e `toast.error` em falha); `produtoSchema.ts` valida `barcode` (opcional, max 50); `Produtos.tsx` envia `barcode` no create/update (string vazia → `null`); `src/pages/__tests__/Produtos.barcode.test.tsx` cobre os dois caminhos.
- **Corrigido em 08/12 (recontagem):** a parte de backup **não está aberta**. O bucket existe na `main` —
  `supabase/migrations/20261205130000_V11_bucket_backups.sql` faz `insert into storage.buckets ('backups', …, false)`
  — e `backup-database/index.ts` não silencia mais a falha (`if (erroUpload) throw erroUpload;`, e backup parcial
  responde 500). `backupService` também **tem importador**: `src/hooks/useBackups.ts` é usado por
  `src/pages/admin/BackupsPage.tsx:11,19` na rota `admin/backups` (`src/routes/adminRoutes.tsx:44`).
  `src/services/analyticsService.ts` **não existe mais** (removido em `612ccb7c`, #490 — "remove 8 services e 1 hook
  sem consumidor que apontam para o schema errado"); o analytics vivo é `src/lib/analytics.ts` (GA4).
- **Problema:** barcodeService (busca produto por código e gera código aleatório), backupService (lista/baixa do storage bucket backups — não há criação de bucket 'backups' em migrations) e analyticsService (insert em analytics_events com cast para audit_log) sem importador.
- **O que falta:**
  - backupService (bucket "backups" não provisionado) e analyticsService (cast de colunas) continuam exatamente como antes
  - barcodeService ganhou qualidade mas continua código morto (sem chamador fora do barrel)
- **Evidência no HEAD:**
  - src/services/barcodeService.ts FOI REESCRITO: agora usa a tabela real "produtos" (não mais aleatório sem checagem), gerarCodigoBarras:10-30 recebe random injetável (default Math.random) e calcula dígito verificador EAN-13; generateBarcode:65-79 faz até 5 tentativas (TENTATIVAS_BARCODE) verificando unicidade via select antes de aceitar o código — git log confirma commit 9b5b49d (#236) "fix: codigos
  - Apesar do fix de qualidade, barcodeService continua sem importador vivo: grep só retorna src/services/index.ts (barrel morto) e src/services/**tests**/barcodeService.test.ts
  - src/services/backupService.ts:5,14,21 inalterado — ainda usa supabase.storage.from("backups"); grep em supabase/migrations e supabase/config.toml por "backups" → vazio; supabase/functions/backup-database/index.ts:39 também usa o mesmo bucket não provisionado em código

### V41. initializeApp (config e lib/init) nunca é chamado

- **Hoje (261208):** **RESOLVIDO** — confiança alta
- **Fechado em 261208 (PR #777):** ver V36 — `initializeApp` (único export vivo de `lib/init.ts` além dos helpers de conectividade) é chamado pelo `main.tsx`; `initPerformanceTracking` e `validateConfig` deixaram de ser código órfão. `debugFeatureFlags` não existe mais no código (o módulo `config/feature-flags` foi removido), então não há o que ligar dele.
- **Continua aberto:** os helpers `isRunningAsPWA`, `isOnline` e `onConnectivityChange` de `lib/init.ts` seguem sem importador (as telas usam `useOnlineStatus`).
- **Problema:** src/lib/init.ts, que chama initConfig, registerServiceWorker e o pedido de permissão de notificação, não é importado por ninguém. debugFeatureFlags, setupGlobalErrorHandler e initPerformanceTracking via config/index.ts:68-88 nunca rodam.
- **O que falta:**
  - src/lib/init.ts inteiro continua órfão (por decisão: pede permissão de notificação no arranque)
- **Evidência no HEAD:**
  - src/lib/init.ts:2-6 — ainda importa initConfig, registerServiceWorker, setupGlobalErrorHandler, initPerformanceTracking; grep '@/lib/init\|./lib/init' em src/ não retorna nenhum chamador fora do próprio arquivo
  - src/main.tsx:7-11,46-51 — continua chamando setupGlobalErrorHandler e registerServiceWorker diretamente, sem passar por lib/init.ts/initializeApp
  - src/config/index.ts:68-91 — initializeApp() (que chamaria validateConfig, initPerformanceTracking e debugFeatureFlags) permanece sem nenhum chamador em src/ fora de si mesmo/lib/init.ts
- **Revisto em 08/12 (PR #769):** `initPerformanceTracking()` e `validateConfig()` passaram a rodar no
  boot real (`src/main.tsx`). `debugFeatureFlags`, citado acima, **não existe mais no HEAD** —
  `src/config/feature-flags.tsx` foi removido, então essa parte da evidência original está obsoleta.
  `initializeApp()` (de `config/index.ts`) segue sem chamador: o boot do `main.tsx` faz o mesmo trabalho,
  exceto o pedido de permissão de notificação.

### V42. src/constants/routes.ts sem importador e com 5 caminhos que não existem

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Constante ROUTES nunca é importada e declara /inventario-ciclico, /trocas-devolucoes, /404, /error e /maintenance — nenhum é rota real (as reais são /inventario, /trocas, '*'). Fonte de verdade falsa para quem for ler.
- **O que falta:**
  - ~17 das ~20 chaves de ROUTES continuam sem nenhum importador no codigo e com paths nao confirmados contra rotas reais; apenas RESET_PASSWORD esta de fato em uso e correto.
- **Evidência no HEAD:**
  - src/hooks/usePasswordResetRequests.ts:132 e src/pages/auth/ForgotPassword.tsx:24 — agora importam e usam `ROUTES.RESET_PASSWORD`
  - src/constants/routes.ts:4 — `RESET_PASSWORD: "/auth/reset-password"` corresponde a rota real: src/routes/publicRoutes.tsx:40 `path="/auth/reset-password"`
  - commit 24ba8be `fix(auth): link de reset de senha aprovado apontava para rota inexistente (F098) (#206)` introduziu esse uso
