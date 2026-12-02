# Auditoria estática — idx 508, 513, 514, 516, 565, 582, 589, 590, 603, 616

HEAD auditado: `37217c6` (main, 28/11/2026). Lente cética: cada item chegou marcado como
`implementado`; esta auditoria tentou achar por que não seria, lendo o arquivo citado neste
checkout. Sem edição de arquivo do repo, sem script que grave, sem acesso a banco de produção.

| idx | título                                            | status proposto | status confirmado                                       |
| --- | ------------------------------------------------- | --------------- | ------------------------------------------------------- |
| 508 | F119 — guarda/idempotência do picking             | implementado    | **implementado** (lacuna de UX não anula a correção)    |
| 513 | F124 — conclusão de picking em transação única    | implementado    | **implementado**                                        |
| 514 | F125 — Produtos.tsx ignora erro da query          | implementado    | **implementado**                                        |
| 516 | F127 — paginação fixa em 100                      | implementado    | **implementado**                                        |
| 565 | F176 — abc-analysis/dashboard-stats eram stubs    | implementado    | **implementado**                                        |
| 582 | F193 — KPIs "Hoje" eram acumulados                | implementado    | **implementado**                                        |
| 589 | F200 — botão de finalizar entrega não gravava     | implementado    | **implementado** (lacuna já prevista no próprio achado) |
| 590 | F201 — dashboard com trend/ocupação inventados    | implementado    | **implementado**                                        |
| 603 | F214 — chaves de invalidação do realtime de KPIs  | implementado    | **implementado**                                        |
| 616 | F227 — produtos limitado a 100 sem paginação real | implementado    | **implementado** (uma citação de linha incorreta)       |

## idx 508 (F119) — guarda de status/idempotência no picking

Confirmado. `supabase/migrations/20261123100000_WMS_picking_rpc.sql:71-77` faz
`SELECT ... FROM public.tarefas WHERE id = p_tarefa_id AND status = 'em_andamento' ... FOR UPDATE`
e `:79-81` dá `RAISE EXCEPTION 'Tarefa não encontrada ou não está em andamento...'` quando não
encontra — o lock de linha mais a condição de status impedem duas conclusões concorrentes sobre a
mesma tarefa. `:162-167` fecha a tarefa (`status = 'concluida'`), de forma que uma segunda chamada
não encontra mais `em_andamento` e falha antes de inserir novo `eventos_picking`.
`src/features/picking/services/pickingService.ts:51-66` chama essa RPC
(`supabase.rpc("concluir_tarefa_picking", ...)`) em vez de um `UPDATE` direto.

Lacuna real, mas que não derruba o status: `src/features/picking/hooks/usePicking.ts:73-84` não
expõe `updateTaskStatus.isPending` no retorno do hook, e
`src/features/picking/pages/PickingPage.tsx:236-240` não desabilita o botão "Confirmar Coleta" por
pendência de mutação (só por `!confirmQty || !isScannedCodeFromTask`). Um duplo clique ainda dispara
duas chamadas RPC, mas a segunda sempre falha pela guarda transacional do banco — o defeito original
("duplo clique duplicava histórico de picking") está corrigido; falta só robustez de UX (loading
state no botão), que é um achado de qualidade diferente do defeito descrito.

## idx 513 (F124) — conclusão de picking em transação única

Confirmado. `supabase/migrations/20261123100000_WMS_picking_rpc.sql:48-171` é uma única função
`SECURITY DEFINER` que trava a linha de estoque (`FOR UPDATE OF ep` em `:109`), debita
`estoque_posicao`/`lotes` (`:120-138`), insere `eventos_picking` e `rastreamento_historico`
(`:140-160`) e fecha a tarefa (`:162-167`) — tudo no mesmo `BEGIN...END` do Postgres, atômico.
`src/features/picking/services/pickingService.ts:55-64` propaga erro via `throw error` (não
log-e-segue). `src/features/picking/pages/PickingPage.tsx:98-106` (`handleConfirm`) usa
`try { await finishTask(...) } catch (err) { toast.error(...) }` — aguarda o resultado e só limpa o
estado em sucesso.

Sem lacunas.

## idx 514 (F125) — Produtos.tsx ignora erro da query

Confirmado. `src/hooks/useProdutos.ts:53` expõe `error` (desestruturado do `useQuery`, linhas 49-58)
no retorno do hook (linha 132). `src/pages/Produtos.tsx:57` desestrutura `error` de `useProdutos`.
`src/pages/Produtos.tsx:261-271` renderiza o bloco de erro: ícone `AlertCircle`, texto "Não foi
possível carregar os produtos." e botão "Tentar novamente" chamando `refetch()`.

