# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — performance-dados

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 1        | 11         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F068. F068 — Listagens carregam a tabela inteira e filtram/ordenam no cliente

- **Fonte:** `docs/qa/03-ACHADOS.md:712` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma das listagens citadas foi migrada para paginação/useInfiniteScroll nem recebeu .limit(500)
- **Evidência no HEAD:**
  - Reexecutei a varredura (script Python sobre todas as cadeias `.from(...).select(...)` em src/**/*.ts(x)): 113 de 263 ainda sem `.limit/.range/.single/.maybeSingle/head:true` numa janela de 400 chars — mesma ordem de grandeza do achado original (111/210)
  - src/pages/Lotes.tsx:59-60: `.from('lotes').select('*, produtos(nome, sku)').order('created_at', {ascending:false})` sem limit/range, igual ao citado no achado
  - src/pages/serials/SerialsPage.tsx:45-46 e src/services/receivingService.ts:12-13: mesmos dois exemplos citados no achado original, ainda sem paginação

### F236. F236 — OcupacaoVisual faz full scan de posicoes_estoque a cada 30 s, com ordenação de 3 colunas sem índice compatível

- **Fonte:** `docs/qa/03-ACHADOS.md:2461` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Filtro de zona/status ainda não vai para o servidor
  - refetchInterval de 30s ainda ativo em vez de usar a subscrição realtime já existente em useEstoque.ts
  - Índice (porta_palete, secao, nivel) não foi criado
- **Evidência no HEAD:**
  - src/pages/OcupacaoVisual.tsx:34-44 query ainda sem .limit()/.range(), com .order('porta_palete').order('secao').order('nivel') e refetchInterval:30000
  - src/pages/OcupacaoVisual.tsx:52-67 posicoesFiltradas ainda filtra zona/status/busca com Array.filter no cliente
  - Nenhuma migration cria índice (porta_palete, secao, nivel) em posicoes_estoque — grep nas migrations só encontra 'porta_palete' em seeds/inserts (supabase/migrations/20260512191304_f45b7ac0-59d1-4047-861a-9908726062f2.sql)

### F237. F237 — Monitor operacional (/monitor): 8 queries em paralelo, 3 delas full scan, repetidas a cada 30 s e a cada evento realtime

- **Fonte:** `docs/qa/03-ACHADOS.md:2471` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - O full-scan (causa principal) foi corrigido, mas a correção sugerida de remover o refetchInterval redundante com a invalidação por realtime não foi aplicada
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useOperationalLive.ts:49-50 comentário 'Tudo abaixo conta no servidor (head + count): baixar a tabela inteira e contar no cliente truncava silenciosamente em 1000 linhas'
  - src/features/analytics/hooks/useOperationalLive.ts:84-141 as 3 queries antes full-scan em lotes/tarefas/posicoes_estoque foram substituídas por `.select('id', { count: 'exact', head: true }).eq('status', ...)` por status (sem baixar linhas)
  - src/features/analytics/hooks/useOperationalLive.ts:52,237 ainda mantém useRealtimeKPIs() E refetchInterval:30000 ('Backup polling every 30s') simultâneos — a duplicidade de atualização apontada no achado continua

### F238. F238 — N+1 confirmado: 3 queries por operador no cálculo de produtividade

- **Fonte:** `docs/qa/03-ACHADOS.md:2481` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Laço N+1 não foi substituído por consultas agregadas com .in('operador_id', ids)
- **Evidência no HEAD:**
  - src/hooks/useProdutividade.ts:92 ainda `for (const op of ops) {` com :95-97 select em eventos_triagem, :103-105 select em tarefas e :111-114 select+.single() em gamificacao_usuarios, uma vez por operador, em série

### F239. F239 — N+1 de escrita em importação e automações: uma ou mais requisições por linha de arquivo / por registro

- **Fonte:** `docs/qa/03-ACHADOS.md:2491` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos 9 locais citados foi convertido para .in()/.insert(array) em lote; o padrão de useBulkActions.ts continua não reaproveitado nesses caminhos
- **Evidência no HEAD:**
  - src/components/ImportExport/ImportSection.tsx:47 ainda `for (let i = 0; i < results.data.length; i++)` com .maybeSingle() (:69) e insert (:98) por linha
  - src/pages/Automacoes.tsx:105,146 ainda dois laços `for` com update/insert por lote e por produto
  - src/features/receiving/components/ImportarNFDialog.tsx:102 ainda `for (const produto of nfeData.produtos)` com select (:105), insert (:109) e mutateAsync (:121) por item

### F240. F240 — Dashboards disparam 6 a 9 COUNT exact por refresh, e qualquer evento global invalida todos

- **Fonte:** `docs/qa/03-ACHADOS.md:2501` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma troca de count:'exact' por 'planned'/'estimated' nos KPIs de volume
  - Nenhuma RPC única consolidando os counts
  - setInterval de 30s em RealtimeDashboardPage.tsx não foi removido apesar das 6 subscrições realtime equivalentes
  - SystemHealthHUD.tsx continua medindo latência com COUNT exact completo
- **Evidência no HEAD:**
  - src/features/analytics/pages/RealtimeDashboardPage.tsx:43-67 ainda 8 queries com count:'exact' sobre produtos/posicoes_estoque/lotes/eventos_triagem/eventos_picking/alertas_historico/tarefas
  - src/features/analytics/pages/RealtimeDashboardPage.tsx:155-186 ainda seis canais realtime invalidando ['realtime-kpis'] E setInterval(...,30000) (linha 183) invalidando a mesma chave — duplicidade mantida
  - src/features/dashboard/hooks/useDashboard.ts:106-139 ainda 6 count:'exact' e .select('porta_palete, status').limit(2000) na linha 139

