# Auditoria idx 598–608 (F209 a F219, exceto F214) — HEAD `37217c6`

Reverificação estática dos 10 achados abaixo, com lente "advogado da implementação": tentar provar
que o status proposto está errado, procurando em nomes alternativos, `features/` vs `pages/`, hooks,
`_shared/`, migrations recentes e `cron.schedule`. Nenhum achado foi derrubado — todos os 10 seguem o
status proposto, evidência reconfirmada neste checkout.

## idx 598 — F209 Curva ABC classifica por peso e mostra resultado em R$; 2 cópias mortas usando coluna inexistente

**Status: nao_implementado** (mantido)

- `src/features/analytics/hooks/useCurvaABC.ts:90` — `const valorUnitario = Number(p.peso_unitario) || 0;`
  (comentário na própria linha 89 confirma: "Sem coluna de valor no schema: usa peso_unitario como
  proxy de valor unitário").
- `src/components/analytics/abc/ABCProductList.tsx:130` — `R$ {p.valor_total.toLocaleString(...)}`;
  linha 84 oferece `<SelectItem value="valor">Por Valor</SelectItem>`.
- `src/services/abcService.ts:19` — `produto:produtos(id, nome, sku, preco_venda)`; linha 34 —
  `(prod.preco_venda || 0) * (item.quantidade_atual || 0)`. `grep -rn preco_venda
  supabase/migrations/*.sql` → vazio (coluna não existe no banco).
- `src/hooks/useABCAnalysis.ts:10` define `useABCAnalysis()`; `grep -rn "useABCAnalysis("
  src` → só a própria declaração (zero consumidores). `abcService` só é usado por `src/services/index.ts`
  (re-export), também sem consumidor de UI.

Lacunas: rótulo R$ continua sobre valor que é peso; `abcService.ts` e `useABCAnalysis.ts` não foram
removidos nem corrigidos.

## idx 599 — F210 Expedição: contador de entregas nunca escrito e estoque não baixa no despacho

**Status: parcial** (mantido, melhorou)

- `src/features/shipping/services/shippingService.ts:28-49` — `sincronizarEntregasRealizadas`
  recalcula `comprovantes_entrega` e grava `romaneios.entregas_realizadas`; chamada em
  `registrarEntrega` na linha 322.
- `src/features/shipping/services/shippingService.ts:132` — `total_entregas: itens.length` gravado em
  `criarRomaneio`.
- `src/features/shipping/services/shippingService.ts:212-234` — `atualizarStatus` só grava
  `status`/`data_saida`/`data_retorno`; `grep -rn move_stock src/features/shipping` → vazio (nenhuma
  baixa de estoque no despacho).
- `src/features/shipping/pages/ShippingPage.tsx:300-301` — `Progress value={(r.entregas_realizadas /
  r.total_entregas) * 100}` sem guarda contra `total_entregas = 0`.

Lacunas: baixa de estoque no despacho (`move_stock` com `p_tipo_evento: 'saida_transporte'`) continua
não implementada; divisão sem guarda contra `total_entregas = 0` permanece.

## idx 600 — F211 FEFO implementado em hooks mas não plugado no picking

**Status: nao_implementado** (mantido, novo)

- `src/features/picking/services/pickingService.ts:6-17` — `getTasks()` continua
  `.eq("tipo", "separacao").order("prioridade", { ascending: false })`, sem join em `lotes`/`data_validade`.
- `src/features/picking/services/pickingService.ts:33-35` — `updateTaskStatus(taskId: string, status:
  string, ...)` com `status` tipado como `string`, não como enum `status_tarefa`.
- `grep -rn "useFEFO\|useFIFO\|useLIFO" src` → só as 3 próprias declarações
  (`src/hooks/useFEFO.ts:8`, `src/hooks/useFIFO.ts:11`, `src/hooks/useLIFO.ts:8`): zero consumidores.

Lacunas: criação da tarefa de separação não escolhe lote via `useFEFO` nem grava `lote_id`; fila de
picking continua ordenada só por prioridade, sem considerar validade/lote.

## idx 601 — F212 Enums do front ainda duplicados à mão e divergentes do banco

**Status: nao_implementado** (mantido, novo)

- `src/types/trocas.ts:3-10` — `StatusRegistro` = `pendente|em_analise|autorizado|em_transito|recebido|
  finalizado|cancelado`, vs enum real `status_registro_td` em `src/integrations/supabase/types.ts:5687-5693`
  = `aberto|em_analise|aprovado|recusado|em_transito|recebido|finalizado` (confirmado lido): `pendente`/
  `autorizado`/`cancelado` não existem no banco, `recusado` não existe no front.
- `src/types/triagem.ts:6` — `StatusTriagem` = `pendente|em_andamento|pausado|concluido|cancelado`,
  declarada à mão.
- `src/types/recebimento.ts:2-9` lista 7 status (`aguardando|em_transito|recebido|em_conferencia|
  conferido|divergencia|cancelado`); `types.ts` confirma `status_recebimento` com 8 valores (inclui
  `quarentena`, adicionado via `ALTER TYPE` na migration `20260513191848_...sql:2`).
- `src/types/movimentacao.ts:5-19` — `TipoMovimentacao` soma `TipoEventoRastreamento` (via
  `Database["public"]["Enums"]["tipo_evento_rastreamento"]`, linha 3) a 14 literais soltos.
- `grep -n "ALTER TYPE" supabase/migrations/*.sql` → só `status_recebimento`, `status_tarefa`,
  `tipo_tarefa`, `tipo_alerta`; `tipo_evento_rastreamento_v2` nunca foi aplicado via `ALTER TYPE` e
  `src/integrations/supabase/types.ts` (bloco `rastreamento_historico`, coluna `tipo_evento`) confirma
  que a coluna ainda usa `Database["public"]["Enums"]["tipo_evento_rastreamento"]` (não `_v2`).
- `npx tsc --noEmit` → saída vazia (0 erros), confirmando que a divergência não é pega em compilação.

Lacunas: trocar as 4 declarações manuais por `Database["public"]["Enums"]["<enum>"]` (padrão já usado em
`movimentacao.ts:3` para `TipoEventoRastreamento`, mas anulado pela união com literais soltos logo
abaixo).

## idx 602 — F213 Realtime ligado em apenas 1 tela das 7 que o hook expõe

**Status: nao_implementado** (mantido, novo)

- `grep -rn enableRealtime src` → a única chamada com o valor `true` é
  `src/features/inventory/pages/EstoquePage.tsx:59: enableRealtime: true,`.
- Consumidores sem a flag, confirmados lendo cada página: `src/features/picking/pages/PickingPage.tsx:32`
  (`usePicking()` sem opções), `src/features/quality/pages/TriagemPage.tsx:65` (`useTriagens()`),
  `src/features/receiving/pages/RecebimentoPage.tsx:78` (`useRecebimentos()`),
  `src/features/shipping/pages/ShippingPage.tsx:48` (`useRomaneios()`), `src/pages/Produtos.tsx:62-67`
  (`useProdutos({ page, pageSize, search, curva })`, sem `enableRealtime`),
  `src/pages/inventory/StockMovementsPage.tsx:31` (`useMovimentacoes()`).

Lacunas: decidir por módulo: ligar `enableRealtime` nas páginas-lista restantes ou remover o código de
assinatura morto dos 6 hooks.

## idx 604 — F215 Hooks continuam sem `.limit()`/`.range()`; PostgREST corta em 1000 linhas

**Status: nao_implementado** (mantido, novo)

- `src/features/analytics/hooks/useCurvaABC.ts:49,59,63-66` — `.from("produtos").select(...)`,
  `.from("lotes").select(...)` e `.from("rastreamento_historico").select(...).gte(...)` continuam sem
  `.limit()`/`.range()`.
- `src/hooks/useTrocasDevolucoes.ts:71-74` — `.from("trocas_devolucoes").select("*").order("created_at",
  { ascending: false })` ainda sem limite.
- `supabase/config.toml` (59 linhas neste HEAD, não mais 7 — arquivo cresceu com comentário e seções
  `[functions.*]`) ainda sem seção `[api] max_rows`: vale o teto padrão de 1000 linhas.

Lacunas: mover agregações (Curva ABC, score de fornecedor, produtividade, ranking) para view/RPC no
banco, ou aplicar `.limit(500)` + paginação como em `movimentacaoService.ts`.

## idx 605 — F216 Marcar como lida/Limpar todas ainda só mudam a tela, falha de banco continua engolida

**Status: nao_implementado** (mantido, novo)

- `src/contexts/NotificationContext.tsx:134-140` — `markAsRead` ainda `await dbMarkAsRead(id)` seguido de
  `setNotifications` local sem checar sucesso.
- `src/hooks/useNotificationOperations.ts:96-119` — catch de `markAsRead` ainda só `if
  (import.meta.env.DEV) console.error(...)`, sem lançar nem propagar erro em produção;
  `markAllAsRead` (linhas 121-164) tem o mesmo catch silencioso (linhas 158-160).
- `src/hooks/useNotificacoes.ts:266-274` — `limparTodas` ainda só `setNotificacoes([])` e `return true`,
  sem nenhuma escrita no banco.
- `src/hooks/useNotificacoes.ts:239-264` — `removerNotificacao` ainda só persiste quando
  `notif?.tipo === "alerta"` (linha 243), comentário "Notificações regulares não são deletadas, apenas
  marcadas como lidas" (linha 255) permanece.

Lacunas: `markAsRead`/`markAllAsRead` devolverem sucesso/erro e revertido estado local no erro;
`limparTodas`: implementar escrita real ou remover o botão da UI.

## idx 606 — F217 `VITE_APP_ENV` ainda nunca definida; `isProduction()` foi corrigido mas `envConfig.name` não

**Status: parcial** (mantido, novo)

- `src/config/environment.ts:102` — `isProduction = () => envConfig.name === "production" ||
  import.meta.env.PROD`, com comentário nas linhas 100-101 explicando a correção (`import.meta.env.PROD`
  é o modo do Vite, independente de `VITE_APP_ENV`).
- `src/config/environment.ts:49` — `const env = (import.meta.env.VITE_APP_ENV || "development") as
  Environment;` continua assim; o branch `if (env === "production")` (linha 89) só roda se essa variável
  estiver setada. `.env.example:9` ainda tem só `VITE_APP_ENV="development"`; `grep -n VITE_APP_ENV
  .github/workflows/cd.yml` → vazio (CD não injeta a variável).
- `src/config/feature-flags.tsx:189-191` — `const env = envConfig.name; const baseFlags = {
  ...(defaultFlags[env] || defaultFlags.production) }` continua usando esse `env` quebrado: em build de
  produção real sem `VITE_APP_ENV`, `env` é `"development"` (chave existe em `defaultFlags`), então não
  cai no fallback `.production`.
- `src/config/api-client.ts:64-68` — `cacheTTL: envConfig.limits.cacheExpiry` continua herdando o valor
  de 5 minutos (linha 84 de `environment.ts`) em produção real, porque o ajuste para 15 min
  (`environment.ts:90`) depende do mesmo `env` não corrigido.

Lacunas: `env`/`envConfig.name` em `loadEnvConfig` ainda não reflete produção real (só
`isProduction()`/`isDevelopment()` foram corrigidos via `import.meta.env.PROD`); `feature-flags.tsx`
ainda serve o conjunto de flags de `development` em build de produção; `cacheExpiry` ainda fica em 5min
em produção em vez de 15min.

## idx 607 — F218 Pipeline de analytics continua sem destino funcional

**Status: nao_implementado** (mantido, novo)

- `src/config/analytics.ts:67-71` — `flushEvents` ainda faz `eventQueue = []` (linha 71) antes do `try`
  (linha 73) que tenta enviar; `eventsToSend` é copiado na linha 70 e só depois a fila é zerada.
- `grep -rn "lib/analytics" src` → nenhum importador de `src/lib/analytics.ts` fora dele mesmo (o arquivo
  existe, 1011 bytes, mas `initAnalytics()` nunca é chamado; `window.gtag` nunca é criado).
- `src/config/analytics.ts:87` — `if (envConfig.apiUrl && isProduction())`: `isProduction()` já foi
  corrigido (achado 606), mas `envConfig.apiUrl` continua vazio (`.env.example:12` —
  `VITE_API_URL=""`), então o branch do backend próprio continua morto na prática.
- `src/hooks/use-export.ts:3` continua sendo o único chamador real de `trackEvent`.
- `git log --oneline -- src/config/analytics.ts` → só `52b02f6 build(deps): bump @tanstack/react-query
  ...`, nenhum fix.

Lacunas: decidir destino (GA4 real via `initAnalytics`, ou tabela Supabase) e ligar; mover
`eventQueue = []` para depois do envio bem-sucedido.

## idx 608 — F219 Web Vitals ainda enviados para `/api/vitals` inexistente, engolido pelo rewrite da Vercel

**Status: nao_implementado** (mantido, novo)

- `src/lib/web-vitals.ts:172-187` — `navigator.sendBeacon("/api/vitals", ...)` dentro de try/catch vazio
  (linhas 184-186), inalterado.
- `ls api` → diretório não existe; `ls supabase/functions | grep -i vital` → nenhum destino existe.
- `vercel.json:6` — `"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]` continua
  catch-all, sem exceção para `/api/*`.
- `src/main.tsx:7,44` confirma que `initWebVitals()` continua sendo chamado de verdade.

Lacunas: trocar destino por edge function do Supabase (ex.: `/functions/v1/metrics`) ou gravação em
tabela com RLS.
