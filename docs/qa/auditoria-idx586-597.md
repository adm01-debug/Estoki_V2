# Auditoria (advogado da implementação) — idx 586-597 — HEAD 37217c6

Reverificação estática no checkout atual (`/home/user/Estoki_V2`, HEAD `37217c6`, 2026-11-28) dos 10 itens
abaixo, julgados `parcial`/`não implementado` por análise anterior. Tentativa deliberada de refutar cada
veredito (nomes alternativos, `features/` vs `pages/`, hooks, `_shared/`, migrations recentes,
`cron.schedule`, `invoke<T>(` multi-linha) — nenhum achou perna de implementação que derrubasse o
veredito proposto. Todos os 10 mantidos.

## idx 586 — F197 — Previsão de demanda IA: sazonalidade tabelada à mão e giro_mensal nunca preenchido → `nao_implementado`

- `src/features/analytics/pages/DemandForecastPage.tsx:100` — `const giro = produto.giro_mensal ?? 30;`
  inalterado.
- `:105` — `fatorSazonal = [0.8,0.85,0.9,1.0,1.05,1.1,1.0,0.95,1.1,1.15,1.3,1.4][mesAtual]`, array fixo por
  mês.
- `:114-115` — `tendencia` ainda deriva só do `fatorSazonal` do mês.
- `grep -rn giro_mensal src/ supabase/functions/ supabase/migrations/` filtrado por
  insert/update/upsert/set → vazio; nenhum fluxo grava `giro_mensal`, o fallback de 30 un/mês continua
  sendo o caso geral.
- `src/features/analytics/hooks/useDemandForecast.ts:23-55` — `movingAverage`/`exponentialSmoothing`/
  `trend` continuam definidas e exportadas, mas a página (`:73`) só desestrutura `gerarPrevisaoIA`;
  nenhuma das 3 é chamada em lugar nenhum do arquivo.

**Mantido**: `nao_implementado`.

## idx 587 — F198 — Multi-filial: warehouse_id lido no dashboard mas quase nenhum fluxo grava → `parcial`

- Resolvido para `orders`: `src/pages/orders/OrdersPage.tsx:81,156,378-380` — formulário tem campo
  `warehouse_id`; `src/services/orderService.ts:89-95` — `create()` aceita e insere `warehouse_id`.
- Não resolvido para as outras 3 tabelas: `grep -rn warehouse_id` em
  `src/features/inventory/components/BoxForm.tsx`, `PortaPaleteForm.tsx`, `src/hooks/useTarefas.ts`,
  `src/hooks/usePutaway.ts`, `supabase/functions/create-lot/index.ts`, `src/services/batchService.ts`,
  `src/services/receivingService.ts` → zero ocorrências em todos os 7 arquivos.
- `supabase/migrations/20261122100000_WMS38_multi_filial_dashboard.sql:7-17` — `ADD COLUMN` nas 4
  tabelas (`posicoes_estoque`, `lotes`, `orders`, `tarefas`) continua sem `DEFAULT`/trigger.

**Mantido**: `parcial` (só `orders` grava `warehouse_id`; `posicoes_estoque`, `lotes` e `tarefas`
continuam sem nenhum escritor).

## idx 588 — F199 — Seleção múltipla e bloqueio/liberação em massa do Estoque inalcançáveis → `nao_implementado`

- `src/features/inventory/pages/EstoquePage.tsx:64-67` — `selectedIds`/`toggleSelection`/`clearSelection`
  declarados; `:309-361` — barra de ação em massa (Bloquear/Liberar, via `handleBulkUpdate`) existe e lê
  `selectedIds`.
- `grep -n toggleSelection` no arquivo → só a própria declaração (`:65`); nenhum outro ponto chama
  `toggleSelection`.
- `:480` — `onSelectPosition={(p) => { haptics.light(); setSelectedPosition(p); }}` passado a
  `EstoqueMapaTab`; `:537` — `onSelect={(p) => { haptics.light(); setSelectedPosition(p); }}` passado a
  `EstoqueVirtualList` — ambos só abrem o detalhe (`selectedPosition`), nenhum chama `toggleSelection`.