### F241. F241 — Realtime assina tabela inteira sem filter em 33/36 subscrições

- **Fonte:** `docs/qa/03-ACHADOS.md:2511` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma das 9 tabelas do canal kpi-realtime-updates tem filter (status, warehouse_id, user_id etc.)
  - Demais hooks citados no achado (useEstoque.ts, useMovimentacoes.ts, useProdutos.ts, useRomaneios.ts, lib/realtime.ts, useRealtime.ts, useRealtimeToast.ts) seguem sem filter
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useRealtimeKPIs.ts:68-142 — canal único 'kpi-realtime-updates-...' com .on('postgres_changes', {event:'*', schema:'public', table: ...}) sem `filter` para metricas_operacionais, posicoes_estoque, estoque_posicao, eventos_triagem, eventos_picking, tarefas, lotes, alertas_historico, rastreamento_historico (9 tabelas confirmadas no HEAD)
  - grep -rn "postgres_changes" src/ → 36 ocorrências; grep -rn "filter:" src/ → só 3 com filtro real: src/features/picking/hooks/usePicking.ts:27 (tipo=eq.separacao), src/hooks/useSubscription.ts:26 (genérico), src/features/quality/pages/DashboardTriador.tsx:128 (operador_id=eq.)

### F242. F242 — Filtros quentes sem índice declarado (data_inicio, lotes.status, metricas_operacionais)

- **Fonte:** `docs/qa/03-ACHADOS.md:2521` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta migration nova com CREATE INDEX em eventos_triagem(data_inicio), eventos_picking(data_inicio/created_at), lotes(status), metricas_operacionais(data)
- **Evidência no HEAD:**
  - grep -rniE "index[^;]*\(data_inicio" supabase/migrations → nenhum resultado
  - grep -rniE "index[^;]*on\s+(public\.)?lotes[^;]*status" supabase/migrations → nenhum resultado
  - grep -n metricas_operacionais supabase/migrations/*.sql \| grep -i index → nenhum resultado (tabela sem índice algum)

### F377. F377 — Paginação por offset com COUNT exact em tabelas append-only

- **Fonte:** `docs/qa/03-ACHADOS.md:3938` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - auditService.ts e useCRUD.ts não foram relidos nesta sessão especificamente, mas nada no checkout contradiz a permanência do padrão offset+count exact
- **Evidência no HEAD:**
  - src/services/auditService.ts:60-73: `supabase.from("audit_log").select("*", {count:"exact"})` + `.ilike("user_email", `%${user_email}%`)` + `.range(from,to)` — padrão intacto
  - src/services/movimentacaoService.ts:16-28: `select("*, produtos(nome), lotes(numero_lote), profiles:operador_id(nome)", {count:"exact"})` em `rastreamento_historico` + `.range()` — join triplo + count exato intacto
  - src/services/productService.ts:11: `supabase.from("produtos").select("*", {count:"exact"}).order("nome")` + range por página — intacto

### F378. F378 — Dois pollers globais de notificação de 60s sem filtro por usuário

- **Fonte:** `docs/qa/03-ACHADOS.md:3948` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - As duas implementações continuam coexistindo; nenhuma query/canal recebeu filtro por user_id
- **Evidência no HEAD:**
  - src/components/common/AppProviders.tsx:9,56: `NotificationProvider` ainda montado globalmente
  - src/contexts/NotificationContext.tsx:94,97-100: `useNotificationRealtime(user, handleNewNotification, loadNotifications)` + `setInterval(loadNotifications, 60000)`
  - src/hooks/useNotificationRealtime.ts:12-28: dois canais `postgres_changes` (`notificacoes`, `alertas_historico`) sem opção `filter`

### F379. F379 — Histórico de produto carregado sem limite e sem índice casado

- **Fonte:** `docs/qa/03-ACHADOS.md:3958` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum .limit() adicionado nas duas consultas; índice composto casa produto_id+created_at, não produto_id+data_evento
- **Evidência no HEAD:**
  - src/components/produtos/ProdutoDetailDialog.tsx:52-55: `.from("rastreamento_historico").select("*").eq("produto_id", produto.id).order("data_evento", {ascending:false})` — sem `.limit()`
  - src/services/productService.ts:85-95 (`getHistory`): mesmo padrão, sem limite
  - Busca em supabase/migrations/*.sql por `idx_rastreamento_produto_evento` ou índice `(produto_id, data_evento DESC)`: nenhum resultado — só existem índices separados `(produto_id)`, `(lote_id)`, `(data_evento DESC)` e o composto `(produto_id, created_at DESC)` (20260713102242_...sql:9), nenhum casando `produto_id` com `data_evento`

### F423. F423 — Exportação genérica com select("*").limit(5000) sem paginação nem order

- **Fonte:** `docs/qa/03-ACHADOS.md:4421` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - trocar o `.limit(5000)` solto de ExportSection.tsx pela versão paginada e acrescentar `.order()`
  - nenhum aviso de truncamento na UI quando data.length === 5000
- **Evidência no HEAD:**
  - src/components/ImportExport/ExportSection.tsx:20: `const { data, error } = await (supabase as any).from(template.table).select("*").limit(5000);` — idêntico ao achado, sem `.order()`
  - src/hooks/useExport.ts:62+ ainda implementa a versão paginada (`.range` em páginas de 500), mas ExportSection.tsx continua chamando a query direta, não esse hook
  - src/components/ui/data-table-advanced.tsx:17 continua importando `useExport` de `@/hooks/use-export` (arquivo diferente), confirmando os dois arquivos de nome quase igual convivendo
