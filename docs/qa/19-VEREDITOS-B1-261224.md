# Vereditos B1 re-medidos — 24/12/2026

Checkout: HEAD `a633a9f46` (main). Verificação estática nesta sessão (leitura de código e busca de
importadores); sem `npm run build`, sem acesso a produção e sem alterar código fora deste documento e do
`B1-plano190.md`.

Itens relidos: E-125, E-134, E-141, E-144, E-145 (e E-162, medido e endereçado em PR próprio).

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

## E-162 — Códigos sem colisão (onda)

**Veredito: em PR, aguardando aprovação (era PARCIAL).**

- `public.ondas_separacao.codigo` continua sem restrição de unicidade e o diálogo faz check-then-insert.
- Produção tem o efeito medido: 12 ondas para 3 códigos (`OND-0001`, `OND-0002`, `OND-0003` com 4 repetições
  cada, criadas em minutos seguidos em 10–12/08/2026, dados de demonstração).
- Correção na PR #1188: índice único `(tenant_id, codigo)` + retry no 23505 em `NovoOndaDialog`. É DDL em
  produção e depende de aprovação do dono.
