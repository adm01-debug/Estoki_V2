# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — Recebimento e conferencia

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 2                  | 3        | 28         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F026. F026 — Recebimento conferido nunca entrava no estoque

- **Fonte:** `docs/qa/03-ACHADOS.md:253` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - handleScanLocation deve validar o código físico escaneado da posição, não pegar a primeira 'livre' por .limit(1), e não marcar locationScanned=true quando nenhuma posição é encontrada
  - Criar registro em stock_movements (padrão move_stock) para trilha de auditoria da entrada
  - Persistir o handoff para triagem (atualmente só toast em handleVolumeHandoff, linhas 109-118)
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:178-194 (comentário '// F026: registrar estoque na posicao de destino quando disponivel') faz upsert em estoque_posicao(produto_id, posicao_id=posicaoDestinoId, lote_id=id, quantidade=quantidadeConferida) com onConflict:'posicao_id,produto_id,lote_id' dentro de handleSalvar, antes do navigate
  - git log: commit 68adf29 'fix: upsert de estoque usa a chave unica real (42P10) e aplicador cobre as migrations novas'

### F027. F027 — Excluir produto apagava em cascata todo histórico de recebimento

- **Fonte:** `docs/qa/03-ACHADOS.md:262` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - A causa raiz (FK ON DELETE CASCADE em lotes.produto_id) não foi corrigida; um DELETE direto em produtos por qualquer outra via (admin, API, feature futura) ainda apaga lotes/histórico em cascata
  - Nenhuma migration adicionou soft-delete (coluna ativo/status) em produtos
- **Evidência no HEAD:**
  - src/services/productService.ts (124 linhas, lido integralmente): não existe mais nenhum método delete/remove — getAll, contarPorCurva, getById, create, update, bulkCreate, getHistory apenas; grep por '.from("produtos").delete' e 'excluirProduto/deleteProduto' em src/ não retorna nada — a UI não tem mais caminho para apagar produto
  - supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:79 ainda declara lotes.produto_id REFERENCES produtos(id) ON DELETE CASCADE — a FK perigosa continua no schema, sem migration posterior trocando para RESTRICT

### F028. F028 — Importação de NF-e não transacional, aborta no meio e não pode ser repetida

- **Fonte:** `docs/qa/03-ACHADOS.md:271` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Validar todos os itens contra produtos antes de qualquer insert
  - Mover a importação para edge function/RPC transacional (documento+itens+lotes em uma transação)
  - Upsert por access_key para tornar reenvio idempotente
- **Evidência no HEAD:**
  - src/features/receiving/components/ImportarNFDialog.tsx:81-130 continua: insere nfe_documents, depois itera nfeData.produtos em for..of inserindo nfe_items e chamando createRecebimento.mutateAsync com produto_id: prodData?.id \|\| null — sem validação prévia de que todos os SKUs existem
  - src/features/receiving/hooks/useRecebimentos.ts:49 continua lançando 'ID do produto é obrigatório' no meio do laço quando produto_id é null, sem rollback do que já foi inserido em nfe_documents/nfe_items
  - Nenhuma mudança para upsert por access_key: supabase/migrations/20260315142013_80980d25-8670-417e-8c43-8d94bc529b2e.sql:5 mantém access_key TEXT NOT NULL UNIQUE sem tratamento de conflito — reenvio da mesma NF ainda colide 23505

### F029. F029 — Finalizar troca/devolução não devolvia peça nenhuma ao estoque

