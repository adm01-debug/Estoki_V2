# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — Alertas e reposicao

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 2                  | 6        | 11         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F006. F006 — Alertas e sugestões do cron nascem no tenant 'default' e ficam invisíveis para outras filiais

- **Fonte:** `docs/qa/03-ACHADOS.md:73` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - stock-alert/index.ts:57 e reorder-check não derivam tenant_id do produto nem gravam a coluna explicitamente — dependem do DEFAULT effective_tenant_id()/default_tenant_id()
- **Evidência no HEAD:**
  - supabase/functions/stock-alert/index.ts — grep 'tenant_id' não retorna nenhuma ocorrência no arquivo inteiro.
  - supabase/functions/stock-alert/index.ts:56-58 — insert em alertas_historico(toInsert) sem campo tenant_id explícito; supabase/functions/_shared/alertas.ts (montarAlertas) só preenche produto_id/tipo/severidade, nunca tenant_id.
  - supabase/functions/reorder-check/index.ts — grep 'tenant_id' também não retorna nada; upsert em reorder_suggestions (linha 58-61) também sem tenant_id explícito.

### F082. F082 — Reconhecer alerta gera duplicata na rodada seguinte (sem anti-flapping)

- **Fonte:** `docs/qa/03-ACHADOS.md:854` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Incluir 'reconhecido' no filtro de duplicata de stock-alert/index.ts:44-45
  - Adicionar cooldown por (produto_id,tipo) nas últimas N horas
- **Evidência no HEAD:**
  - supabase/functions/stock-alert/index.ts:41-51 — mapa de duplicatas (lastOpen) continua filtrando só .eq("status","ativo") (linha 45), 'reconhecido' fica de fora
  - supabase/functions/stock-alert/index.ts:54 — toInsert filtra apenas por lastOpen.get(...) == null, sem janela de tempo/cooldown por produto+tipo
  - src/pages/AlertasInteligentes.tsx:112-115 — handleReconhecer só muda status para 'reconhecido', sem relação com a dedup da function

### F083. F083 — Ruptura total (estoque zero) nunca gera alerta

- **Fonte:** `docs/qa/03-ACHADOS.md:863` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma regra em montarAlertas (_shared/alertas.ts) para estoque_atual<=0 independente de estoque_minimo
  - outOfStock (stock-alert/index.ts:38) continua fora de toInsert
- **Evidência no HEAD:**
  - supabase/functions/stock-alert/index.ts:38 — outOfStock é calculado só para contagem, usado apenas em out_of_stock no JSON de resposta (linha 66)
  - supabase/functions/_shared/alertas.ts:58-127 (montarAlertas) — as 3 únicas regras geradas são estoque_minimo (exige minimo>0), ponto_pedido (exige minimo>0 e ponto>0) e estoque_maximo; não há nenhum branch para estoque_atual === 0/estoque_minimo nulo
  - Simulação da lógica: produto com estoque_atual=0 e estoque_minimo=0/null não entra em nenhum if de montarAlertas (todos exigem minimo>0 ou maximo>0) → nenhum alerta inserido

### F085. F085 — reorder-check sugere compra para produto não configurado (0 <= 0)

- **Fonte:** `docs/qa/03-ACHADOS.md:881` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta exigir reorder_point>0 no filtro de reorder-check/index.ts:32-33, como check-reorder/index.ts:18 já faz
  - Divergência de fonte única (produtos/ponto_pedido vs products/reorder_point) continua sem decisão
- **Evidência no HEAD:**
  - supabase/functions/reorder-check/index.ts:32-34 — belowReorder continua filtrando (p.current_stock ?? 0) <= (p.reorder_point ?? 0), sem exigir reorder_point > 0
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:8-9 — current_stock e reorder_point continuam NOT NULL DEFAULT 0 na tabela products (estoque em inglês), condição que satisfaz 0<=0 por construção
  - reorder-check/index.ts:28-30 ainda consulta .from("products") (tabela stub em inglês) enquanto o resto do domínio usa 'produtos' (pt) — divergência de fonte de verdade mantida

### F086. F086 — Reconhecer/resolver alerta não verifica linha afetada nem grava autoria

