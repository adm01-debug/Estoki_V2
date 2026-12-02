# Plano de 200 etapas (navegação e usabilidade) — 4 · Otimização de fluxos complexos (U-121 a U-150)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 5                  | 4        | 21         | 0                |

Etapas de `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md` cuja ação ou aceite **não** está implementada no HEAD.

### U-121. U-121 Corrigir useBlocker sem data router

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:366` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Nenhuma alternativa a useBlocker implementada
  - Comportamento em runtime (dev server) não verificado nesta auditoria — só a ausência de mudança estrutural está confirmada estaticamente
- **Evidência no HEAD:**
  - src/App.tsx:2,22,75 — ainda `<BrowserRouter>` (import de react-router-dom), nenhum createBrowserRouter
  - package.json:162 — "react-router-dom": "^7.18.5"
  - src/hooks/useUnsavedChanges.ts:2,23 — useBlocker continua chamado diretamente

### U-122. U-122 Migrar para data router (createBrowserRouter)

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:368` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma migração para createBrowserRouter/RouterProvider; rotas em src/routes/*.tsx continuam como <Route> dentro de BrowserRouter
  - Mudança de arquitetura permanece decisão do dono, não executada
- **Evidência no HEAD:**
  - src/App.tsx:2,22,75 — `<BrowserRouter>...</BrowserRouter>`, sem RouterProvider
  - grep -rn createBrowserRouter src/ → 0 ocorrências

### U-123. U-123 LeaveGuard nas telas de ação irreversível que não têm

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:370` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - PickingPage.tsx e AjustesEstoque.tsx continuam sem <LeaveGuard>
  - 21 diálogos com Input fora de <form> do achado original não foram re-verificados nesta auditoria
- **Evidência no HEAD:**
  - src/pages/Posicoes.tsx:74-77 — handleBulkUpdate agora envolve updatePosicao.mutateAsync em try/catch
  - src/pages/Posicoes.tsx:201,211 — botões de bulk update com disabled={updatePosicao.isPending}
  - grep -n LeaveGuard src/features/picking/pages/PickingPage.tsx → 0 ocorrências

### U-126. U-126 Desfazer em vez de confirmar onde é possível

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:376` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum toast com action 'Desfazer' implementado em nenhum ponto do repositório
- **Evidência no HEAD:**
  - src/pages/notifications/NotificationsPage.tsx:128,134,139,144 — toast.success(...) simples, sem {action:{label:'Desfazer'}}
  - src/components/common/SavedFiltersManager.tsx:78,95 — toast.success ao salvar/remover filtro, sem action de desfazer
  - grep -rn "action: {" src/ --include=*.tsx \| grep -i 'desfazer\\|undo' → 0 ocorrências em todo o repo

### U-127. U-127 Botão de ação fica desabilitado enquanto a mutação corre

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:378` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - DeviceManagement.tsx (remover dispositivo confiável) continua sem guarda isPending
  - Outros consumidores de .mutate fora dos 3 arquivos citados não foram todos auditados
- **Evidência no HEAD:**
  - src/pages/Posicoes.tsx:70,201,211 — handleBulkUpdate com guarda isPending e botões disabled={updatePosicao.isPending}
  - src/features/inventory/pages/EstoquePage.tsx:70,339,352 — mesmo padrão aplicado
  - src/components/security/DeviceManagement.tsx:211 — onClick={() => removeDeviceMutation.mutate(device.id)} sem disabled/isPending (grep isPending no arquivo = 0)

### U-128. U-128 Rascunho automático de fluxo interrompido

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:382` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - src/hooks/useDraft.ts não existe; estado dos formulários permanece só em useState, sem persistência
- **Evidência no HEAD:**
  - find src -iname 'useDraft*' → nenhum arquivo encontrado
  - grep -n 'localStorage\\|sessionStorage\\|rascunho\\|draft\\|Draft' src/features/quality/pages/FormularioTriagem.tsx → 0 ocorrências
  - grep -n 'localStorage\\|sessionStorage\\|rascunho\\|draft\\|Draft' src/features/receiving/pages/ConferenciaRecebimento.tsx → 0 ocorrências

### U-129. U-129 Aviso de retomada ao reabrir o fluxo

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:384` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum banner de retomada implementado; depende de U-128 (idx 317), ausente
- **Evidência no HEAD:**
  - Pré-requisito direto de U-128 (idx 317), confirmado nao_implementado: sem mecanismo de rascunho, não há nada para detectar no mount
  - grep -in 'retomar\\|em andamento\\|rascunho' src/features/quality/pages/FormularioTriagem.tsx → 0 ocorrências

### U-130. U-130 Barra de progresso persistente nos 2 fluxos longos

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:386` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - FormularioTriagem.tsx não migrou para PersistentStepper; StepProgress.tsx não foi removido
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:36,294 — ainda importa e renderiza <StepProgress steps={steps} currentStep={currentStep} className="mb-8" />
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:30,289 — usa <PersistentStepper>, que é sticky por padrão (src/components/molecules/navigation/PersistentStepper.tsx:23,31: `sticky = true` → `sticky && "sticky top-16"`)
  - src/components/common/StepProgress.tsx — sem nenhuma classe 'sticky'; grep -rln StepProgress src/ mostra como único consumidor externo FormularioTriagem.tsx (não foi eliminado)

### U-131. U-131 — Progresso numérico além do visual

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:388` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum texto 'Etapa N de M · <nome>' no breakpoint mobile de PersistentStepper.tsx (usado em ConferenciaRecebimento)
- **Evidência no HEAD:**
  - src/components/molecules/navigation/PersistentStepper.tsx:58 — `<div className="hidden sm:block">` ainda envolve label e descrição; abaixo de `sm` só o círculo numérico/check (linhas 47-57) fica visível, sem nenhum texto tipo 'Etapa X de Y'.
  - src/components/molecules/navigation/PersistentStepper.tsx usado só em src/features/receiving/pages/ConferenciaRecebimento.tsx:289 (`<PersistentStepper steps={steps} currentStep={currentStep} />`) — é a tela mobile de conferência citada no achado.
  - FormularioTriagem.tsx não usa mais PersistentStepper e sim src/components/common/StepProgress.tsx (import em FormularioTriagem.tsx:36, render em :294), que sempre mostra o label (StepProgress.tsx:50-59, sem `hidden sm:block`) — ou seja, a tela de triagem já não tem esse problema, mas a de recebimento (o alvo citado) continua exatamente como descrito.

### U-132. U-132 — Etapas concluídas são clicáveis para revisão

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:390` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - onStepClick/navegação direta por etapa concluída continua ausente em ambos os componentes de stepper (PersistentStepper e StepProgress).
  - Correção da evidência original: a tela de Triagem usa StepProgress.tsx, não PersistentStepper.tsx (que é da Conferência de Recebimento); a conclusão do achado não muda.
- **Evidência no HEAD:**
  - src/components/molecules/navigation/PersistentStepper.tsx:46 — `onClick={() => haptics.light()}` é o único handler do círculo da etapa; não existe prop `onStepClick` na interface (linhas 12-17) nem navegação condicionada a `index < currentStep`.
  - src/features/quality/pages/FormularioTriagem.tsx:570-577 — botão 'Voltar' só faz `setActiveStep((prev) => prev - 1)`, ou seja, volta 1 etapa por clique; não há forma de saltar direto para uma etapa concluída.
  - Nenhuma rota usa parâmetro `?etapa=` (grep por esse padrão não retornou ocorrência em src/features/quality).

### U-133. U-133 — Bloqueio de avanço explicado no ponto de ação

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:392` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Checklist de pendências com link/scroll+focus até o campo que falta continua inexistente; mensagem permanece genérica.
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:624-629 — mensagem genérica `Complete todos os requisitos da {steps[activeStep].label}`, sem listar qual item específico falta.
  - src/features/quality/pages/FormularioTriagem.tsx:232-247 — `canGoNext` (lógica que hoje fica nessas linhas, não mais em :204-218 por deslocamento do arquivo) só retorna um booleano por `switch(activeStep)`, sem derivar a lista de pendências.
  - `grep -n "scrollIntoView\\|focus()" FormularioTriagem.tsx` não encontrou nenhuma ocorrência — não há link/scroll até o campo pendente.

### U-134. U-134 — Tempo estimado real em vez de valor fixo

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:394` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Cálculo real a partir de `productivity`/histórico continua inexistente; valores permanecem fixos.
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:304-305 — `taktTime={activeStep === 4 ? "0:42" : "---"}` e `tempoEstimado={activeStep === 4 ? "08:15" : "---"}` continuam hardcoded, exatamente como descrito no achado (linhas deslocadas de 258-259 para 304-305).
  - `productivity` (state em FormularioTriagem.tsx:84, `{ itemsPerHour: 0, efficiency: 100 }`) é declarado mas nunca usado para calcular taktTime/tempoEstimado — fica um valor morto.

### U-135. U-135 — Validação de scan real no Picking

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:396` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Não há comparação de `confirmQty` contra `activeTask.quantidade` — só valida `qty > 0`.
  - Não existe opção 'registrar divergência' quando scan ou quantidade não conferem.
  - Botão de scanner não abre a câmera real em /scanner; compara apenas o texto do input.
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx:70-82 — `isScannedCodeFromTask` compara `scannedCode` contra `produto_sku`, `produto_barcode`, `produto_id` e `posicao_origem_codigo` da tarefa; não há mais `setScannedCode("PROD-SCAN-OK")` fixo.
  - PickingPage.tsx:84-107 (`handleConfirm`) bloqueia a confirmação se `!isScannedCodeFromTask` (linhas 93-96) e também valida quantidade > 0 (linhas 87-91); botão de confirmar fica `disabled` sem `isScannedCodeFromTask` (linha 237).
  - git log -S "PROD-SCAN-OK" -- src/features/picking/pages/PickingPage.tsx → commit 2c4d782 'fix(picking): valida o codigo escaneado contra o produto da tarefa (#185)' é quem corrigiu a parte principal do achado.

### U-136. U-136 — Fluxo de divergência sem sair do fluxo principal

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:398` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Não há Sheet lateral dedicada nem parâmetro `?painel=divergencia`; divergência não tem sub-fluxo próprio de registro (motivo, evidência).
  - Comportamento exato do achado original ('leva a outra rota') não é reproduzível no HEAD atual; a navegação observada aponta para a própria tela de conferência.
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:152-217 (`handleSalvar`) — a divergência (`quantidadeConferida !== quantidadeEsperada`) é hoje calculada e salva dentro da própria tela de conferência (`novoStatus = ... ? 'conferido' : 'divergencia'`), sem navegar para outra rota no meio do fluxo; o botão final só muda o texto para 'Registrar Divergência' (linha 436).
  - src/features/receiving/pages/RecebimentoPage.tsx:428-441 — a partir da lista, 'Resolver Divergência' navega para `/recebimento/conferencia/${item.id}` (a própria tela de conferência), não para uma página avulsa desconectada do contexto.
  - grep por `painel=divergencia` e `Sheet` em src/features/receiving não retornou nenhuma ocorrência — o padrão sugerido (Sheet lateral com `?painel=divergencia`) não existe.

### U-137. U-137 — Fila de trabalho substitui a volta à lista a cada item

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:400` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Botão/ação 'Próximo item da fila' e navegação com `replace: true` para o próximo id continuam ausentes.
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:200 — `setTimeout(() => navigate("/triagem"), 3000);` (fluxo aprovado) e :211 — `navigate("/triagem");` (fluxo reprovado); ambos voltam para a lista, sem opção 'Próximo item da fila' (linhas deslocadas de 175/182 para 200/211, mesmo comportamento).
  - grep por 'proximoId', 'Próximo item', 'next.*queue' em src/features/quality não encontrou nenhuma implementação de fila.
  - src/features/quality/pages/TriagemPage.tsx:98-122 (`filteredAndSortedItems`) calcula a lista filtrada/ordenada, mas nada em FormularioTriagem.tsx consome esse filtro para calcular o próximo id.

### U-138. U-138 — Mesma fila no Picking e na Conferência

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:402` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Padrão de fila (pedido em U-137) não foi replicado em nenhuma das duas telas.
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx:101 — `setActiveTask(null)` dentro de `handleConfirm` zera a tarefa ativa e volta para a lista (linha deslocada de :75 para :101, mesmo efeito), sem oferecer próxima tarefa da fila.
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:207 — `navigate("/recebimento")` ao final de `handleSalvar` (linha deslocada de :175 para :207), sem botão secundário 'Voltar para a lista' nem fila de próximos itens.
  - Nenhum dos dois arquivos usa um hook ou helper compartilhado de 'fila' (confirmado por grep, sem resultado para padrão de fila/próximo item).

### U-139. U-139 — Resumo antes de confirmar nas ações irreversíveis

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:404` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Passo de revisão com valores e deltas antes do submit continua inexistente.
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:422-438 — botões 'Cancelar' e 'Confirmar Conferência'/'Registrar Divergência' ficam lado a lado (`flex gap-3 pt-4`) sem nenhum passo intermediário de revisão (linha deslocada de :390 para :422-438).
  - Os dados de quantidade (`quantidadeConferida`, linha 43), peso (`pesoConferido`, linha 44), embalagem (`tipoEmbalagem`, linha 45) e volumes (`volumes`, linha 51) já existem no componente, mas não são exibidos num resumo/'delta vs esperado' antes do clique final — são só passados direto para `handleSalvar` (linhas 403-420).
  - grep por 'Revisar' e 'Resumo' no arquivo não retornou nenhuma ocorrência.

### U-140. U-140 — Estado 'em andamento' visível na lista de origem

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:406` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem rascunho local de conferência (pré-requisito U-128, também ausente) não há como marcar 'conferência em andamento' nem oferecer 'Retomar' na lista.
- **Evidência no HEAD:**
  - src/features/receiving/pages/RecebimentoPage.tsx:203-289 — as abas de filtro (`role="group"`) são: todos, aguardando, em_transito, recebido, em_conferencia, divergencia; não existe aba/indicador de 'sua conferência pendente'.
  - grep por 'rascunho' e 'localStorage' em src/features/receiving não retornou nenhuma ocorrência — não há rascunho local (pré-requisito citado como U-128) para marcar as linhas.

### U-141. U-141 Fluxos paralelos identificados por aba do browser

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:408` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - useBroadcast não é usado em nenhuma página (zero integração ponta a ponta).
  - Nenhuma chave de rascunho por sessionStorage por aba.
  - Nenhum BroadcastChannel nomeado 'estoki-flows' avisando aba duplicada.
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx:33-36 (useState local, sem sessionStorage por aba)
  - src/hooks/useBroadcast.ts:1-11 (hook genérico existe, mas grep -rn "useBroadcast" src só retorna o próprio arquivo — 0 chamadores)
  - grep -rn "estoki-flows" em todo src: nenhuma ocorrência

### U-142. U-142 zenMode da Triagem persistido e saindo com Esc

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:410` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - zenMode não persiste (recarregar a página sai do modo, linha 80)
  - sem handler de Esc nem registro em overlayStack
  - sem chip 'Modo foco · Esc para sair' visível no JSX (linhas 272-285 só têm o botão de toggle, sem chip)
- **Evidência no HEAD:**
  - src/features/quality/pages/TriagemPage.tsx:80 `const [zenMode, setZenMode] = useState(false);` — sem localStorage
  - grep -n "localStorage" TriagemPage.tsx: nenhuma ocorrência
  - grep -rn "overlayStack" src: nenhuma ocorrência (sem handler de Esc)

### U-144. U-144 Seleção múltipla não se perde ao navegar

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:414` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - selectedIds não é elevado para sessionStorage por rota
  - sem restauração ao voltar do detalhe (navigate para /triagem/:id em linha 661 não salva seleção antes)
- **Evidência no HEAD:**
  - src/features/quality/pages/TriagemPage.tsx:66 `const [selectedIds, setSelectedIds] = useState<string[]>([]);` — estado puro de componente
  - grep -n "sessionStorage\|localStorage" em TriagemPage.tsx: nenhuma ocorrência

### U-145. U-145 Erro de rota não engole o fluxo inteiro

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:416` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sem botão 'Voltar' (BackButton) no fallback
  - sem frase sobre rascunho salvo localmente (depende de rascunho local, que também não existe — ver idx 339)
- **Evidência no HEAD:**
  - src/components/common/RouteErrorBoundary.tsx:38-51 fallback só tem botões "Recarregar" (`window.location.reload()`) e "Página Inicial" (`navigate("/")`)
  - src/components/common/RouteErrorBoundary.tsx:64 `key={location.pathname}` recria o boundary por rota, mas não adiciona opção de Voltar nem aviso de rascunho salvo

### U-148. U-148 Caminho de picking otimizado exposto na navegação

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:422` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sem ordenação de filteredTasks por zona/corredor
  - sem indicação de 'próxima posição' no card
  - sem sequenciamento por rota física no galpão
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx:53-59 `filteredTasks` só filtra por status/termo de busca, sem `.sort()` por zona/corredor
  - src/features/picking/pages/PickingPage.tsx:306-311,323-328 card mostra apenas "Posição" (`posicao_origem_codigo`) e "Zona", sem "próxima posição"

### U-149. U-149 Retomada de fluxo entre dispositivos

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:424` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sem tabela fluxos_rascunho, sem migration, sem RLS
  - sem edge function de sincronização de rascunho entre dispositivos
- **Evidência no HEAD:**
  - grep -rn "fluxos_rascunho" . (migrations, src): nenhuma ocorrência — tabela não existe
  - pré-requisito U-128 (rascunho local) também não existe (ver idx 339)

### U-150. U-150 Timeout de fluxo abandonado com aviso

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:426` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - não existe hook useDraft nem qualquer persistência de rascunho para expirar em 24h
  - sem banner de aviso de descarte de rascunho velho
- **Evidência no HEAD:**
  - grep -rn "useDraft" src: nenhuma ocorrência
  - find . -iname "_rascunho_" -o -iname "_draft_" (excluindo node_modules): apenas `src/hooks/useImmerState.ts`, que é um helper genérico de imutabilidade (JSON.parse/stringify), sem `updatedAt`, sem expiração de 24h, sem banner de descarte
