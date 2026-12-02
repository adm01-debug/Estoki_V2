# Plano de 190 etapas (front-end e contratos) — F6 · Fluxos quebrados e dado fabricado, por domínio (E-119 → E-162)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 14                 | 18       | 12         | 0                |

Etapas de `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` cuja ação ou aceite **não** está implementada no HEAD.

### E-120. E-120 — Remover o scanner falso e validar o código lido

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:337` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Falta teste unitário da comparação isScannedCodeFromTask/PickingPage, exigido no Aceite
- **Evidência no HEAD:**
  - grep -rn 'PROD-SCAN-OK' src/ → nenhum resultado; botão de valor fixo não existe mais nesta versão de src/features/picking/pages/PickingPage.tsx
  - PickingPage.tsx:70-82 `isScannedCodeFromTask` compara scannedCode com sku/barcode/produto_id/posicao_origem_codigo da tarefa ativa
  - PickingPage.tsx:93-96 `handleConfirm` bloqueia com toast de erro quando `!isScannedCodeFromTask`; botão de confirmar (:237) fica `disabled` nesse caso — código divergente não confirma

### E-122. E-122 Guardas de transição e lock otimista

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:341` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Lista de picking não esconde tarefas já em andamento com outro operador (PickingPage.tsx:53-58); conflito só aparece como erro ao tentar iniciar
  - Guarda usa lock de linha (FOR UPDATE) em vez de comparar a coluna tarefas.version, que existe na tabela mas não é lida/comparada na RPC
- **Evidência no HEAD:**
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:28-31 — iniciar só com status IN ('pendente','atribuida')
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:71-81 — concluir só com status='em_andamento' AND operador_id=auth.uid() (ou admin/supervisor), com FOR UPDATE (lock de linha, substitui o lock otimista por version)
  - src/features/picking/pages/PickingPage.tsx:53-59 — filteredTasks só exclui status==='concluida'; tarefas 'em_andamento' de outro operador continuam na lista

### E-123. E-123 Quantidade coletada e baixa de estoque

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:343` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhuma exigência de motivo/observação quando quantidade coletada < solicitada (short-pick); front-end não compara qty com quantidade solicitada antes de confirmar
- **Evidência no HEAD:**
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:87-90 — bloqueia p_quantidade > v_tarefa.quantidade com RAISE EXCEPTION ('excede a solicitada')
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:99-138 — baixa real: UPDATE estoque_posicao (decrementa), DELETE se zerado, UPDATE lotes.quantidade_atual, INSERT eventos_picking e rastreamento_historico
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:140-150 — eventos_picking.observacoes recebe só p_codigo_lido, não um motivo de short-pick

### E-124. E-124 Query, realtime e estado de erro do picking

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:345` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Realtime nunca ligado na tela (enableRealtime não passado em usePicking())
  - Query sem .limit/filtro de status ou warehouse_id/colunas explícitas
  - Badge de prioridade testa enum inexistente ('critica'); 'urgente' não é destacado
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx:270-274 — agora renderiza <ErrorState onRetry={refetch}/> quando error (antes virava 'Nenhuma tarefa pendente')
  - src/features/picking/pages/PickingPage.tsx:32 — usePicking() chamado sem {enableRealtime:true}: o canal realtime definido em usePicking.ts:15-40 nunca é ativado
  - src/features/picking/services/pickingService.ts:6-17 — select('*') com joins, sem .limit, sem .in('status',[...]) e sem filtro por warehouse_id

### E-125. E-125 Remover código morto e duplicado do picking

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:347` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Arquivos órfãos usePickingOptimization.ts e PickList.tsx não foram apagados
  - cancelTask (usePicking.ts:82) não tem entrada na UI nem foi removido
  - Mudança de status de tarefa continua duplicada entre usePicking.ts e useTarefas.ts (useTarefas.ts:38-48), sem service único
- **Evidência no HEAD:**
  - grep -rn 'usePickingOptimization' src (fora do próprio arquivo) → 0 resultados: src/hooks/usePickingOptimization.ts continua órfão
  - grep -rn 'PickList' src (fora do próprio arquivo) → 0 resultados: src/components/wms/PickList.tsx continua órfão
  - src/features/picking/hooks/usePicking.ts:82-83 — cancelTask ainda exposto; grep 'cancelTask' em src só retorna a própria definição, sem chamador na UI

### E-127. E-127 Validação física: remover o scan e a voz simulados

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:353` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma comparação real de código escaneado com SKU/EAN ou posição
  - Botão de voz continua simulado com setTimeout, não removido nem substituído por reconhecimento real
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:131-134 — handleScanItem só faz setItemScanned(true) + toast, sem comparar com recebimento.produto.sku/EAN
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:136-150 — handleScanLocation busca qualquer posição 'livre' no banco (sem comparar com um código escaneado) e seta locationScanned(true)
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:219-233 — toggleVoice ainda usa setTimeout(...) simulando reconhecimento de voz com toast fixo 'Identificado: 50 unidades'

