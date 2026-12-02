# Auditoria de verificação — HEAD 37217c6 (28/11/2026)

Lote: idx 130–139 de `rv_novos.json` (E-131 a E-140, `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md`).
Critério "implementado" = AGENTS.md (integração ponta a ponta). `mudou=novo` em todos (primeira verificação destes idx).

## idx 130 — E-131 · Recebimento: ações faltantes, erro e toast duplicado

**status: não_implementado**

- Sem menu de editar/cancelar na lista — `src/features/receiving/pages/RecebimentoPage.tsx` (291-484): card só navega, nenhuma ação de cancelar.
- `updateRecebimento` existe em `src/services/receivingService.ts:53` mas só é chamado em `src/services/__tests__/receivingService.test.ts:75` — nenhum caller de produção (`grep -rn updateRecebimento src` confirma).
- Status `cancelado` segue declarado sem caminho de UI — `src/features/receiving/types/index.ts:14`.
- `ConferenciaRecebimento.tsx:39` agora nem desestrutura `error` (`const { recebimentos, isLoading } = useRecebimentos();`) — pior que "ignora": nunca lê.
- `RecebimentoPage.tsx:150`: `onRetry={() => window.location.reload()}` — `refetch` do hook (linha 78) não é usado no retry.
- Toast duplicado mantido: `receivingUtils.ts:12` (`toast.error` via sonner dentro de `handleReceivingError`) + `useRecebimentos.ts:64-66` (`onError` da mutation chama `toast` via `useToast`) — ambos disparam no mesmo erro de `createRecebimento`.
- `RecebimentoCard.tsx:22,31` ainda usa `nf_numero`/`data_prevista` (colunas inexistentes no tipo `RecebimentoItem`); exportado em `components/index.ts:1` mas sem importador fora do próprio módulo (`grep -rn RecebimentoCard src` só acha a declaração e o barrel).
- `getRecebimentos` (`src/services/receivingService.ts:7-22`) continua sem `.limit` e sem filtro de filial/warehouse.
- `getRecebimentoById` não existe (`grep -rn getRecebimentoById src` vazio); `ConferenciaRecebimento.tsx:39,121-129` carrega a lista inteira (`useRecebimentos()`) e faz `.find` por id.
  Nenhuma das 6 ações pedidas foi feita.

## idx 131 — E-132 · Criar a rota `/triagem/:id`

**status: parcial**

- Rota registrada: `src/routes/wmsRoutes.tsx:72-80` (`path="triagem/:id"` → `FormularioTriagem`).
- `FormularioTriagem.tsx:259-288` trata `!id` e `!triagem` com estado próprio (não há mais loading infinito).
- `TriagemPage.tsx:185,661` e `QuickScanner` (`components/triagem-page/QuickScanner.tsx`) navegam para `/triagem/${id}` e abrem o formulário corretamente.
- Lacuna: a rota sem parâmetro **não foi removida** — `src/routes/wmsRoutes.tsx:320` ainda registra `path="formulario-triagem"` para o mesmo componente, ao contrário do pedido ("remover a rota sem parâmetro").
  Aceite principal ("criar triagem abre o formulário") cumprido; uma perna do pedido ficou de fora.

## idx 132 — E-133 · Laudo de triagem: persistir o que o operador preencheu

**status: parcial**

- `handleSubmit` (`FormularioTriagem.tsx:163-168`) ainda grava só `{ id, resultado, observacoes, data_fim }` via `updateTriagem.mutateAsync`.
- Novidade: quando reprovado e `quantidadeConserto > 0`, chama `consertoService.registrarPlanoConserto` (linhas 173-189) — persiste quantidade/defeito/plano, mas numa tabela de conserto, não no registro da triagem.
- Checklist (`checklist` state), quantidades aprovada/reprovada (`quantidadeAprovada/quantidadeReprovada`), volumes (`volumes`) e categoria de defeito (`defectCategory`) continuam fora do payload de `updateTriagem`.
- `VisualDefectTagging` é renderizado sem nenhuma prop — `FormularioTriagem.tsx:537: <VisualDefectTagging />` — mapeamento visual seguidamente descartado.
- Não há validação de `aprovada+reprovada+conserto === total` nem bloqueio por `data_fim` já existente (`grep` no arquivo não acha essa checagem).
  Aceite ("reabrir a triagem mostra os números gravados") não é atendido — os números continuam não persistidos no registro da triagem.

## idx 133 — E-134 · Triagem exige lote e usa o SKU real

**status: não_implementado**

- `TriagemPage.tsx:176-190` (`handleIniciarTriagem`) ainda cria o evento só com `operador_id: user?.id` — sem `lote_id` nem `produto_id`.
- `qualityService.create` (`src/services/qualityService.ts:27-39`) aceita `lote_id` opcional, mas ninguém o envia.
- `FormularioTriagem.tsx:86-87`: `quantidadeTotal = ... || 100` (fallback fixo mantido); `:99-105` segue fabricando volumes de 50 (`Math.ceil(qty / 50)`).
- `produto_sku`/nome real do lote (`lotes.produtos.sku`) não é lido em `TriagemPage` nem repassado ao formulário.
  Nada do pedido (exigir lote antes de criar, usar SKU real, remover 100/50 fixos) foi implementado.