- **Fonte:** `docs/qa/03-ACHADOS.md:890` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Usar .select("id") + exigirLinhaAfetada com toast de erro em handleReconhecer/handleResolver
  - Gravar reconhecido_por/data_reconhecimento e resolvido_por/data_resolucao, replicando useNotificacoes.ts:161-176
- **Evidência no HEAD:**
  - src/pages/AlertasInteligentes.tsx:112-120 — handleReconhecer/handleResolver continuam `await supabase.from("alertas_historico").update({status}).eq("id", id)` sem ler error, sem .select(), sem toast, sem reconhecido_por/data_reconhecimento ou resolvido_por/data_resolucao
  - src/lib/exigirLinhaAfetada.ts existe (helper já usado em outras telas) mas não é importado em AlertasInteligentes.tsx
  - src/hooks/useNotificacoes.ts:161-196 (marcarComoLida) já grava status+data_reconhecimento+reconhecido_por via supabase.auth user.id — padrão existente não replicado na página de alertas

### F087. F087 — Sem precondição de status: segunda aba/usuário ressuscita alerta resolvido

- **Fonte:** `docs/qa/03-ACHADOS.md:899` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Validar com canTransition (src/lib/state-machines.ts) ou .in("status",[origens válidas]) antes do update
  - Assinar postgres_changes em alertas_historico na própria página de Alertas
- **Evidência no HEAD:**
  - src/pages/AlertasInteligentes.tsx:112-120 — update filtra só .eq("id", id), sem .in("status", [...]) e sem chamar canTransition/alertaTransitions
  - src/lib/state-machines.ts — alertaTransitions/canTransition existem no repo mas grep não encontra chamada a canTransition para 'alerta' em src/pages/AlertasInteligentes.tsx
  - AlertasInteligentesPage não assina postgres_changes em alertas_historico (só useKPIAlerts para KPIs); useNotificacoes.ts:146-151 é quem assina esse canal, em hook separado não usado nesta página

### F088. F088 — Status 'ignorado' derruba a tabela de alertas

- **Fonte:** `docs/qa/03-ACHADOS.md:908` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Completar statusConfig com 'ignorado' e severidadeConfig com 'urgente' em AlertasHistoricoTable.tsx:26-36
  - Usar fallback statusConfig[status] ?? default para não quebrar a renderização da tabela
- **Evidência no HEAD:**
  - src/components/alertas/AlertasHistoricoTable.tsx:32-36 — statusConfig continua só com ativo/reconhecido/resolvido, sem 'ignorado'
  - src/components/alertas/AlertasHistoricoTable.tsx:133-135 — statusConfig[alerta.status].variant sem fallback (?? default)
  - src/integrations/supabase/types.ts:5662 — enum status_alerta inclui 'ignorado' (["ativo","reconhecido","resolvido","ignorado"]), valor real possível no banco

### F090. F090 — Cron fire-and-forget: function fora do ar não gera sinal

- **Fonte:** `docs/qa/03-ACHADOS.md:926` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Sem verificação do resultado real do net.http_post (status HTTP, timeout, 500) via net._http_response
  - Sem alerta automático por atraso de execução — depende de acesso manual à tela /admin/automacoes
- **Evidência no HEAD:**
  - supabase/migrations/20261121110000_EST01_reorder-check-cron.sql:13-16 e 20261121120000_EST01_stock-alert-cron.sql:13-16 — cron.schedule continua chamando net.http_post(...) e descartando o retorno (request_id); nenhuma leitura de net._http_response nessas migrations
  - supabase/migrations/20261126220000_AUT_saude_crons.sql:10-66 — nova function get_automacoes_saude() agora expõe cron.job_run_details (ultima_execucao, ultimo_status, falhas_48h) por job, consumida por src/pages/admin/AutomacoesPage.tsx:169-177,329-421 (tela 'Saúde da sincronização' com ErrorState/EmptyState)
  - cron.job_run_details.status reflete o sucesso da instrução SQL (o select net.http_post sempre retorna um request_id de forma síncrona), não a resposta HTTP real da edge function — get_automacoes_saude() não consulta net._http_response nem o corpo/status code do POST assíncrono

### F091. F091 — Deduplicação sem unicidade no banco (alertas duplicados em rodadas concorrentes)

