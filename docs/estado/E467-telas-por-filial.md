# E467 ponto (1) — lista fechada de telas com dado por filial

Base: `origin/main` em `33837b850` (mesma base da branch desta PR).

## Busca real no código (saída do comando)

```
$ git grep -ilE "useFilialAtual|filialAtual|warehouse_id|branch_id|filialId|filial_id" origin/main -- src \
  | grep -vE "__tests__|\.test\.|\.spec\.|types\.ts$|schemas/" | sort
```

Saída (25 arquivos, dos quais 2 são o próprio mecanismo de seleção e 23 são código):

```
src/components/layout/header/FilialSwitcher.tsx
src/components/organisms/layout/Header.tsx
src/contexts/TenantContext.tsx
src/contexts/index.ts
src/features/analytics/hooks/useOperationalLive.ts
src/features/analytics/pages/RealtimeDashboardPage.tsx
src/features/dashboard/hooks/useAtividadeRecente.ts
src/features/picking/hooks/usePicking.ts
src/features/picking/services/pickingService.ts
src/features/receiving/pages/ConferenciaRecebimento.tsx
src/hooks/useDistribuicaoTarefas.ts
src/hooks/useNotificationOperations.ts
src/hooks/useProdutividade.ts
src/hooks/usePutaway.ts
src/hooks/useTarefas.ts
src/pages/Armazenamento.tsx
src/pages/admin/UsersPage.tsx
src/pages/orders/OrderDetailPage.tsx
src/pages/orders/OrdersPage.tsx
src/pages/warehouses/WarehouseDetailPage.tsx
src/pages/warehouses/WarehousesPage.tsx
src/services/distribuicaoTarefasService.ts
src/services/orderService.ts
src/types/reports.ts
src/types/wms.ts
```

`src/components/organisms/layout/Header.tsx:110` é comentário (`useFilialAtual alimenta 11 hooks de ...`), não consulta.
`FilialSwitcher.tsx`, `TenantContext.tsx` e `contexts/index.ts` são o mecanismo de seleção da filial (`useFilialAtual`).

A rota de cada componente foi extraída de `src/routes/*.tsx` e `src/App.tsx` (todas filhas de `<AppLayout />` em `/`).

## Telas que filtram pela filial atual (useFilialAtual → warehouse_id)

| #   | Rota                                         | Arquivo da tela                                                     | Componente / hook                                     | Consulta com filtro                                                                                     | Linha (main)                                          | Teste automático                                                                                                                                                   |
| --- | -------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `/armazenamento`                             | `src/pages/Armazenamento.tsx`                                       | `ArmazenamentoPage`                                   | `tarefas` (tipo armazenagem, pendente/atribuida) `.eq("warehouse_id", filialAtual)`                     | :61, :106                                             | `src/pages/__tests__/filial-todas-telas.armazenamento.test.tsx` — fila só com SKU-A na filial A, só SKU-B na B                                                     |
| 2   | `/tarefas`                                   | `src/pages/GestaoTarefas.tsx` → `src/hooks/useGestaoTarefasPage.ts` | `useTarefas` + `useDistribuicaoTarefas`               | `tarefas` `.eq("warehouse_id", filialAtual)`; `listarOperadores(filialAtual)` → invoke `picking-assign` | `useTarefas.ts:17`; `useDistribuicaoTarefas.ts:22,26` | `filial-todas-telas.tarefas.test.tsx` (useTarefas A/B/sem filial) e `filial-todas-telas.picking-distribuicao.test.tsx` (useDistribuicaoTarefas recebe A, depois B) |
| 3   | `/putaway`                                   | `src/pages/putaway/PutawayPage.tsx`                                 | `usePutaway`                                          | `tarefas` putaway `.eq("warehouse_id", filialAtual)`                                                    | `usePutaway.ts:31,35`                                 | `filial-todas-telas.tarefas.test.tsx` (A/B)                                                                                                                        |
| 4   | `/picking`                                   | `src/features/picking/pages/PickingPage.tsx`                        | `usePicking` → `pickingService.getTasks(filialAtual)` | `tarefas` separacao pendente/em_andamento `.eq("warehouse_id", filialId)`                               | `usePicking.ts:20,65`; `pickingService.ts:33`         | `filial-todas-telas.picking-distribuicao.test.tsx` (A/B/sem filial)                                                                                                |
| 5   | `/triador`                                   | `src/features/quality/pages/DashboardTriador.tsx`                   | `useProdutividade`                                    | `tarefas` concluidas `.eq("warehouse_id", filialAtual)`                                                 | `useProdutividade.ts:45,141`                          | `filial-todas-telas.produtividade.test.tsx` (A→filtra A e não B; B→filtra B e não A; sem filial todas)                                                             |
| 6   | `/` (dashboard) — bloco de atividade recente | `src/features/dashboard/pages/DashboardPage.tsx`                    | `useAtividadeRecente`                                 | `tarefas` concluidas `.eq("warehouse_id", filialAtual)`                                                 | `useAtividadeRecente.ts:30,177`                       | `filial-todas-telas.produtividade.test.tsx` (A→tarefa-t-a, B→tarefa-t-b, consulta leva warehouse_id)                                                               |
| 7   | `/dashboard-realtime`                        | `src/features/analytics/pages/RealtimeDashboardPage.tsx`            | fetch de KPIs inline                                  | `.eq("warehouse_id", filialId)` se filial                                                               | :78, :122-131                                         | pendente teste próprio desta tela (hook `useRealtimeKPIs` não usa filial; o fetch está dentro da página)                                                           |
| 8   | `/monitor` (`DashboardOperacional`)          | `src/features/analytics/pages/OperationalMonitorPage.tsx`           | `useOperationalLive`                                  | contadores `tarefas` por status `.eq("warehouse_id", filialId)`                                         | `useOperationalLive.ts:54-57,74`                      | `filial-todas-telas.picking-distribuicao.test.tsx` (A→2 pendentes, B→1; documenta `lotesAguardando`/`posicoes_estoque` sem filtro)                                 |
| 9   | `/produtividade`                             | `src/pages/Produtividade.tsx`                                       | `useProdutividade`                                    | idem #5                                                                                                 | `useProdutividade.ts:45,141`                          | `filial-todas-telas.produtividade.test.tsx`                                                                                                                        |
| 10  | Notificações (contexto global)               | `src/contexts/NotificationContext.tsx`                              | `useNotificationOperations`                           | fila `tarefas` `.eq("warehouse_id", filialAtual)`                                                       | `useNotificationOperations.ts:10,38`                  | `filial-todas-telas.tarefas.test.tsx` (A, B, sem filial sem filtro)                                                                                                |