### E-128. E-128 Volumes e handoff: parar de fabricar e passar a persistir

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:355` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Volumes continuam calculados artificialmente (÷100), não vêm de coluna persistida nem da NF
  - Handoff para triagem não persiste nada no banco
  - setVolumes duplicado em handleVolumeConfirm não foi removido
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:58-60 — numVolumes = Math.max(1, Math.ceil(quantidadeEsperada/100)) continua fabricando volumes, não lê de recebimento nem de nfeData.transporte.volumes.quantidade (presente em ImportarNFDialog.tsx:272-277)
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:109-118 — handleVolumeHandoff só altera estado local (handoffConfirmado) e dispara toast; não cria tarefa nem muda status no banco
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:82-98 — handleVolumeConfirm chama setVolumes duas vezes em sequência (linhas 83-87 e 88-98), duplicação ainda presente

### E-129. E-129 Salvar conferência com guarda de transição e campos completos

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:357` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma guarda de transição (status/version) no update de conferência
  - pesoConferido e tipoEmbalagem coletados na UI mas nunca persistidos
  - conferido_por não é gravado
  - receivingService.updateRecebimento existe e é testado, mas não é chamado pela tela
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:176-186 — handleSalvar faz supabase.from('lotes').update({quantidade_atual, observacoes_conferencia, status, data_conferencia}).eq('id', id), sem .eq('version',...) e sem checar status atual (.in(...))
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:176-186 — update não grava pesoConferido nem tipoEmbalagem (coletados em estado nas linhas 44-45 e passados ao ConferenciaForm, mas descartados ao salvar) nem conferido_por=auth.uid()
  - src/services/receivingService.ts:53-70 — receivingService.updateRecebimento existe e tem teste (src/services/**tests**/receivingService.test.ts:68-75), mas grep 'updateRecebimento' mostra que ConferenciaRecebimento.tsx não o chama

### E-130. E-130 Importação de NF-e: atomicidade, filtro seguro e XML preservado

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:359` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Importação ainda não é atômica: falta de produto_id aborta o loop no meio, deixando documento e itens parciais gravados
  - Erro do insert de nfe_items continua ignorado
  - Filtro .or() por interpolação de string não foi trocado por .in('sku',[...])
  - xml_content gravado vazio
  - Sem checagem de access_key duplicada
- **Evidência no HEAD:**
  - src/features/receiving/components/ImportarNFDialog.tsx:81-99 — insert em nfe_documents ocorre antes do loop que valida/insere itens (linha 102 em diante)
  - src/features/receiving/components/ImportarNFDialog.tsx:109-118 — await supabase.from('nfe_items').insert([...]) sem checar o retorno de erro
  - src/features/receiving/components/ImportarNFDialog.tsx:106 — .or(`sku.eq.${produto.codigo},sku.eq.${produto.ean}`) continua montado por interpolação de string, vulnerável a valores com vírgula

### E-131. E-131 · Recebimento: ações faltantes, erro e toast duplicado

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:361` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem menu de cancelar/editar na lista
  - updateRecebimento sem caller de produção
  - status cancelado sem caminho de UI real (único setter, batchService.updateQuantity, não tem chamador)
  - ConferenciaRecebimento ignora o estado de erro do hook
  - retry usa reload() em vez do refetch disponível
  - toast duplicado no erro de criação de recebimento
  - RecebimentoCard com colunas inexistentes (nf_numero/data_prevista) e sem importador fora do módulo
  - getRecebimentos sem .limit/filtro de filial; getRecebimentoById inexistente