- `src/features/inventory/components/estoque-page/EstoqueVirtualList.tsx:9-13` — prop continua só
  `onSelect`, sem suporte a seleção múltipla.
- Consequência: `selectedIds` nunca sai de `[]` por nenhuma ação do usuário — a barra de ação em massa
  (que existe no JSX) é código morto, inalcançável.

**Mantido**: `nao_implementado`.

## idx 591 — F202 — Curva ABC classifica por peso, não por valor; 3 implementações mortas → `nao_implementado`

- `src/features/analytics/hooks/useCurvaABC.ts:89-91` — comentário "Sem coluna de valor no schema: usa
  peso_unitario como proxy de valor unitário" / `valorUnitario = Number(p.peso_unitario)` inalterado.
- `src/services/abcService.ts:19,34` e `src/hooks/useABCAnalysis.ts:19,34` — ambos continuam
  consultando/multiplicando `preco_venda`.
- `grep -rn preco_venda supabase/migrations/*.sql` → vazio, a coluna continua inexistente no schema.
- `grep -rln 'abcService|useABCAnalysis' src/` (excluindo os próprios arquivos) → só
  `src/services/index.ts:1` (barrel de re-export); zero consumidores reais.

**Mantido**: `nao_implementado`.

## idx 592 — F203 — Previsão de demanda apresentava sazonalidade inventada como IA → `parcial`

- `src/features/analytics/pages/DemandForecastPage.tsx:189-192` — subtítulo agora diz "Recomendações por
  IA (Lovable) e estimativa heurística local de giro e sazonalidade" (antes não distinguia IA de
  heurística).
- `:100,105` — `fatorSazonal` continua array de 12 constantes fixas; cálculo heurístico inalterado.
- `supabase/functions/previsao-demanda/index.ts:49` — `const { data: produtos, error: produtosError } =
  await produtosQuery.limit(20);` confirmado; `grep -n '20\b'` na página não encontra texto explicando o
  teto ao usuário.

**Mantido**: `parcial` (ganhou transparência no texto, não removeu as constantes nem expõe o teto de 20).

## idx 593 — F204 — Falha de consulta virava lista vazia em 7 de 15 páginas → `parcial`

- Corrigidas: `ShippingPage.tsx`, `PickingPage.tsx`, `OperationalMonitorPage.tsx`,
  `RealtimeDashboardPage.tsx` (error desestruturado e renderizado em todas).
- `src/features/analytics/pages/ABCAnalysisPage.tsx:16` — `const { produtos, loading, recalcular,
  getEstatisticas } = useCurvaABC();` sem `error`; `grep -n error` no arquivo não retorna nada.
- `src/features/quality/pages/DashboardTriador.tsx` — `loadRecentActivity`/`loadTriagensHoje` ainda
  fazem `const { data } = await supabase...` e `const { count } = await supabase...` descartando
  `error`.
- `src/features/dashboard/hooks/useDashboard.ts` expõe `error: queryError?.message ?? null`, mas
  `grep -n error src/features/dashboard/pages/DashboardPage.tsx` não retorna nenhuma ocorrência — a
  página nunca lê o campo.

**Mantido**: `parcial` (4 páginas corrigidas; ABCAnalysisPage, DashboardPage e DashboardTriador — 2
locais — continuam sem ler/tratar `error`).

## idx 594 — F205 — Resultado de triagem é texto livre com vocabulário divergente entre telas → `nao_implementado`

- `src/integrations/supabase/types.ts:1418` — `resultado: string | null` em `eventos_triagem`, sem enum.
- `src/features/quality/pages/FormularioTriagem.tsx:145,165` — `handleSubmit` só grava
  `"aprovado"|"reprovado"`.
- `src/features/quality/pages/DashboardTriador.tsx:404-406,415` — compara `item.resultado === "aprovado"`
  / `"rejeitado"` (valor nunca gravado pelo formulário).