- **Fonte:** `docs/qa/03-ACHADOS.md:935` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - falta índice único parcial (produto_id, tipo) WHERE status IN ('ativo','reconhecido') em alertas_historico
  - insert ainda não é upsert com onConflict; duas chamadas concorrentes podem inserir duplicado
- **Evidência no HEAD:**
  - supabase/functions/_shared/auth.ts:77-80 — exigirSessaoOuCron agora exige sessão/cron/service_role; o vetor 'endpoint público' citado no achado foi fechado
  - supabase/functions/stock-alert/index.ts:11-12 — chamada a exigirSessaoOuCron antes de processar
  - supabase/functions/stock-alert/index.ts:40-58 — ainda lê alertas pendentes e depois insere ('Não duplicar: último alerta ativo...'), isto é, continua read-then-write sem transação nem UNIQUE

### F092. F092 — alertas_config decorativa (limiares/notificações sem efeito)

- **Fonte:** `docs/qa/03-ACHADOS.md:944` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - threshold_valor/threshold_dias continuam sem efeito sobre quando o alerta é gerado (alertas.ts usa apenas estoque_minimo/ponto_pedido/estoque_maximo do produto)
  - notificar_email/notificar_push sem disparo real de e-mail/push
  - regras_ponto_pedido continua tabela morta (só em types.ts)
- **Evidência no HEAD:**
  - src/components/alertas/AlertasConfigTable.tsx:55-62 — tabela agora recebe podeEditar/onSalvar e grava, não é mais somente leitura
  - src/pages/AlertasInteligentes.tsx:93-107,214-217 — grava em alertas_config e passa podeEditar={hasRole('admin')}
  - supabase/functions/stock-alert/index.ts:33-37 — agora lê alertas_config e passa para montarAlertas

### F263. F263 — Severidade colapsada: avisosCount hardcoded e 'urgente' exibido como Info

- **Fonte:** `docs/qa/03-ACHADOS.md:2738` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - UI ainda não trata 'urgente' como categoria própria (cai em Info)
  - Card de avisos continua sempre 0
  - Contadores de críticos/avisos não vêm da mesma consulta da tabela de histórico