Sem lacunas.

## idx 516 (F127) — paginação fixa em 100

Confirmado. `src/hooks/useProdutos.ts:9-15` declara `UseProdutosOptions` com
`page/pageSize/search/curva`; `:18-21` aplica defaults; `:56-57` chama
`productService.getAll({ page, pageSize, search, curva })`. `src/services/productService.ts:6-34`
faz `ilike` server-side em nome/sku com sanitização de termo (`:16-19`, remove `%,()*\`), filtro de
curva via `.eq("curva_abc", curva)` (`:24-26`) e `.range(from, to)` com `count: "exact"` (`:11,28`).
`src/services/productService.ts:37-52` (`contarPorCurva`) conta via `count:"exact",head:true` no
servidor, não no array truncado. `src/pages/Produtos.tsx:168-169` calcula `primeiro`/`ultimo`;
`:280-304` exibe "Mostrando {primeiro}–{ultimo} de {total}" e botões Anterior/Próxima reais
(`disabled={page<=1}` / `disabled={ultimo>=total}`). `src/pages/Produtos.tsx:190` tem
`title="Exportar a página atual em CSV"` no botão Exportar.

Sem lacunas.

## idx 565 (F176) — abc-analysis e dashboard-stats deixaram de ser stubs

Confirmado. `supabase/functions/abc-analysis/index.ts` lê `lotes`/`produtos` de verdade
(`:41-54`), calcula curva ABC real por valor em estoque com percentual acumulado e classe A/B/C
(`:84-99`), com `exigirSessao` (`:25-26`) e validação Zod dos cortes (`:10-13,32-34`). Não é mais o
eco de 29 linhas. `supabase/functions/dashboard-stats/index.ts:31-33` chama
`supabase.rpc("get_dashboard_metrics", { _dias: ... })`; a RPC existe em
`supabase/migrations/20260723162825_46412ce8-6c5c-4fd6-99a5-44c0e1e5b2e8.sql:126`
(`CREATE OR REPLACE FUNCTION public.get_dashboard_metrics(_dias integer DEFAULT 30)`, com
`GRANT EXECUTE ... TO authenticated` na linha 163). `dashboard-stats/index.ts:16,36-39` tem
`exigirSessao` e trata a recusa de admin da RPC como erro de negócio (403), não falha interna.
Commit confirmado no histórico local: `602f804` —
"feat(edges): envelope de erro 422 unico + 20 stubs executando regra de negocio real (#366)".

Lacuna já prevista na própria evidência original (não no título do achado): `expiration-check`
continua stub puro — `supabase/functions/expiration-check/index.ts:17-24` só faz
`...v.data` no corpo da resposta, sem nenhum `.from`/`.rpc`.

## idx 582 (F193) — KPIs "Hoje" eram acumulados

Confirmado linha a linha. `src/features/dashboard/hooks/useDashboard.ts:93`:
`const hoje = formatDataLocal(inicioDoDia);` — variável usada (não morta). `:117`: a contagem de
`triagensHoje` filtra `.gte("created_at", inicioDoDiaISO)`. `:130`: `entradasHoje` filtra
`.gte("data_recebimento", hoje)`. `:137`: `saidasHoje` filtra `.gte("data_conferencia",
inicioDoDiaISO)`. Commit confirmado no histórico local: `586351d` —
"fix: KPIs de hoje do dashboard contam apenas o dia local (E-152) (#217)".

Sem lacunas.

## idx 589 (F200) — botão de finalizar entrega do Romaneio

Confirmado. `src/features/shipping/hooks/useRomaneios.ts:125-139` — `registrarEntrega` chama
`shippingService.registrarEntrega(romaneioId, itemId, status, dados)`, invalida
`["romaneios"]` e dá toast de sucesso/erro (não é mais stub). `src/features/shipping/services/
shippingService.ts:276-320` insere ou atualiza de fato em `comprovantes_entrega` (busca comprovante
existente, monta payload com `status`/`data_entrega`/`recebedor_nome`/`recebedor_documento`/
`assinatura_url`/`foto_entrega_url`, faz `update` ou `insert`). Commit confirmado no histórico
local: `9e239dd` — "fix(expedicao): romaneio sai de rascunho - confirmar + registrar entrega real
(F008/F009/F011) (#192)".

Lacuna confirmada, e é exatamente a que a própria evidência original já apontava como "Armadilha",
não o defeito principal: `src/pages/Romaneios.tsx:663` chama
`onFinalizarEntrega={(rid, iid, status) => registrarEntrega(rid, iid, status)}` sem o 4º parâmetro
`dados`, e `src/components/romaneios/RomaneioDetalhesDialog.tsx` não tem nenhuma ocorrência de
`recebedor`/`assinatura`/`foto` (grep vazio) — o comprovante grava `status`+`data_entrega`, mas os
campos de prova de entrega continuam nulos na prática, embora a coluna e o código de gravação
existam.

## idx 590 (F201) — dashboard com trend/ocupação de boxes inventados

Confirmado. `src/features/dashboard/pages/DashboardPage.tsx:63-72` não tem mais literais de trend;
`ocupacaoBoxes = Math.round(estatisticas.taxaOcupacaoBox)` (linha 64), vindo de `useEstoque`.
`src/features/inventory/hooks/useEstoque.ts:124` tem o comentário
"Ocupacao real por tipo de posicao (E-153): o painel inferia 'boxes' como 82% da taxa global" e
`:125-132` define `taxaPorTipo(tipo)` calculando `ocupadosGrupo/grupo.length` sobre o subconjunto
filtrado por `tipo`, usado para `taxaOcupacaoPortaPalete`/`taxaOcupacaoBox`.
`src/features/dashboard/components/IndexKPIs.tsx:93-104` mantém `trend` opcional
(`{item.trend && (...)}`) e nenhum item de `kpiItems` em `DashboardPage.tsx` define `trend`.

Sem lacunas.

## idx 603 (F214) — chaves de invalidação do realtime de KPIs

Confirmado. `src/features/analytics/hooks/useRealtimeKPIs.ts:33-34` tem o comentário
"E-154: As chaves abaixo precisam ser as queryKeys reais do app". As chaves usadas nos handlers
(`:74-144`) — `metricas-operacionais`, `metas-kpi`, `estoque-posicoes`, `ocupacao-visual-v2`,
`operational-live`, `dashboard-stats`, `posicao-detalhe`, `triagens`, `fornecedor-scores`,
`picking-tasks`, `tarefas`, `putaway-tasks`, `recebimentos`, `lotes-list`, `kanban-lotes`,
`curva-abc`, `alertas_historico`, `rastreamento_historico` — foram confirmadas por grep como
`queryKey` real em pelo menos 17 arquivos de `src/` (ex.: `dashboard-stats` em
`src/features/dashboard/hooks/useDashboard.ts:87`). Commit confirmado no histórico local:
`cbe7711` — "fix: usa as queryKeys reais na invalidacao realtime dos KPIs (E-154) (#218)".

Sem lacunas.

## idx 616 (F227) — produtos limitado a 100 sem paginação real

Confirmado em substância, com uma citação de linha a corrigir. `src/pages/Produtos.tsx:30` declara
`const PAGE_SIZE = 50;` (não a linha 37, como a evidência original cita — linha 37 é
`const [page, setPage] = useState(1);`). `src/pages/Produtos.tsx:62-67` passa
`{ page, pageSize: PAGE_SIZE, search: debouncedSearch, curva: curvaFilter }` para `useProdutos`.
A `queryKey` real da listagem (`["produtos","lista",{page,pageSize,search,curva}]`) e a chamada
`productService.getAll({page,pageSize,search,curva})` estão em
`src/hooks/useProdutos.ts:56-57` — não nas linhas 60-63 citadas na evidência original, que são a
query separada de estatísticas (`queryKey: ["produtos","stats"]`, `contarPorCurva()`).
`src/services/productService.ts:11` tem `.select("*", { count: "exact" })`, com `.range(from,to)`
na linha 28. `src/pages/Produtos.tsx:280-304` exibe "Mostrando X–Y de Z" com Anterior/Próxima
reais. `stats.total` vem de `productService.contarPorCurva()` via `useProdutos.ts:60-63,115-123`
(contagem agregada real, não do array da página).

Lacuna de citação (não de implementação): a evidência original aponta
`src/hooks/useProdutos.ts:60-63` para a `queryKey`/chamada da listagem paginada, mas essas linhas
são a query de estatísticas; a listagem paginada está em `:56-57`. A funcionalidade descrita existe
e está correta — só a referência de linha está deslocada em ~4 linhas.