## idx 134 — E-135 · Remover dado fabricado da triagem

**status: parcial**

- Corrigido: bloco "Auditado por Blockchain ID" com `Math.random()` a cada render foi removido de `src/features/quality/components/VolumeContagem.tsx` (`grep -n "Blockchain\|Auditado" src` só acha `TriagemListItem.tsx:95`, rótulo diferente e sem `Math.random`); os botões de integridade/handoff/"não encontrado" agora têm handlers reais (`onVolumeIntegrityChange`, `onReportMissing`, `onVolumeHandoff`, linhas 257-331).
- Não corrigido: `FormularioTriagem.tsx:331` ainda fixa "Precisão" em `width: "98%"`; linhas 197 e 673 mantêm "+50 XP" hardcoded; linha 677 mantém "Combo" fixo; `productivity` (linha 84, `{itemsPerHour:0, efficiency:100}`) nunca é atualizado (`grep -n setProductivity` não acha nenhuma chamada) nem ligado a `useGamificacao`/`useProdutividade`.
- Critério de aceite do item ("`grep -n Math.random src/features/quality` → 0") ainda falha: restam 2 ocorrências (`components/formulario/VisualDefectTagging.tsx:26` gerando id de tag, e `hooks/useTriagens.ts:24` no nome do canal realtime) — nenhuma delas é o "ID de blockchain" original, mas o grep literal do aceite não é zero.

## idx 135 — E-136 · Triagem: consultas, seleção em massa e amostragem na listagem

**status: não_implementado**

- `qualityService.getAll` (`src/services/qualityService.ts:5-25`) continua sem `.limit`/paginação server-side.
- Não existe `getById`/`getRecebimentoById` equivalente para triagem (`grep -rn "getById" src/services/qualityService.ts` vazio); `FormularioTriagem.tsx:45,94-95` carrega a lista completa (`useTriagens()`) e faz `.find(t => t.id === id)`.
- Botão "Ações" da seleção em massa só dispara haptics: `TriagemPage.tsx:326-333` → `onClick={() => haptics.error()}`, sem lógica de ação nem confirmação.
- Painel de amostragem na listagem segue com tamanho fixo e resultado descartado: `TriagemPage.tsx:346-350` → `<AmostragemAutomatica tamanhoLote={100} ... />` dentro de `onClick` que só dá `haptics.success()`.
  Nenhuma das 4 ações pedidas foi feita; aceite ("abrir triagem faz 1 query") não é atendido.

## idx 136 — E-137 · Dashboard do triador: erro tratado e realtime completo

**status: parcial**

- Corrigido: `TriagemPage.tsx:65,207-215` agora desestrutura `error` de `useTriagens()` e renderiza um estado de erro visível (`{error.message}`) — antes era ignorado.
- Não corrigido: `DashboardTriador.tsx:92-115` (`loadRecentActivity`, `loadTriagensHoje`) continua sem checar `error` do retorno do Supabase — só usa `data`/`count` e segue em silêncio se a query falhar.
- Não corrigido: o canal realtime de `DashboardTriador.tsx:120-137` ainda escuta só `event: "INSERT"` em `eventos_triagem`; a finalização da triagem é um `UPDATE` (`FormularioTriagem.tsx:163-168` via `updateTriagem.mutateAsync`), então o painel não atualiza ao finalizar sem refresh — aceite ("finalizar triagem atualiza o painel sem refresh") não é cumprido.
- Não corrigido: `useTriagens.ts:61-69` (`updateTriagem` mutation) só tem `onSuccess`, sem `onError`.
- Não corrigido: `TriagemPage.tsx:65` continua desestruturando `updateTriagem` sem nenhum uso no arquivo (`grep -n updateTriagem src/features/quality/pages/TriagemPage.tsx` só acha a linha da desestruturação).
  1 de 4 correções pedidas foi feita (tratamento de erro, mas na lista de triagens, não no Dashboard do Triador citado no título).

## idx 137 — E-138 · Remover o mapa de calor fabricado

**status: não_implementado**

- `src/features/inventory/components/MapaCalorOcupacao.tsx:7-12` continua com o array `zonas` literal ("ZONA A (Gravação)" 92% crítico etc.) e a frase de "Sugestão" fixa (linhas 57-60), renderizado em `EstoquePage.tsx:380`.
- Nenhum cálculo a partir de `posicoes`/`useEstoque`.

## idx 138 — E-139 · Remover os alertas de perda hardcoded

**status: não_implementado**

- `src/features/inventory/components/AlertaPerdaLogistica.tsx:8-25` mantém os 2 alertas literais (`VOL-0942`, `SKU-BRIND-01`), o badge "CRÍTICOS" piscando (linha 34-36) e o botão "Localizar" sem `onClick` (linha 66-72); ainda montado em `EstoquePage.tsx:370`.

## idx 139 — E-140 · Remover a "Sugestão IA" fabricada do mapa

**status: não_implementado**

- `src/features/inventory/components/EstoqueMapaTab.tsx:57-65`: `onClick` monta `suggested` a partir de `ruas[0]` e dispara `toast.success("IA: Melhores posições sugeridas...")`; botão "Sugestão IA" inalterado.