- **Evidência no HEAD:**
  - src/features/receiving/pages/RecebimentoPage.tsx:291-484 — card da lista só navega; nenhum menu de editar/cancelar
  - src/services/receivingService.ts:53 — updateRecebimento existe mas só é chamado em src/services/**tests**/receivingService.test.ts:75 (grep -rn updateRecebimento src confirma zero callers de produção)
  - src/features/receiving/types/index.ts:14 — status 'cancelado' declarado sem nenhum caminho de UI que o defina

### E-132. E-132 · Criar a rota /triagem/:id

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:365` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Rota sem parâmetro (formulario-triagem) continua registrada em wmsRoutes.tsx:320, ao contrário do pedido de remoção
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:72-80 — path="triagem/:id" registrado para FormularioTriagem
  - src/features/quality/pages/FormularioTriagem.tsx:259-274 — estado próprio para !id ('Nenhuma triagem selecionada')
  - src/features/quality/pages/FormularioTriagem.tsx:276-288 — estado próprio para !triagem ('Triagem não encontrada'), sem loading infinito

### E-133. E-133 · Laudo de triagem: persistir o que o operador preencheu

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:367` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - checklist, quantidades aprovada/reprovada, volumes e categoria de defeito não são persistidos no registro da triagem
  - VisualDefectTagging sem props
  - sem validação aprovada+reprovada+conserto==total nem guarda contra data_fim já existente
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:163-168 — updateTriagem.mutateAsync({ id, resultado, observacoes, data_fim }) é tudo que é gravado
  - src/features/quality/pages/FormularioTriagem.tsx:173-189 — quando reprovado e quantidadeConserto>0, chama consertoService.registrarPlanoConserto (persiste quantidade/defeito/plano numa tabela de conserto, não no registro da triagem)
  - src/features/quality/pages/FormularioTriagem.tsx:70-84 — checklist, quantidadeAprovada/Reprovada, volumes e defectCategory ficam fora do payload de updateTriagem

### E-134. E-134 · Triagem exige lote e usa o SKU real

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:369` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criação de triagem não exige/recebe lote_id nem produto_id em produção
  - SKU/nome real do lote não é propagado na criação
  - quantidadeTotal e volumes continuam com fallback fixo 100/50
- **Evidência no HEAD:**
  - src/features/quality/pages/TriagemPage.tsx:176-190 — handleIniciarTriagem cria o evento só com { operador_id: user?.id }, sem lote_id/produto_id
  - src/services/qualityService.ts:27-39 — create aceita lote_id opcional mas nenhum caller o envia
  - src/features/quality/pages/FormularioTriagem.tsx:86-87 — quantidadeTotal = ... \|\| 100 (fallback fixo mantido)

### E-135. E-135 · Remover dado fabricado da triagem

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:371` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Precisão/XP/Combo em FormularioTriagem.tsx ainda hardcoded, não ligados a dados reais de produtividade/gamificação
  - productivity state nunca é escrito (setProductivity não é chamado)
  - grep Math.random no módulo ainda retorna 2 ocorrências, não 0 (aceite literal do item)
- **Evidência no HEAD:**
  - grep -n "Blockchain\|Auditado" src — só acha src/features/quality/components/triagem-page/TriagemListItem.tsx:95 (rótulo 'Auditado' sem Math.random); bloco 'Auditado por Blockchain ID' foi removido de VolumeContagem.tsx
  - src/features/quality/components/VolumeContagem.tsx:257-331 — botões de integridade/handoff/'não encontrado' agora têm handlers reais (onVolumeIntegrityChange, onReportMissing, onVolumeHandoff)
  - src/features/quality/pages/FormularioTriagem.tsx:331 — barra de 'Precisão' ainda fixa em width: "98%"

