# Vereditos B1 re-medidos — 24/12/2026

Checkout: HEAD `a633a9f46` (main). Verificação estática nesta sessão (leitura de código e busca de
importadores); sem `npm run build`, sem acesso a produção e sem alterar código fora deste documento e do
`B1-plano190.md`.

Itens relidos: E-042, E-048, E-125, E-127, E-130, E-133, E-134, E-138, E-139, E-140, E-141, E-144, E-145
(e E-162, medido e endereçado em PR próprio).

## E-125 — Remover código morto/duplicado do picking

**Veredito: PARCIAL (era NAO_IMPLEMENTADO).**

- A metade "Cancelar com motivo" saiu do papel: `src/features/picking/pages/PickingPage.tsx:91` desestrutura
  `cancelTask`, `:240` chama `cancelTask(activeTask.id, motivo)` quando o modo é `cancelar`, e `:396` abre a
  exceção de cancelamento. `usePicking.ts:87-93` é quem executa (`pickingService.cancelarTarefa`).
- Continua faltando a limpeza dos dois órfãos: `src/hooks/usePickingOptimization.ts` e
  `src/components/wms/PickList.tsx` seguem sem nenhum importador no HEAD (busca por caminho em `src/` → 0
  resultados fora dos próprios arquivos). É decisão de produto apagar (são componentes de apresentação por
  props) ou ligar numa tela.

## E-134 — Triagem exige lote e usa SKU real

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `src/services/qualityService.ts:19` define `TriagemInsertSchema` com `lote_id` obrigatório; `:51-54`
  (`create`) faz `TriagemInsertSchema.parse(triagem)` antes de inserir — não existe mais caminho que grave
  triagem sem lote.
- A UI usa o diálogo que escolhe o lote: `src/features/quality/pages/TriagemPage.tsx:47` importa
  `IniciarTriagemDialog`, `:253` guarda o estado e `:779` renderiza.

## E-141 — Bloquear/liberar em massa com guarda de saldo

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `src/services/inventoryService.ts:132-154`: ao liberar posição, lê `estoque_posicao` e recusa com mensagem
  quando há saldo ("Posição com saldo não pode ficar livre").
- `:128` e `:184` guardam o status anterior (`status_anterior`) para o log da mudança, em vez de registrar
  sem contexto.

## E-144 — Posições: ações mortas e erro ignorado

**Veredito: RESOLVIDO (era PARCIAL).**

- `src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx` tem `onClick` em todas as ações:
  `:49` rastreabilidade, `:57` movimentações, `:64` picking, `:74` editar, `:90`/`:99` liberar e `:108`
  bloquear.
- `src/services/inventoryService.ts:198` impede apagar endereço ocupado antes de chegar ao erro cru de FK.

## E-145 — Duplicidade de telas de estoque e botões decorativos

**Veredito: PARCIAL (era NAO_IMPLEMENTADO).**

- As duas rotas continuam existindo (`src/routes/wmsRoutes.tsx:54` `/estoque` e `:169` `/posicoes`), mas com
  papéis distintos: `/estoque` é consulta com `RoleRoute` de operador/supervisor/admin; `/posicoes` é edição
  de endereço protegida por `ProtectedRoute` de admin/supervisor. Não são a mesma tela.
- O "Imprimir" decorativo saiu: `src/pages/Posicoes.tsx` não tem mais `window.print` nem toast de impressão.
- O que resta é decisão de menu: manter as duas entradas ou renomear para deixar a diferença visível.

## E-127 — Conferência de recebimento valida item e local

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- O scan do item compara com o cadastro: `ConferenciaRecebimento.tsx:250-284` consulta `produtos` e aceita só
  quando o código lido casa com `sku` ou `barcode` do produto da triagem; `setItemScanned(true)` só roda no
  caminho de sucesso.
- O scan do local valida de verdade: `:285-315` consulta `posicoes_estoque` por `codigo`, recusa status fora
  de `livre|ocupado` e grava `posicaoDestinoId`; a gravação usa esse id, não "primeira posição livre".
- A voz não é mais simulada: `:50` importa `useSpeechRecognition` e `:468-543` liga `iniciarVoz`/`pararVoz` e
  converte o número ditado.

## E-133 — Laudo de triagem persiste o que o operador preencheu

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `FormularioTriagem.tsx:386-406` chama `concluirTriagem({ triagemId, ...dadosConclusao, testeFuncionalOk,
testeFuncionalObs, observacoes, checklist, amostragem })` numa transação só.
- `src/features/quality/services/triagemConclusao.ts:131-165` manda `p_quantidade_aprovada/reprovada`,
  `p_checklist` e amostragem ao RPC `concluir_triagem` do banco.
- O "Validar Parcial" (`:327-339`) grava rascunho local e mantém o laudo aberto, como planejado.

## E-130 — Importação de NF-e atômica com XML preservado

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `src/features/receiving/components/ImportarNFDialog.tsx:102` chama o RPC `import_nfe` (nada de inserts
  sequenciais).
- `supabase/migrations/20261212091000_F028_import_nfe_transacional_207.sql:76-86` grava `xml_content`
  (coalesce do payload) e `status` na mesma transação; a baseline `00000000000000` já traz o corpo atual.

## E-042 — Painel admin de eventos de webhook

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `src/pages/admin/WebhookEventsPage.tsx:20-25` lista `webhook_events` com total e paginação via
  `useWebhookEvents`; a rota `admin/webhook-events` está registrada em `src/routes/adminRoutes.tsx:140-149`
  com `ProtectedRoute allowedRoles={["admin"]}`; há teste em `WebhookEventsPage.test.tsx`.

## E-048 — CORS

**Veredito: PARCIAL (era NAO_IMPLEMENTADO).**

- A origem desconhecida não é refletida: `_shared/cors.ts:30` devolve `permitidas[0]` quando o `Origin` não
  está na lista (e a lista vem de `APP_ORIGINS`).
- Falta o "webhooks sem CORS": `supabase/functions/carrier-webhooks/index.ts` ainda responde com
  `getCorsHeaders` num endpoint máquina-a-máquina.

## E-138 / E-139 / E-140 — Dados fabricados na tela de estoque

**Veredito: RESOLVIDO nas três (já constava assim; reconfirmado).**

- `MapaCalorOcupacao.tsx:21-49` agrupa as posições reais por zona; `AlertaPerdaLogistica.tsx:37-41` lê
  `ocorrencias_perda` do banco; `EstoqueMapaTab.tsx:70` rotula a sugestão como vinda do cadastro de posições
  ("não de IA").

## E-168 — Ferramentas admin sem confirmação

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `src/pages/admin/SimulationPage.tsx:7` importa `ConfirmDialog` e `:209` exige confirmação antes de disparar
  as funções não idempotentes em produção.

## E-162 — Códigos sem colisão (onda)

**Veredito: em PR, aguardando aprovação (era PARCIAL).**

- `public.ondas_separacao.codigo` continua sem restrição de unicidade e o diálogo faz check-then-insert.
- Produção tem o efeito medido: 12 ondas para 3 códigos (`OND-0001`, `OND-0002`, `OND-0003` com 4 repetições
  cada, criadas em minutos seguidos em 10–12/08/2026, dados de demonstração).
- Correção na PR #1188: índice único `(tenant_id, codigo)` + retry no 23505 em `NovoOndaDialog`. É DDL em
  produção e depende de aprovação do dono.
