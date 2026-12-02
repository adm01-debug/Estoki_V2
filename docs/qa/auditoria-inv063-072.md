# Auditoria estática — INV#063 a INV#072 (idx 500–509)

HEAD auditado: `37217c6` (main, 28/11/2026). Fonte dos itens: `docs/qa/01-INVENTARIO.md` (achados da
camada _features-ui_ e _hooks-estado_). Todas as afirmações abaixo foram confirmadas lendo o arquivo
citado neste checkout — sem execução de script que grave no repo, sem acesso a banco de produção.

| idx | código  | status_atual                                           | confiança |
| --- | ------- | ------------------------------------------------------ | --------- |
| 500 | INV#063 | não_implementado (órfão persiste)                      | alta      |
| 501 | INV#064 | **implementado** (corrigido)                           | alta      |
| 502 | INV#065 | não_implementado (parcial na contagem exata)           | média     |
| 503 | INV#066 | não_implementado                                       | alta      |
| 504 | INV#067 | não_implementado                                       | alta      |
| 505 | INV#068 | não_implementado                                       | alta      |
| 506 | INV#069 | não_implementado                                       | alta      |
| 507 | INV#070 | **implementado** (defeito descrito não existe no HEAD) | alta      |
| 508 | INV#071 | não_implementado                                       | alta      |
| 509 | INV#072 | não_implementado                                       | alta      |

## INV#063 (idx 500) — `TriagemTimer` órfão

Confirmado. `src/features/quality/components/TriagemTimer.tsx` define o componente; nenhum arquivo
além dele o importa (`grep -rn "from.*components/TriagemTimer" src` → vazio). O hook homônimo
`src/hooks/useTriagemTimer.ts` é diferente e **está** em uso (`FormularioTriagem.tsx:21,53`) — o órfão é
só o componente visual.

## INV#064 (idx 501) — picking conclui sem baixar estoque

**Não procede mais.** `src/features/picking/services/pickingService.ts:51-66` chama a RPC
`concluir_tarefa_picking` quando `status === "concluida"`. A RPC, criada em
`supabase/migrations/20261123100000_WMS_picking_rpc.sql:44-168`, já baixa o saldo dentro da própria
transação: `UPDATE public.estoque_posicao SET quantidade = quantidade - p_quantidade ...` (linha ~121),
`DELETE` da linha zerada, `UPDATE lotes.quantidade_atual`, além do `INSERT` em `eventos_picking` e
`rastreamento_historico`. O cabeçalho da migration é explícito: "Corrige (...) F022 (concluir picking
não baixa estoque em nenhuma camada)".

Commit: `eae0208` — `fix(picking): RPC transacional para iniciar/concluir e baixar estoque (F021/F022)
(#197)`. Não é trigger em `tarefas` (o inventário estava certo nisso), é baixa direta dentro da RPC
chamada pelo service — o que também satisfaz o critério de integração ponta a ponta.

## INV#065 (idx 502) — hooks sem consumidor

Direcionalmente confirmado, números exatos divergem. Recontagem independente em `src/hooks/*.ts(x)`
(excluindo `__tests__`, arquivos que começam com `use`): **268** arquivos, **87** com consumidor fora do
próprio arquivo, **181** sem nenhum. O documento cita 284/79/205. Sanity-check com hooks que o próprio
doc cita como "em uso" (`useGovernanca`, `useMFA`, `useWebAuthn`, `usePermissions`) confirma consumidor

> 0, e os que cita como mortos (`usePresenceAnimation`, `useAriaLive`, `useRefreshToken`) confirmam 0 —
> método validado. A diferença de contagem (268 vs 284) não foi investigada a fundo (custo de token);
> o diagnóstico central — maioria dos hooks em `src/hooks` é código morto — permanece verdadeiro no HEAD.

## INV#066 (idx 503) — `AppContext` órfão

Confirmado. `src/components/common/AppProviders.tsx:55` monta `<AppProvider>` (linha 8 faz o import);
`useApp()` (`src/contexts/AppContext.tsx:56`) não tem nenhuma chamada em `src/` fora da própria
definição. `AppState` nesse contexto duplica `sidebarOpen`/`theme`/`notifications`, que já vivem em
`ThemeContext` e `NotificationContext`.

## INV#067 (idx 504) — `ThemeContext` sem listener de `matchMedia`