### E-136. E-136 · Triagem: consultas, seleção em massa e amostragem na listagem

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:373` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - qualityService.getAll sem .limit(500)/paginação server-side
  - sem getById; FormularioTriagem carrega lista inteira e faz .find()
  - botão 'Ações' em massa sem ação real (só haptics.error())
  - painel de amostragem na listagem com tamanho fixo (100) e resultado descartado
- **Evidência no HEAD:**
  - src/services/qualityService.ts:5-25 — getAll sem .limit/paginação server-side
  - src/features/quality/pages/FormularioTriagem.tsx:45,94-95 — usa useTriagens() (lista completa) e .find(t => t.id === id); não existe getById em qualityService.ts
  - src/features/quality/pages/TriagemPage.tsx:326-333 — botão 'Ações' só dispara onClick={() => haptics.error()}, sem ação nem confirmação

### E-137. E-137 · Dashboard do triador: erro tratado e realtime completo

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:375` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - DashboardTriador.tsx ignora error nas duas queries diretas (loadRecentActivity, loadTriagensHoje)
  - canal realtime do Dashboard só escuta INSERT, não reflete UPDATE de finalização
  - updateTriagem sem onError em useTriagens.ts
  - destructuring morto de updateTriagem em TriagemPage.tsx
- **Evidência no HEAD:**
  - src/features/quality/pages/TriagemPage.tsx:65,207-215 — error agora é desestruturado de useTriagens() e renderizado como estado visível ({error.message})
  - src/features/quality/pages/DashboardTriador.tsx:92-115 — loadRecentActivity/loadTriagensHoje continuam sem checar o error retornado pelo Supabase
  - src/features/quality/pages/DashboardTriador.tsx:120-137 — canal realtime escuta só event: "INSERT" em eventos_triagem; a finalização da triagem é um UPDATE (FormularioTriagem.tsx:163-168 via updateTriagem.mutateAsync)

### E-138. E-138 · Remover o mapa de calor fabricado

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:379` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum cálculo real a partir de posicoes/useEstoque; componente 100% hardcoded
- **Evidência no HEAD:**
  - src/features/inventory/components/MapaCalorOcupacao.tsx:7-12 — array zonas literal ('ZONA A (Gravação)' 92% crítico etc.) inalterado
  - src/features/inventory/components/MapaCalorOcupacao.tsx:55-60 — frase de 'Sugestão' fixa inalterada
  - src/features/inventory/pages/EstoquePage.tsx:380 — componente ainda montado sem nenhum dado real

### E-139. E-139 · Remover os alertas de perda hardcoded

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:381` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma fonte real ligada; botão Localizar sem handler; componente não removido
- **Evidência no HEAD:**
  - src/features/inventory/components/AlertaPerdaLogistica.tsx:8-25 — 2 alertas literais (VOL-0942, SKU-BRIND-01) inalterados
  - src/features/inventory/components/AlertaPerdaLogistica.tsx:34-36 — badge 'CRÍTICOS' piscando inalterado
  - src/features/inventory/components/AlertaPerdaLogistica.tsx:66-72 — botão 'Localizar' sem onClick

### E-140. E-140 · Remover a 'Sugestão IA' fabricada do mapa

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:383` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sugestão continua fabricada (ruas[0]) rotulada como IA, sem lógica real de posições livres
- **Evidência no HEAD:**
  - src/features/inventory/components/EstoqueMapaTab.tsx:57-65 — onClick monta suggested a partir de ruas[0] e dispara toast.success("IA: Melhores posições sugeridas...")
  - botão 'Sugestão IA' (linha 65) inalterado

### E-141. E-141 Bloquear/liberar em massa com guarda de saldo e confirmação

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:385` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - service não lê saldo/status atual antes de aceitar 'livre'
  - nenhum AlertDialog de confirmação em Posicoes.tsx nem EstoquePage.tsx
  - erro do insert em posicao_status_log não é verificado
- **Evidência no HEAD:**
  - src/services/inventoryService.ts:91-115 updateStatus() faz update({status}).in("id",ids) sem ler status/saldo atual de estoque_posicao antes
  - src/services/inventoryService.ts:122-129 insert em posicao_status_log sem checar error (await sem verificar retorno)
  - src/pages/Posicoes.tsx:72-79 handleBulkUpdate chama updatePosicao.mutateAsync direto; onClick em linha 212 (handleBulkUpdate("livre")) sem AlertDialog de confirmação