## Telas/arquivos que citam warehouse_id mas NÃO são filtro pela filial atual (justificativa)

| Arquivo / rota                                                                                                 | Por que não tem dado por filial                                                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/pages/orders/OrdersPage.tsx` (`/pedidos`) e `src/pages/orders/OrderDetailPage.tsx` (`/pedidos/:id`)       | `warehouse_id` é campo do **pedido** (gravado no formulário :83,:151,:378 e lido no detalhe :34,:83) — a filial é atributo do pedido, não filtro da tela; `orderService.ts:80,93` só grava o campo.   |
| `src/pages/warehouses/WarehousesPage.tsx` (`/armazens`) e `WarehouseDetailPage.tsx` (`/armazens/:id`)          | `warehouse_id` é o **identificador do armazém** sendo listado/detalhado (`.filter("warehouse_id", "eq", armazemId)`, :67-77 / :69-78) — a tela é de cadastro de armazéns, não de dados de uma filial. |
| `src/pages/admin/UsersPage.tsx` (`/admin/usuarios`)                                                            | `warehouse_id` é o vínculo **do usuário** (:69, :257) — cadastro administrativo global.                                                                                                               |
| `src/features/receiving/pages/ConferenciaRecebimento.tsx` (`/recebimento/:id`, `/recebimento/conferencia/:id`) | Compara a filial do **recebimento** com a da posição (:297, :311) — é regra de negócio do recebimento aberto, não filtro da fila por filial.                                                          |
| `src/services/distribuicaoTarefasService.ts`                                                                   | Serviço chamado pelo hook #2 levando a filial (`:28`) — não é tela.                                                                                                                                   |
| `src/types/reports.ts`, `src/types/wms.ts`                                                                     | Só tipos (`warehouse_id` declarado), sem consulta.                                                                                                                                                    |

## Telas classificadas em devolução (item 2) que NÃO filtram por filial na main

- `/dashboard-gerencial` (`src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx`) — dashboard **multi-filial** por definição (compara filiais), não precisa de filtro.
- `/` dashboard (`src/features/dashboard/hooks/useDashboard.ts:97,192` → `rpc dashboard_agregados(integer, integer)` sem `p_filial`), curva ABC (`src/features/analytics/hooks/useCurvaABC.ts:237`) e posições/estoque (`src/features/inventory/hooks/useEstoque.ts:18`) — **não filtram por filial na main**; o filtro está na branch alheia #1672 (`b4ba95227`, DDL `20270127000000`), BLOCKED aguardando liberação do dono. Consta do item (2) da devolução, não desta lista de telas que já obedecem.

## Cobertura de testes desta PR

4 arquivos, 24 casos, `vitest run`: `Test Files 4 passed (4)`, `Tests 24 passed (24)`. `tsc --noEmit -p tsconfig.app.json`: exit 0. `eslint`: 0 erros.

Pendente: teste próprio da página `/dashboard-realtime` (fetch inline com `useFilialAtual`).