Confirmado. `src/contexts/ThemeContext.tsx:16-25`: o único lugar que lê
`window.matchMedia("(prefers-color-scheme: dark)")` é dentro do `useEffect` que depende de `[theme]`;
não há `addEventListener("change", ...)` nesse `matchMedia`. Trocar o tema do SO com `theme === "system"`
só reflete depois de um novo render causado por outra mudança (ou reload).

## INV#068 (idx 505) — `ToastContext` nunca montado

Confirmado. `src/contexts/ToastContext.tsx` define `ToastProvider`/`useToast`, reexportado em
`src/contexts/index.ts:3`. Não há nenhum `<ToastProvider` em `src/` (grep vazio) — o provider nunca
entra na árvore de componentes. O app usa outro `useToast` (`src/hooks/use-toast.ts`, re-exportado em
`src/components/ui/use-toast.ts`), que é o efetivamente consumido em ~20 arquivos.

## INV#069 (idx 506) — `stores/index.ts` sem consumidor

Confirmado. `src/stores/index.ts` define `createStore`/`appStore`/export default; nenhum arquivo em
`src/` importa de `@/stores` ou `./stores` fora desse próprio arquivo.

## INV#070 (idx 507) — `useTriagemTimer` com `setTimeout` sem `clearTimeout`

**Defeito descrito não existe no HEAD atual.** `src/hooks/useTriagemTimer.ts` não usa `setTimeout` em
nenhum ponto; usa `setInterval` (linha 81) dentro de um `useEffect` cujo cleanup chama `clearInterval`
tanto na troca de `isRunning` (linhas 84-87) quanto no unmount (linhas 89-93) — par correto. `stop()` e
`reset()` também limpam o `intervalRef`. Não foi possível achar, no shallow clone disponível (`git log`
mostra só 1 commit tocando o arquivo, de bump de dependência), uma correção específica para esse achado;
o mais provável é que o achado 16 citado em `docs/qa/01-INVENTARIO.md:374` descrevesse uma versão do
arquivo diferente da que está no HEAD, ou tenha havido engano na linha/arquivo. Reporto como já correto
porque é o que o código mostra agora — qualquer PR "corrigindo" esse ponto seria código morto sobre um
problema que não existe.

## INV#071 (idx 508) — `usePresenceAnimation`/`useAriaLive`/`useRefreshToken`

Confirmado, e confirmado que nenhum dos três tem consumidor (coerente com achado 13 do próprio
inventário — remoção, não patch, é a ação certa):

- `src/hooks/usePresenceAnimation.ts:9,12` — dois `setTimeout` sem guardar o id nem limpar no cleanup do
  `useEffect`; `setIsAnimating`/`setIsPresent` podem disparar após unmount.
- `src/hooks/useAriaLive.tsx:7` — `setTimeout(() => setMessage(text), 100)` dentro de `announce`, sem
  guardar o id nem limpar.
- `src/hooks/useRefreshToken.ts:10` — `refresh()` sobrescreve `timeoutRef.current` com um novo
  `setTimeout` a cada chamada sem `clearTimeout` do anterior; se `refresh()` for chamado mais de uma vez
  antes do timeout disparar, ficam cadeias duplicadas rodando em paralelo. O cleanup do `useEffect`
  (linhas 13-17) só limpa a referência mais recente no unmount, não as duplicadas já disparadas.

## INV#072 (idx 509) — rollback manual + catches silenciosos

Confirmado nos dois pontos:

- `src/hooks/useNotificationOperations.ts:113` e `:159` — `catch (err) { if (import.meta.env.DEV)
console.error(...) }`, sem repassar o erro, sem estado de erro para o chamador.
- Rollback "manual em estado local": `src/contexts/NotificationContext.tsx:134-146` (`markAsRead` /
  `markAllAsRead`) chama `await dbMarkAsRead/dbMarkAllAsRead` e, na sequência, sempre marca a notificação
  como lida no estado local (`setNotifications`) — como as duas operações de banco engolem erro (ponto
  acima), a UI mostra "lida" mesmo quando a escrita no banco falhou; não há `onMutate`/rollback de
  verdade (nem TanStack Query, que não é usado aqui) nem reversão do estado local em caso de falha.

## Limite desta auditoria

Checkout é shallow (`git rev-parse --is-shallow-repository` → true, 275 commits visíveis), então
"commit_ou_pr" só pôde ser confirmado para o INV#064 (visível no histórico disponível); para os demais,
qualquer commit anterior pode estar fora do alcance do `git log` local. Contagem de hooks (INV#065) é
aproximada por custo de token — não foi feita auditoria individual dos ~268 arquivos.