### E-142. E-142 Ajustes de estoque: seletor em vez de ID digitado e aprovação confirmada

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:387` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - sem AlertDialog para aprovar/rejeitar
  - sem Zod validando quantidade_nova >= 0 e diferente da anterior
  - query de ajustes (useAdjustments.ts) sem .limit(500)
- **Evidência no HEAD:**
  - src/pages/AjustesEstoque.tsx:214-274 já usa combobox (Select) de Produto e Lote com busca via useQuery, não input de ID livre — essa parte do item já estava corrigida
  - src/pages/AjustesEstoque.tsx:92-109 comentário e query de lotesDoProduto confirmam que lote_id não fica mais em string vazia
  - supabase/migrations/20260512184350_...sql:56-91 trigger_aplicar_ajuste_estoque/aplicar_ajuste_estoque() aplica quantidade_nova em lotes.quantidade_atual ao aprovar — resolve o "NÃO VERIFICADO" do item (aprovação aplica saldo, via DB trigger, não RPC)

### E-143. E-143 /inventory: sair do esqueleto ou remover a rota

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:389` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - rota /inventory não foi fundida com /inventario (/estoque) nem removida
  - botões Exportar/Nova Contagem/Filtrar/Ver detalhes sem ação
  - sem filtro real de 24h, sem isLoading/error expostos pelo hook
  - isComplete/setIsComplete/clear continuam stubs no-op
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:350-354 rota /inventory ainda viva, carregando InventoryPage.tsx, separada de /inventario (linha 176)
  - src/hooks/useInventoryCount.ts:12-31 já não é stub no-op: busca dados reais de inventario_contagens com .limit(100) — essa parte do item foi corrigida
  - src/hooks/useInventoryCount.ts:52-54 isComplete/setIsComplete/clear continuam stubs no-op; hook não expõe isLoading/error

### E-144. E-144 Posições: ações mortas, erro ignorado e detalhe com .single()

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:391` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 4 botões de PosicaoActions ainda sem implementação
  - .single() não trocado por lista em usePosicaoDetalhes
  - dialog de detalhes sem estado de erro
  - deletePosicao sem onError/confirmação/guarda de saldo e sem chamador
- **Evidência no HEAD:**
  - src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:29-47 4 botões ainda sem onClick ("Ver Rastreio", "Mover", "Separar", "Alocar Produto"); erro ainda só em console.error (linha 21)
  - src/pages/Posicoes.tsx:112-120 agora trata error com ErrorState (useEstoque) — essa parte do item foi corrigida
  - src/features/inventory/hooks/usePosicaoDetalhes.ts:24-36 ainda usa .single() em estoque_posicao, apesar do modelo permitir múltiplos saldos por posição

### E-145. E-145 Duplicidade de telas de estoque e botões decorativos

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:393` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - duplicidade /posicoes vs /estoque não resolvida
  - botão de etiquetas ainda só toast
  - InventorySessionList com botões Filter/Ver detalhes sem onClick
  - <Button className="hidden"> ainda presente em EstoquePage
  - BoxForm ainda cria 24 boxes fixos sem AlertDialog de confirmação
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:22,164-169 /posicoes continua ativa carregando Posicoes.tsx, sem redirect para /estoque (EstoquePage)
  - src/pages/Posicoes.tsx:~202 botão Etiquetas ainda só dispara toast.info(`Imprimindo ${selectedIds.length} etiquetas...`), sem ação real
  - src/features/inventory/components/inventory-page/InventorySessionList.tsx:47-49,108-115 botões Filter e "Ver detalhes" ainda sem onClick

### E-149. E-149 Transições e lock do romaneio

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:403` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - atualizarStatus sem validação de máquina de estados e sem uso de `version` para lock otimista
  - finalizar "entregue" (ShippingPage.tsx:358) não verifica romaneio_itens pendentes
- **Evidência no HEAD:**
  - src/features/shipping/services/shippingService.ts:212-233 atualizarStatus(id,status) continua fazendo update direto sem validar a máquina de estados (rascunho→confirmado→em_transito→entregue\|parcial) e sem usar a coluna version
  - src/integrations/supabase/types.ts (bloco romaneios: Row, ~linha 4450+) confirma que a coluna version: number existe na tabela romaneios, mas não é usada em atualizarStatus
  - src/features/shipping/pages/ShippingPage.tsx:358 chama atualizarStatus(r.id, "entregue") direto, sem checar romaneio_itens pendentes

### E-150. E-150 Botões e menus sem handler na expedição (inclui Cancelar)

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:405` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - ShippingPage.tsx: Agendar, Novo Romaneio, Ver Detalhes, Imprimir Romaneio, Gerar QR Codes, Gerenciar e Rastrear continuam sem ação
  - Romaneios.tsx: Imprimir Romaneio, Visualizar no Mapa e Compartilhar Rastreio continuam sem ação