- **Fonte:** `docs/qa/03-ACHADOS.md:280` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Na transição de status que representa a peça devolvida recebida, chamar move_stock (ou RPC equivalente) para dar entrada em posição de quarentena/retorno
- **Evidência no HEAD:**
  - src/hooks/useTrocasDevolucoes.ts:136-181 atualizarStatus continua fazendo apenas supabase.from('trocas_devolucoes').update(updates).eq('id', id) com status/datas/resolucao — nenhuma chamada a move_stock, rpc() ou escrita em estoque_posicao
  - grep -rn "trocas_devolucoes" em supabase/functions/ continua vazio — nenhuma edge function manipula a tabela
  - git log -- useTrocasDevolucoes.ts: único commit recente é bump de dependência (@tanstack/react-query, #56), sem alteração de lógica

### F030. F030 — Troca sem produto substituto: sem campo, sem UI, sem checagem de estoque

- **Fonte:** `docs/qa/03-ACHADOS.md:289` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar sku_substituto e quantidade_substituta na tabela trocas_devolucoes (migration nova, append-only)
  - Adicionar campo de produto substituto em src/components/trocas-page/NovoRegistroDialog.tsx
  - Validar saldo do substituto contra estoque_posicao antes de aprovar troca
- **Evidência no HEAD:**
  - grep -rn -i 'substitut' em src/ e supabase/migrations/ só retorna um comentário não relacionado em src/components/ui/**tests**/focus-visible-a11y.test.ts:31 ('um substituto visível' sobre foco de teclado) — nenhuma ocorrência de sku_substituto/produto_substituto
  - supabase/migrations/20251220120926_create_trocas_devolucoes.sql:24-60 (schema de trocas_devolucoes) continua sem coluna de substituto
  - src/components/trocas-page/NovoRegistroDialog.tsx não ganhou campo de produto substituto (não há referência no grep de 'substitut')

### F031. F031 — Devolução do mesmo item pode ser registrada infinitas vezes

- **Fonte:** `docs/qa/03-ACHADOS.md:298` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta índice único parcial (pedido, sku) para registros não recusados
  - Falta checagem em criarRegistro antes do INSERT
- **Evidência no HEAD:**
  - supabase/migrations/20251220120926_create_trocas_devolucoes.sql:66-69 — ainda só 4 índices não-únicos (tipo, status, pedido, fornecedor), nenhum UNIQUE em (pedido,sku)
  - src/hooks/useTrocasDevolucoes.ts:91-134 — criarRegistro faz INSERT direto, sem select prévio por pedido+sku
  - grep em todas as migrations que tocam trocas_devolucoes (20251220131534, 20260317222353, 20260317224322, 20260404160621, 20261122134000) — nenhuma cria índice único nem constraint de negócio

### F130. F130 — Operador não pode criar/conferir recebimento (RLS admin/supervisor) sem aviso

- **Fonte:** `docs/qa/03-ACHADOS.md:1286` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma mudança de policy/role para operador de recebimento (rota ainda sem gate)
  - Mensagens de erro (useRecebimentos.ts, ConferenciaRecebimento.tsx) continuam genéricas/descartadas, sem expor 42501 ou outro código
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:81-90 — rota /recebimento continua sem ProtectedRoute/allowedRoles
  - supabase/migrations/20260516140930_06010ed1-5d32-4d8d-9c17-6c2c9a3a68b6.sql — policies de lotes (INSERT/UPDATE) continuam restritas a has_role admin/supervisor
  - src/features/receiving/hooks/useRecebimentos.ts:63-65 — onError ainda mostra texto genérico "Falha ao registrar", sem expor o código do erro (42501)

### F131. F131 — Status 'quarentena' renderizado como 'Aguardando' e não contado

- **Fonte:** `docs/qa/03-ACHADOS.md:1295` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar 'quarentena' a StatusRecebimento, statusConfig (RecebimentoPage.tsx e conferenciaHelpers.ts) e ao objeto counts/contagens
  - Criar aba/filtro de UI para 'quarentena' em RecebimentoPage.tsx
- **Evidência no HEAD:**
  - src/features/receiving/pages/RecebimentoPage.tsx:34-41 — type StatusRecebimento ainda termina em 'cancelado', sem 'quarentena'
  - src/features/receiving/pages/RecebimentoPage.tsx:51,65,307 — statusConfig só tem 7 chaves (sem quarentena) e o fallback `statusConfig[item.status] \|\| statusConfig.aguardando` persiste
  - src/features/receiving/pages/RecebimentoPage.tsx:109-124 — objeto `counts` não tem chave 'quarentena' nem 'cancelado'; `if (r.status in counts)` descarta ambos da soma das abas

### F132. F132 — Lote consumido pelo picking aparece como divergência de recebimento

- **Fonte:** `docs/qa/03-ACHADOS.md:1304` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar migration com coluna quantidade_conferida em lotes
  - Gravar quantidade_conferida na conferência (ConferenciaRecebimento.tsx:172-178) em vez de sobrescrever quantidade_atual
  - Usar quantidade_conferida (não quantidade_atual) em useDivergencias.ts:103 e no cálculo de divergência de RecebimentoPage.tsx
- **Evidência no HEAD:**
  - src/hooks/useDivergencias.ts:100-101 — `recebida = lote.quantidade_atual \|\| 0` ainda usada para calcular divergência de fornecedor
  - src/services/batchService.ts:76-98 — `updateQuantity` continua lendo/escrevendo `quantidade_atual` como saldo corrente (picking/consumo), sem coluna separada
  - src/features/receiving/pages/RecebimentoPage.tsx:308-466 — divergência da tela de recebimento ainda comparada/exibida via `item.quantidade_atual` vs `qtdPedida`

### F133. F133 — Recebimento duplicado do mesmo lote (falta unicidade de numero_lote)

- **Fonte:** `docs/qa/03-ACHADOS.md:1313` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Tratar o código 23505 no fluxo de novo recebimento (NovoRecebimentoDialog.tsx / useRecebimentos.ts) com mensagem amigável de 'lote já cadastrado'
- **Evidência no HEAD:**
  - supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:90 — tabela `lotes` HOJE tem `UNIQUE(produto_id, numero_lote)` (contradiz o achado, que dizia não haver UNIQUE); `git blame` mostra essa linha já no commit mais antigo visível no log (52b02f6, 2026-11-12), antes da data do achado (22-23/11)
  - supabase/migrations/20260515144649_78c67800-4aac-4ed3-b0c7-50a01e9ee3b6.sql:35 — índice `idx_lotes_numero` continua não-único, mas coexiste com a UNIQUE da criação da tabela
  - grep por '23505' e 'já cadastrado' em src/services/receivingService.ts e nos componentes de novo recebimento (NovoRecebimentoDialog.tsx, novo-recebimento/*.tsx) não retorna nada — nenhum tratamento de erro de duplicidade na UI

### F134. F134 — Conferência não é cega, embora auditoria interna diga 'Implementado'

- **Fonte:** `docs/qa/03-ACHADOS.md:1322` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Implementar modo cego real em ConferenciaRecebimento.tsx/VolumeContagem.tsx (esconder quantidadeEsperada/qtdEsperada até a confirmação de cada volume)
  - Corrigir AuditoriaEnterpriseViewer.tsx:29, que afirma 'Implementado' com um caminho de arquivo inexistente
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:369-370 — ainda exibe 'Quantidade Esperada' / `{quantidadeEsperada} unidades` sem nenhum modo cego
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:413 — `qtdEsperada` continua sendo passada para VolumeContagem
  - src/features/quality/components/VolumeContagem.tsx:22,233 — exibe 'Esperado: {volume.qtdEsperada} un' por volume

### F135. F135 — Recebimento de até 100 unidades trava o stepper e exibe alerta falso de volume não localizado

- **Fonte:** `docs/qa/03-ACHADOS.md:1331` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Renderizar VolumeContagem também com volumes.length===1, ou marcar automaticamente o volume único como conferido quando a quantidade total bate com a esperada
- **Evidência no HEAD:**
  - src/components/conferencia/ConferenciaForm.tsx:57 — `VolumeContagem` só é montado quando `volumes.length > 1`
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:59 — `numVolumes = Math.max(1, Math.ceil(quantidadeEsperada / 100))` gera 1 volume para quantidadeEsperada<=100, então o componente não renderiza e `onVolumeConfirm` nunca é chamado
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:238-253 — `currentStep` fica em 1 (`allVolumesConferidos` nunca true) e `volumesNaoEncontrados = volumes.filter(v=>!v.conferido).length` fica em 1 para sempre nesse caso

### F136. F136 — Conferência salva sem autor, peso e embalagem; assinatura sobrescreve observações

- **Fonte:** `docs/qa/03-ACHADOS.md:1340` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Incluir conferido_por (via auth.getUser()) no update da conferência
  - Dar persistência própria a peso e embalagem
  - Dar coluna própria à assinatura, propagar erro do update em vez de toast de sucesso incondicional, e then ligar o diálogo a algum fluxo real
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:178-183 — `.update({ quantidade_atual, observacoes_conferencia, status, data_conferencia })` continua sem `conferido_por`
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:44-45,407,409 — `pesoConferido` e `tipoEmbalagem` continuam só em estado local / props, nunca entram no `.update()`
  - src/components/conferencia/AssinaturaConferenciaDialog.tsx:63-69 — update ainda sobrescreve `observacoes_conferencia` com `Assinatura digital registrada: ${assinaturaUrl}`

### F137. F137 — Sem controle de concorrência nem máquina de estados aplicada na conferência

- **Fonte:** `docs/qa/03-ACHADOS.md:1349` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Mover a conferência (e updateQuantity) para RPC que valide a transição contra loteTransitions e use UPDATE ... WHERE id=$1 AND version=$2
- **Evidência no HEAD:**
  - src/lib/state-machines.ts:17-25 — `loteTransitions` continua existindo com 'conferido: []'
  - `grep -rln 'state-machines\|loteTransitions\|canTransition' src/` fora do próprio arquivo não retorna nenhum consumidor
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:177-183 — `.update(...).eq('id', id)` continua sem filtro de status nem de version, sem checar transições

### F138. F138 — Quantidade conferida sem validação de domínio (negativo/excesso passam, zero é impossível)

- **Fonte:** `docs/qa/03-ACHADOS.md:1358` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Validar quantidade conferida com zod (inteiro >= 0) e refletir no Input (min=0)
  - Adicionar CHECK (quantidade_atual >= 0) em nova migration para lotes
  - Substituir a trava do botão em zero por estado explícito de 'conferência iniciada'
- **Evidência no HEAD:**
  - src/components/conferencia/ConferenciaForm.tsx:68-71 — Input type=number sem min/max continua
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:175 — comparação continua só de igualdade (`=== quantidadeEsperada ? 'conferido' : 'divergencia'`)
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:428 — botão continua desabilitado só em `quantidadeConferida === 0`

### F139. F139 — Status 'recebido' inalcançável pela interface de trocas/devoluções

- **Fonte:** `docs/qa/03-ACHADOS.md:1367` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Incluir 'recebido' como passo próprio em statusWorkflow e no mapeamento bidirecional de RegistroCard.tsx
- **Evidência no HEAD:**
  - src/components/trocas/RegistroCard.tsx:19-27 — `mapStatusToUI` continua mapeando 'em_transito' e 'recebido' ambos para 'enviado'
  - src/components/trocas/WorkflowProgress.tsx:5-10 — `statusWorkflow` continua com só 5 passos (pendente, em_analise, autorizado, enviado, concluido), sem 'recebido'
  - src/components/trocas/RegistroCard.tsx:31-39 — `mapUIStatusToDB` continua sem produzir 'recebido' (mapeia 'enviado' só para 'em_transito')

### F140. F140 — Quantidade em trocas/devoluções aceita 0, negativo, decimal e notação científica sem aviso

- **Fonte:** `docs/qa/03-ACHADOS.md:1376` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Validar com Zod (z.number().int().positive().max(...)) antes do insert
  - Adicionar CHECK (quantidade > 0) na tabela trocas_devolucoes em nova migration
- **Evidência no HEAD:**
  - src/components/trocas-page/NovoRegistroDialog.tsx:58 — `quantidade: parseInt(quantidade)` sem validação de domínio
  - src/components/trocas-page/NovoRegistroDialog.tsx:210 — botão só é desabilitado por `!quantidade` (string vazia), '0' continua truthy e passa
  - `grep -n 'zod\|z\.'` em NovoRegistroDialog.tsx não retorna nada — nenhuma validação Zod no arquivo

### F141. F141 — UPDATE de status sem guarda de concorrência em trocas_devolucoes

- **Fonte:** `docs/qa/03-ACHADOS.md:1385` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar .eq('status', statusAtual) no update do hook, tratando 0 linhas afetadas como conflito
  - Adicionar trigger/constraint no banco validando transições permitidas de status
- **Evidência no HEAD:**
  - src/hooks/useTrocasDevolucoes.ts:153-158 — atualizarStatus faz `.update(updates).eq("id", id)` sem `.eq("status", statusAtual)`, nenhuma verificação do status atual antes de gravar
  - supabase/migrations/20260317222353_2deb04fd-97c5-43ca-8528-ada5034faa67.sql:124-126 — policy de UPDATE em trocas_devolucoes checa só papel: `USING (has_role(...'admin') OR has_role(...'supervisor'))`, sem condição de transição
  - Busca por trigger BEFORE UPDATE de transição de estado em supabase/migrations/: nenhum resultado

### F142. F142 — Avanço de status em registro inexistente/invisível reporta sucesso falso

- **Fonte:** `docs/qa/03-ACHADOS.md:1394` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Usar .update(...).eq('id', id).select().single() e tratar PGRST116 (zero linhas) como conflito de concorrência, com refetch
- **Evidência no HEAD:**
  - src/hooks/useTrocasDevolucoes.ts:153-171 — update sem `.select()`/contagem; só `if (updateError) throw` é checado, depois estado local é atualizado e toast 'Status atualizado' disparado incondicionalmente

### F143. F143 — Falha ao registrar fecha o formulário e descarta o que foi digitado

- **Fonte:** `docs/qa/03-ACHADOS.md:1403` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - onSave precisa propagar o retorno de criarRegistro (registro \| null) e o dialog só deve fechar/limpar quando não for null
- **Evidência no HEAD:**
  - src/hooks/useTrocasDevolucoes.ts:125-133 — criarRegistro captura erro, mostra toast e `return null` sem relançar
  - src/pages/TrocasDevolucoes.tsx:81-88 — handleNovoRegistro só faz `await criarRegistro(input)` dentro de try/finally, ignora o retorno
  - src/components/trocas-page/NovoRegistroDialog.tsx:51-73 — handleSave chama `await onSave(...)` e, na linha seguinte, incondicionalmente `setOpen(false)` e zera os 9 campos, sem checar se a gravação deu certo (onSave tipado como `Promise<void>`, interface linha 35)

### F144. F144 — Ausência de prazo/SLA em trocas e devoluções

- **Fonte:** `docs/qa/03-ACHADOS.md:1412` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Coluna prazo_limite (data_abertura + prazo por motivo) ausente
  - Sem marcação visual de vencidos no RegistroCard nem contador de vencidos na barra de KPIs
- **Evidência no HEAD:**
  - grep -rniE "prazo\|deadline\|sla_\|dias_" em src/pages/TrocasDevolucoes.tsx, src/pages/DashboardTrocas.tsx, src/hooks/useTrocasDevolucoes.ts, src/components/trocas, src/components/trocas-page — zero ocorrências
  - supabase/migrations/20251220120926_create_trocas_devolucoes.sql:44-47 — colunas de data são só status/data_abertura/data_analise/data_resolucao, sem prazo_limite

### F145. F145 — Recusa sem justificativa, sem confirmação e irreversível

- **Fonte:** `docs/qa/03-ACHADOS.md:1421` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta sub-dialog pedindo justificativa textual e passando-a como 3º argumento de atualizarStatus
  - Falta ação de reabertura de registro recusado (ex.: botão admin que chama atualizarStatus(id, "em_analise"))
- **Evidência no HEAD:**
  - src/components/trocas-page/DetalheRegistroDialog.tsx:210-211 — botão destrutivo chama direto `onStatusChange(registro.id, "recusado")` sem dialog de confirmação
  - src/pages/TrocasDevolucoes.tsx:89-92 — handleStatusChange chama `atualizarStatus(id, newStatus)` com 2 argumentos; o 3º parâmetro `resolucao` do hook (useTrocasDevolucoes.ts:136-151) nunca é preenchido por nenhum chamador
  - src/components/trocas-page/DetalheRegistroDialog.tsx:205 — guard `uiStatus !== "concluido" && uiStatus !== "recusado"` esconde os botões de ação após recusa, sem caminho de reabertura

### F146. F146 — aberto_por nunca é preenchido: sem autoria e RLS morta

- **Fonte:** `docs/qa/03-ACHADOS.md:1430` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta `ALTER COLUMN aberto_por SET DEFAULT auth.uid()` em nova migration (ou gravar aberto_por: user.id no insert)
  - Falta gravar analisado_por = auth.uid() em atualizarStatus quando status vira em_analise/aprovado/recusado
- **Evidência no HEAD:**
  - src/hooks/useTrocasDevolucoes.ts:97-110 — insert lista 11 colunas; aberto_por e analisado_por não estão entre elas
  - supabase/migrations/20251220120926_create_trocas_devolucoes.sql:50 — coluna `aberto_por UUID REFERENCES auth.users(id)` sem DEFAULT
  - supabase/migrations/20260317224322_5c2deaa6-28a9-4c42-b5ea-7acc9bba739c.sql:14-20 (policy 'Users can view relevant trocas_devolucoes') — SELECT depende de `aberto_por = auth.uid() OR admin OR supervisor`, mas a coluna nunca é gravada

### F147. F147 — Listagem de trocas/devoluções carrega a tabela inteira sem limite

- **Fonte:** `docs/qa/03-ACHADOS.md:1439` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta `.limit(500)` com paginação por keyset (created_at) na query de fetchRegistros
  - Falta migrar o hook para TanStack Query (cache compartilhado por queryKey) em vez de duas instâncias de estado local entre /trocas e /trocas-dashboard
- **Evidência no HEAD:**
  - grep '\.limit(' em src/hooks/useTrocasDevolucoes.ts — vazio
  - src/hooks/useTrocasDevolucoes.ts:71-74 — query é `.select("*").order("created_at", {ascending:false})` sem paginação
  - src/pages/TrocasDevolucoes.tsx:293-301 — renderização é `.map` direto sem virtualização

### F148. F148 — Valor e crédito nunca são capturados; gerarCredito é código morto

- **Fonte:** `docs/qa/03-ACHADOS.md:1448` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta campo de valor unitário no formulário NovoRegistroDialog.tsx e passá-lo no input de criarRegistro
  - Falta UI (botão) no DetalheRegistroDialog.tsx chamando gerarCredito, ou decisão do dono de remover gerarCredito + KPI de créditos se a feature não for necessária
- **Evidência no HEAD:**
  - grep 'gerarCredito' em src/ — só a definição (useTrocasDevolucoes.ts:183) e o retorno no objeto do hook (linha 271); nenhum chamador em componentes
  - src/components/trocas-page/NovoRegistroDialog.tsx:39-73 — campos de estado são tipo, pedido, cliente, produto, sku, quantidade, fornecedor, motivo, descricaoProblema; não há campo de valor_unitario
  - src/hooks/useTrocasDevolucoes.ts:92 — `valorTotal = input.valor_unitario ? ... : undefined`, sempre undefined pois o input nunca traz valor_unitario

### F291. F291 — NF-e de produto vendido por peso aborta a importação e o lote nasce 100% conferido

- **Fonte:** `docs/qa/03-ACHADOS.md:2990` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Math.round ainda zera item fracionado (qCom<1) e aborta o laço de importação via throw em useRecebimentos.ts:50-51
  - quantidade_pedida existe como coluna mas a importação de NF-e grava o mesmo valor nela e em quantidade/quantidade_atual, não separando pedido de conferido
- **Evidência no HEAD:**
  - src/features/receiving/components/ImportarNFDialog.tsx:124 — quantidade: Math.round(produto.quantidade)
  - src/features/receiving/components/ImportarNFDialog.tsx:128 — status: "recebido" já na importação
  - src/features/receiving/hooks/useRecebimentos.ts:50-51 — if ((novo.quantidade \|\| novo.quantidade_inicial) <= 0) throw new Error("Quantidade deve ser maior que zero")

### F292. F292 — Lista de recebimento sem limite/paginação e realtime nunca habilitado

- **Fonte:** `docs/qa/03-ACHADOS.md:2999` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Consulta sem .limit()/paginação e sem recorte por status/data
  - enableRealtime sem nenhum chamador ativo
  - tabela lotes fora da publication supabase_realtime
- **Evidência no HEAD:**
  - src/services/receivingService.ts:10-13 — select("*, produto:produtos(nome, sku)") em 'lotes' sem .limit()
  - src/features/receiving/hooks/useRecebimentos.ts:12-13 — useEffect só assina realtime if (!options?.enableRealtime) return
  - grep em src: useRecebimentos() chamado em 5 arquivos (DashboardPage.tsx:42, ImportarNFDialog.tsx:40, NovoRecebimentoDialog.tsx:46, ConferenciaRecebimento.tsx:39, RecebimentoPage.tsx:78) — nenhum passa { enableRealtime: true }

### F293. F293 — Duas migrations criam a mesma tabela/enums de trocas_devolucoes; a segunda aborta

- **Fonte:** `docs/qa/03-ACHADOS.md:3008` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Recriar o banco do zero ainda quebra em 'type already exists' na segunda migration
  - Nenhuma migration normaliza/remove a duplicata (append-only)
- **Evidência no HEAD:**
  - supabase/migrations/20251220120926_create_trocas_devolucoes.sql:3,4,13 — CREATE TYPE public.tipo_registro_td / status_registro_td / motivo_td
  - supabase/migrations/20251220120926_create_trocas_devolucoes.sql:24 — CREATE TABLE IF NOT EXISTS public.trocas_devolucoes
  - supabase/migrations/20251220131534_db6fc727-11ce-4564-950a-f265c5c097e0.sql:2,4,13 — repete CREATE TYPE public.tipo_registro_td / status_registro_td / motivo_td (CREATE TYPE não aceita IF NOT EXISTS)

### F294. F294 — Erro cru na tela e sem botão de nova tentativa em Trocas e Devoluções

- **Fonte:** `docs/qa/03-ACHADOS.md:3017` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem mapeamento de código de erro (401 → /auth, demais → mensagem amigável)
  - refetch exportado e não consumido pela tela
- **Evidência no HEAD:**
  - src/hooks/useTrocasDevolucoes.ts:81 — setError(err instanceof Error ? err.message : String(err)) (mensagem técnica crua)
  - src/pages/TrocasDevolucoes.tsx:276-282 — ) : error ? (<Card>...<p className="text-destructive">{error}</p>...) (mensagem impressa direto, sem botão de retry)
  - src/hooks/useTrocasDevolucoes.ts:268 — refetch: fetchRegistros é exportado

### F295. F295 — Exportação CSV de Trocas e Devoluções sem defesa contra fórmula e limitada à aba ativa

- **Fonte:** `docs/qa/03-ACHADOS.md:3026` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma sanitização contra CSV/fórmula injection
  - Export continua restrito à aba/filtro ativo
- **Evidência no HEAD:**
  - src/pages/TrocasDevolucoes.tsx:107 — const rows = filteredRegistros.map(...) (fonte é a lista filtrada, não registros)
  - src/pages/TrocasDevolucoes.tsx:96,108 — headers[0]="ID" mas rows mapeia r.pedido na mesma posição
  - src/pages/TrocasDevolucoes.tsx:119-123 — csvContent só envolve células em aspas e duplica aspas internas; nenhum prefixo defensivo para células iniciadas por = + - @

### F296. F296 — Jornada de Trocas e Devoluções sem teste, sem Zod e sem i18n

- **Fonte:** `docs/qa/03-ACHADOS.md:3035` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum teste de unidade para mapStatusToUI/mapUIStatusToDB/counts
  - 'any' presente nos dois arquivos citados
  - Tela sem t() em nenhum dos 3 idiomas
- **Evidência no HEAD:**
  - find -iname '_troca_' no repo — nenhum arquivo em **tests** ou _.test._/_.spec._ para a feature
  - grep 'useTranslation\|t("' em useTrocasDevolucoes.ts, TrocasDevolucoes.tsx e src/components/trocas/ — nenhuma ocorrência de i18next (apenas falsos positivos como link.download e doc.text)
  - src/hooks/useTrocasDevolucoes.ts:142 — const updates: Record<string, any> = { status }
