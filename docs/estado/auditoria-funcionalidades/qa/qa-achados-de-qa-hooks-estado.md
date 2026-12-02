# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — hooks-estado

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 5                  | 2        | 9          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F213. F213 — Realtime ligado em apenas 1 tela das 7 que o hook expõe

- **Fonte:** `docs/qa/03-ACHADOS.md:2221` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - decidir por módulo: ligar enableRealtime nas páginas-lista restantes ou remover o código de assinatura morto dos 6 hooks
- **Evidência no HEAD:**
  - `grep -rn 'enableRealtime' src \| grep -v 'options?.enableRealtime\|enableRealtime?: boolean'` → única linha: src/features/inventory/pages/EstoquePage.tsx:59: `enableRealtime: true,`
  - Consumidores sem a flag continuam: src/features/picking/pages/PickingPage.tsx (usePicking), src/features/quality/pages/TriagemPage.tsx (useTriagens), src/features/receiving/pages/RecebimentoPage.tsx (useRecebimentos), src/features/shipping/pages/ShippingPage.tsx (useRomaneios), src/pages/Produtos.tsx (useProdutos), src/pages/inventory/StockMovementsPage.tsx (useMovimentacoes)
  - git log -- EstoquePage.tsx mais recentes (16c31ba, a16a1e2, 93b42aa) são sobre Tailwind 4, a11y/axe e dedupe de update em massa — nenhum liga realtime nas outras telas

### F215. F215 — Hooks continuam sem .limit()/.range(); PostgREST corta em 1000 linhas

- **Fonte:** `docs/qa/03-ACHADOS.md:2248` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - mover agregações (Curva ABC, score de fornecedor, produtividade, ranking) para view/RPC no banco, ou aplicar .limit(500) + paginação como em movimentacaoService.ts
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useCurvaABC.ts:48-66 — `.from("produtos").select(...)`, `.from("lotes").select(...)` e `.from("rastreamento_historico").select(...).gte(...)` continuam sem .limit()/.range()
  - src/hooks/useTrocasDevolucoes.ts:71-73 — `.from("trocas_devolucoes").select("*").order("created_at",...)` ainda sem limite
  - supabase/config.toml (7 linhas) ainda sem seção `[api] max_rows` — vale o teto padrão de 1000 linhas

### F216. F216 — Marcar como lida/Limpar todas ainda só mudam a tela, falha de banco continua engolida

- **Fonte:** `docs/qa/03-ACHADOS.md:2262` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - markAsRead/markAllAsRead devolverem sucesso/erro e reverter estado local no erro
  - limparTodas: implementar escrita real ou remover o botão da UI
- **Evidência no HEAD:**
  - src/contexts/NotificationContext.tsx:134-138 — markAsRead ainda `await dbMarkAsRead(id)` seguido de setNotifications local sem checar sucesso
  - src/hooks/useNotificationOperations.ts:103-116 — catch de markAsRead ainda só `if (import.meta.env.DEV) console.error(...)`, sem lançar nem propagar erro em produção; markAllAsRead (linhas 120-162) tem o mesmo catch silencioso
  - src/hooks/useNotificacoes.ts:263-268 — `limparTodas` ainda só `setNotificacoes([])` e `return true`, sem nenhuma escrita no banco

### F352. F352 — Dois sistemas de notificação rodando ao mesmo tempo

- **Fonte:** `docs/qa/03-ACHADOS.md:3665` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - NotificationsPage ainda não consome NotificationContext
  - useNotificacoes.ts e NotificacoesGlobais.tsx não foram removidos
- **Evidência no HEAD:**
  - src/components/common/AppProviders.tsx:56 — <NotificationProvider> ainda montado globalmente
  - src/contexts/NotificationContext.tsx:99 — setInterval(loadNotifications, 60000) ainda presente
  - src/pages/notifications/NotificationsPage.tsx:39,98 — ainda importa e usa useNotificacoes (hook antigo)

### F354. F354 — new window.Notification() sem try/catch no callback de realtime

- **Fonte:** `docs/qa/03-ACHADOS.md:3689` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - os dois blocos crus não foram substituídos por showNotification() do usePushNotifications
- **Evidência no HEAD:**
  - src/contexts/NotificationContext.tsx:83-89 e :132-137 — ainda `new window.Notification(...)` cru, sem try/catch, dentro de handleNewNotification e addNotification
  - src/hooks/usePushNotifications.ts:61-91 — showNotification com try/catch continua existindo e não é importado/chamado em NotificationContext.tsx (grep showNotification no arquivo → só showNotificationToast)