- **Evidência no HEAD:**
  - src/features/shipping/pages/ShippingPage.tsx:214-220 botões "Agendar" e "Novo Romaneio" continuam sem onClick
  - src/features/shipping/pages/ShippingPage.tsx:266-275 itens de menu "Ver Detalhes", "Imprimir Romaneio", "Gerar QR Codes" continuam sem onClick; "Cancelar" (linha 277-279) agora chama setRomaneioCancelar(r), com AlertDialog de confirmação em linha 372-379 — corrigido
  - src/features/shipping/pages/ShippingPage.tsx:322-324,352-354 "Gerenciar" e "Rastrear" continuam sem onClick nesta página

### E-151. E-151 Expedição: query, erro, divisão por zero, abas vazias e duplicidade

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:407` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - .limit(500) não aplicado em shippingService.getRomaneios
  - divisão por zero não guardada em ShippingPage.tsx:300-303
  - duas abas (concluidos, agendados) sem TabsContent em ShippingPage.tsx
  - `as any[]` ainda em ShippingPage.tsx:75
  - /expedicao e /romaneios ainda duplicadas, sem canônica
  - refresh com setTimeout fixo em Romaneios.tsx:286-292
  - KPIs literais '+12%' e '88%' hardcoded em Romaneios.tsx:321,333
- **Evidência no HEAD:**
  - src/features/shipping/services/shippingService.ts:52-62 getRomaneios() faz select('_, romaneio_itens(_), comprovantes_entrega(...)') sem .limit
  - src/features/shipping/pages/ShippingPage.tsx:239-240 e src/pages/Romaneios.tsx:254-259 agora tratam error com ErrorState (antes ignorado)
  - src/pages/IntegracaoTransportadoras.tsx:199 agora renderiza erro (antes ignorado)

### E-153. E-153 Tendências e ocupação simuladas no painel inicial

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:413` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - IndexQuickStats.tsx:84 ainda tem '98.4%' hardcoded, violando o Aceite de nenhum KPI escrito no código
- **Evidência no HEAD:**
  - src/features/inventory/hooks/useEstoque.ts:124-132 comentário '(E-153): o painel inferia boxes como 82% da taxa global' e agora calcula taxaOcupacaoPortaPalete/taxaOcupacaoBox por grupo real de posições
  - src/features/dashboard/pages/DashboardPage.tsx:98-121 kpiItems não tem mais campo trend literal (12\|5\|2\|0)
  - commit 6e7ba57 'fix: remove tendencias inventadas e calcula ocupacao real por tipo (E-153) (#227)'

### E-154. E-154 Realtime dos dashboards invalida chaves inexistentes

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:415` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - src/lib/queryKeys.ts (factory central) não existe; alinhamento foi feito só inline no hook
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useRealtimeKPIs.ts:32-34 comentário '(E-154): invalidar chave inexistente nao invalida nada'
  - src/features/analytics/hooks/useRealtimeKPIs.ts:74,86,91,101,111,119,129,138 agora invalidam chaves reais: ['metricas-operacionais'], ['dashboard-stats'], ['operational-live'], ['metas-kpi'] etc.
  - commit cbe7711 'fix: usa as queryKeys reais na invalidacao realtime dos KPIs (E-154) (#218)'

### E-156. E-156 Analytics: ações que não persistem, previsão heurística rotulada como IA e duplicidade de painéis

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:419` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - painel inicial duplicado: '/' e '/dashboard' continuam ativos sobre useDashboard(), sem canônico definido
  - nenhuma query do dashboard filtra warehouse_id; decisão do dono pendente
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useCurvaABC.ts:190-196 mutationFn só invalida cache, mas comentário explica a decisão e o botão foi renomeado
  - src/features/analytics/pages/ABCAnalysisPage.tsx:57 botão diz 'Atualizar' (não mais 'Recalcular') e handleRecalcular (linhas 21-29) aguarda a mutação antes de parar o spinner
  - src/features/analytics/pages/DemandForecastPage.tsx:191,228-230 título agora diz 'estimativa heurística local' e explica o cálculo, não mais 'IA' para o heurístico; linha 91-96 estoqueError agora é checado ('if (estoqueError) throw estoqueError')