- `src/features/quality/pages/TriagemPage.tsx:156,158-160` — conta `"ressalva"`/`"triagem_conferencia"`/
  `status_producao`/`"divergente"`; nenhum desses valores é gravado em `eventos_triagem` (a tabela não
  tem coluna `status_producao`).
- `src/types/triagem.ts:8` — `ResultadoTriagem` declara `"aprovado_parcial"`, que o formulário não usa.

**Mantido**: `nao_implementado`.

## idx 595 — F206 — Amostragem ISO 2859-1 calculada e descartada no formulário de triagem → `nao_implementado`

- `src/features/quality/pages/FormularioTriagem.tsx:419-423` — `AmostragemAutomatica` recebe só
  `tamanhoLote`/`sku`/`triagens`; `onConfirmarAmostra={() => setAmostragemConfirmada(true)}` descarta os
  3 argumentos (`tamanhoAmostra`, `metodo`, `criterios`) que o componente calcula.
- `:163-166` — `updateTriagem.mutateAsync` grava só `id`/`resultado`/`observacoes`/`data_fim`, nenhum
  campo de amostragem.
- `src/features/quality/components/AmostragemAutomatica.tsx:30-31,39-40` — `itensVerificados`/
  `defeitosEncontrados` continuam com default `0` via props, e o pai não os passa.
- `:144` — veredito ainda usa `defeitosEncontrados > criterios.rejeite` (não `>=`), critério de rejeição
  invertido frente à norma.

**Mantido**: `nao_implementado`.

## idx 596 — F207 — Concluir putaway grava evento com tipo inexistente no enum → `parcial`

- `src/hooks/usePutaway.ts:80-108` — agora move estoque de fato: `upsert` em `estoque_posicao` no destino
  e remoção/decremento na origem.
- `:111-120` — insert em `rastreamento_historico` ainda usa `tipo_evento: "entrada_estoque" as any`;
  `grep -n "entrada_estoque\|armazenamento" supabase/migrations/*.sql` mostra que o enum
  `tipo_evento_rastreamento` só tem `armazenamento`/`armazenamento_pallet`, nunca `entrada_estoque`. Os
  demais campos do insert continuam com `as any` e sem checagem de erro do insert.

**Mantido**: `parcial` (estoque passou a mover de verdade; o evento de auditoria continua com tipo
inválido e sem tratamento de erro).

## idx 597 — F208 — Conferência de recebimento: escanear é clique sem leitura, sem elo de rastreabilidade → `parcial`

- `src/features/receiving/pages/ConferenciaRecebimento.tsx:131-134` — `handleScanItem` ainda é só
  `setItemScanned(true)` + toast, sem leitura real.
- `:136-148` — `handleScanLocation` busca uma posição livre no banco e grava `posicaoDestinoId`, mas não
  compara com nenhum código escaneado — ainda não é leitura/validação física.
- `:188-203` — upsert em `estoque_posicao` no destino quando `posicaoDestinoId` existe (comentário
  "F026"), mas `grep -n tipo_evento` no arquivo não retorna nada — nenhum evento é criado em
  `rastreamento_historico`.
- `:247-256,385-396` — `volumesNaoEncontrados`/`volumesFaltantes` são `useMemo`, só exibidos na UI, não
  persistidos em nenhuma coluna.
- `src/components/admin/AuditoriaEnterpriseViewer.tsx:29` — ainda afirma "Conferência Cega | Implementado
  | `src/pages/ConferenciaRecebimento.tsx`"; `ls src/pages/ConferenciaRecebimento.tsx` confirma que o
  caminho não existe (o arquivo real é `src/features/receiving/pages/ConferenciaRecebimento.tsx`).

**Mantido**: `parcial` (upsert de estoque no destino foi adicionado; scan sem leitura real, sem evento de
rastreamento, avarias não persistidas e caminho falso no painel de auditoria continuam).

---

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_014nTibV9CSKZddCUv2wsoXf