### F355. F355 — Atalhos globais sequestram Ctrl+R/D/F e atalho de ajuda nunca dispara

- **Fonte:** `docs/qa/03-ACHADOS.md:3705` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Ctrl+R, Ctrl+D e Ctrl+F continuam sobrescrevendo os atalhos nativos do navegador
- **Evidência no HEAD:**
  - src/hooks/useKeyboardShortcuts.ts:17-93 — atalhos ctrl+h/d/r/t/e/l/f continuam sem shift (ctrl: true) e preventDefault na linha 122, hijack de Ctrl+R/D/F continua
  - o atalho '?' descrito no achado foi removido do array (não existe mais 'key: "?"' em useKeyboardShortcuts.ts)
  - src/components/common/ShortcutsHUD.tsx:12-22 — ajuda agora dispara por listener próprio em Alt+'/' (bypassa o matcher de shift quebrado)

### F356. F356 — AbortController decorativo em useMovimentacoes

- **Fonte:** `docs/qa/03-ACHADOS.md:3718` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - signal nunca chega à query supabase; nenhuma migração para TanStack Query foi feita
- **Evidência no HEAD:**
  - src/hooks/useMovimentacoes.ts:26-34 — abortControllerRef.current.abort()/new AbortController() continuam sem passar signal para o service
  - src/services/movimentacaoService.ts:6 — getAll(options?: {page, pageSize, dataInicio, dataFim}) ainda não aceita signal, chamada ao supabase sem .abortSignal()
  - useMovimentacoes.ts:37 — guard `(err as any).name === "AbortError"` continua código morto

### F358. F358 — Nenhum gatilho de revalidação (refetchOnWindowFocus off + staleTime 5min)

- **Fonte:** `docs/qa/03-ACHADOS.md:3746` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - useTriagens.ts e useRecebimentos.ts têm staleTime reduzido (2min) e um canal realtime opcional (options.enableRealtime) que nenhum chamador ativa — mecanismo morto, não um gatilho funcionando
- **Evidência no HEAD:**
  - src/components/common/AppProviders.tsx:33-37 — staleTime: 5*60*1000, refetchOnWindowFocus: false continuam inalterados
  - grep refetchInterval/staleTime em usePicking.ts, useRomaneios.ts, useProdutos.ts → nenhum resultado, continuam herdando os 5 minutos
  - src/features/inventory/pages/EstoquePage.tsx:59 — realtime continua ligado só nessa tela (enableRealtime: true)

### F359. F359 — 205 dos 284 hooks nunca são usados, colisão de nomes com TanStack Query

- **Fonte:** `docs/qa/03-ACHADOS.md:3758` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - contagem atual de src/hooks é 268 arquivos, não 274 como citado no item — não muda o veredito mas corrige o número
- **Evidência no HEAD:**
  - src/hooks/useQuery.ts e src/hooks/useMutation.ts não existem mais (ls falha) — colisão de nomes eliminada
  - src/hooks/index.ts não existe mais (barrel removido)
  - git log → commit b8e48ff 'chore: remove duplicatas mortas e barrels sem importador (E-190 lote A) (#268)'

### F418. F418 — useIndexedDB nunca fecha a conexão (closure obsoleta no cleanup)

- **Fonte:** `docs/qa/03-ACHADOS.md:4361` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Bug de closure obsoleta intacto; hook continua não usado por nenhuma tela
- **Evidência no HEAD:**
  - src/hooks/useIndexedDB.ts:4-13 — useEffect ainda tem `return () => { db?.close(); }` capturando o `db` do render em que o efeito rodou (null), deps continuam só [dbName, storeName], sem useRef
  - grep -rn 'useIndexedDB' src → só a própria declaração em src/hooks/useIndexedDB.ts:2, zero consumidores (código morto, igual ao achado)

### F419. F419 — Cronômetro da triagem conta por tick de 1s, atrasa em segundo plano

- **Fonte:** `docs/qa/03-ACHADOS.md:4378` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Cálculo ainda por contagem de ticks, não por relógio; mesmo risco de atraso em aba em segundo plano
- **Evidência no HEAD:**
  - src/hooks/useTriagemTimer.ts:79-94 — ainda `setInterval(() => setElapsedSeconds(prev => prev + 1), 1000)`, nenhum cálculo via Date.now()-startTime
  - src/hooks/useTriagemTimer.ts:19,25,47 — startTime continua guardado (useState<Date\|null>) mas não é usado no cálculo do tick, só exposto no retorno do hook