- **Evidência no HEAD:**
  - supabase/functions/_shared/alertas.ts:30-35 — agora existe SEVERIDADE_PADRAO diferenciada por tipo (estoque_minimo: critico, ponto_pedido: aviso, estoque_maximo: aviso) e tabela alertas_config pode sobrescrever por tipo; o bug original ('estoque_atual < (ponto_pedido \|\| estoque_minimo)' tornando tudo crítico) não existe mais nesse formato em stock-alert/index.ts (79 linhas, reescrito para usar m
  - src/pages/AlertasInteligentes.tsx:73-83 — mapeamento de severidade na query ainda só trata 'critico'->critical e 'aviso'->warning, qualquer outro valor (inclusive 'urgente') cai em 'info'
  - src/pages/AlertasInteligentes.tsx:164 — 'avisosCount={0}' continua hardcoded

### F264. F264 — Limite exato não alerta; exclusão de produto trava no banco

- **Fonte:** `docs/qa/03-ACHADOS.md:2747` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Comparação '<' no limite mínimo continua inconsistente com o '>=' do ponto de pedido
  - Exclusão de produto foi removida da UI/serviço em vez de corrigida — caso de negócio (descontinuar produto) continua sem solução
- **Evidência no HEAD:**
  - supabase/functions/_shared/alertas.ts:72 — 'if (minimo > 0 && atual < minimo ...)' ainda usa '<' estrito: produto com estoque_atual exatamente igual a estoque_minimo não dispara o alerta 'estoque_minimo'
  - src/services/productService.ts (124 linhas) — não existe mais nenhum método delete/remove; grep por 'delete'/'remove'/'ativo' no arquivo não retorna nada
  - src/pages/Produtos.tsx — grep por 'Trash\|delete\|Delete\|excluir\|Excluir' não retorna nada: não há botão/fluxo de exclusão de produto na UI

### F265. F265 — Varredura sem paginação e soma de estoque sem olhar status da posição

- **Fonte:** `docs/qa/03-ACHADOS.md:2756` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma paginação em lotes introduzida nas duas functions
  - Soma de estoque disponível ignora status bloqueado/reservado de posicoes_estoque
  - reorder-check também consulta tabelas de nome inexistente (suppliers/products), piorando o caso
- **Evidência no HEAD:**
  - supabase/functions/stock-alert/index.ts:20-22 — select em 'produtos' com join 'estoque:estoque_posicao(quantidade)' sem .limit()/.range()
  - supabase/functions/reorder-check/index.ts:28-30 — select em 'products' sem .limit()/.range()
  - grep por '.limit(' e '.range(' nos dois arquivos não retorna nenhuma ocorrência

### F266. F266 — cleanup-old-data apaga alertas por data sem filtrar status

- **Fonte:** `docs/qa/03-ACHADOS.md:2765` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Delete continua sem restringir a status IN ('resolvido','ignorado'); alerta ativo/reconhecido antigo é apagável pela rotina de limpeza
- **Evidência no HEAD:**
  - supabase/functions/cleanup-old-data/index.ts:29-33 — '.from("alertas_historico").delete().lt("created_at", cutoffDate...)' continua sem nenhum '.eq("status", ...)' ou filtro equivalente

### F267. F267 — Operador lê alertas mas não consegue tratá-los, com falha silenciosa

- **Fonte:** `docs/qa/03-ACHADOS.md:2774` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - UI não esconde/desabilita a ação de reconhecer/resolver para quem não tem permissão
  - Falha de update continua sem mensagem visível ao usuário fora de DEV
- **Evidência no HEAD:**
  - supabase/migrations/20260531125120_59015d9b-23c6-463b-a314-f807c5b7602c.sql:5-11 — policy 'Admins and supervisors can manage alerts' (FOR ALL) em alertas_historico continua restrita a has_role admin/supervisor
  - src/routes/analyticsRoutes.tsx:54-64 — rota 'alertas' continua com 'ProtectedRoute allowedRoles={["admin","supervisor"]}', excluindo operador
  - src/hooks/useNotificacoes.ts:192 (dentro do catch de marcarComoLida) — 'if (import.meta.env.DEV) console.error(...)' seguido de 'return false', sem toast ou feedback ao usuário em produção

### F268. F268 — reorder-check sobrescreve sugestão anterior; unicidade ainda global

- **Fonte:** `docs/qa/03-ACHADOS.md:2783` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sugestão tratada continua sendo sobrescrita/perdida na próxima execução
  - Constraint única continua por product_id apenas, não (product_id, tenant_id)
- **Evidência no HEAD:**
  - supabase/functions/reorder-check/index.ts:52-57 — upsert com onConflict:'product_id' continua reescrevendo 'status:"pending"' e 'created_at' a cada rodada
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:42 — 'CONSTRAINT uq_reorder_product UNIQUE (product_id)' sem tenant_id
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54 — lista de tabelas inclui 'reorder_suggestions' e adiciona coluna tenant_id genérica, mas não há nenhuma migration posterior que recrie a constraint única incluindo tenant_id (grep 'uq_reorder_product' só aparece na migration original)

### F269. F269 — Functions de alerta sem Zod/withLogging; CORS agora cobre domínio de produção

- **Fonte:** `docs/qa/03-ACHADOS.md:2792` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhuma validação Zod de entrada nas duas functions; withLogging() continua ausente
  - CORS ainda não inclui localhost:8080
- **Evidência no HEAD:**
  - grep 'withLogging\|zod\|Zod\|z.object' em supabase/functions/stock-alert/index.ts e reorder-check/index.ts não retorna nenhuma ocorrência — nenhuma das duas usa withLogging()
  - supabase/functions/_shared/cors.ts:9-17 — ORIGENS_CONHECIDAS agora inclui 'https://estoki.app', 'https://estoki-v2.vercel.app' e 'https://estoki-main.vercel.app' (antes só havia domínios lovable.app), além de suportar override via env APP_ORIGINS
  - supabase/functions/_shared/cors.ts:16 — lista ainda só tem 'http://localhost:5173' e 'http://localhost:3000', não 'http://localhost:8080' (porta real do dev server, vite.config.ts:40)
