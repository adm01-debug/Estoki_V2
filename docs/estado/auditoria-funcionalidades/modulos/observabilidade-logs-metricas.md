# Observabilidade, logs e métricas

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 23            | 56       | 7                 | 7                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Dashboard Grafana com painéis mínimos

- **Fonte:** `docs/OBSERVABILIDADE.md:127-130` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum dashboard Grafana versionado (JSON/provisioning) com os painéis descritos
  - Nenhuma configuração de scrape Prometheus/Grafana Agent apontando para /functions/v1/metrics
- **Evidência no HEAD:**
  - find . -iname '*.json' -path '_dashboard_' (fora node_modules): nada
  - grep -rli grafana (fora node_modules/.git): só supabase/functions/metrics/index.ts (comentário), .lovable/analysis_report.md e docs/OBSERVABILIDADE.md — nenhum arquivo de dashboard real

### M2. Edge Function data-migration (Migração de Dados)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:926` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Continua stub: não executa nenhuma migração de fato, só ecoa o payload
- **Evidência no HEAD:**
  - supabase/functions/data-migration/index.ts:13-25 continua criando o client service_role (que nunca é usado) e apenas ecoando o payload validado com success:true
  - grep -rln 'data-migration' src/ .github/workflows/ supabase/migrations/ vazio: continua sem qualquer chamador

### M3. Métrica estoki_db_cache_hit_ratio

- **Fonte:** `docs/OBSERVABILIDADE.md:77` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Guarda has_role(auth.uid(),'admin') ainda quebra a chamada via service_role; mapeamento de chave (raiz vs aninhado) e escala (0-100 vs 0-1) ainda errados
- **Evidência no HEAD:**
  - supabase/migrations/20260713122433_ebc44c79-e831-405f-a2c8-5f309e379057.sql:23-25 guarda 'IF NOT public.has_role(auth.uid(), admin) THEN RAISE EXCEPTION' continua idêntica — nenhuma migration posterior redefiniu get_backend_health (grep 'CREATE OR REPLACE FUNCTION public.get_backend_health' só acha esse arquivo de 2026-07-13)
  - Chamada via cliente service_role (metrics/index.ts:126 admin.rpc('get_backend_health')) tem auth.uid() NULL, então has_role(NULL,'admin') é falso e a RPC continua levantando exceção; metrics/index.ts:127-128 só registra log.warn e nenhuma métrica estoki_db_* é emitida
  - Mesmo corrigido o auth, a chave lida ainda seria errada: metrics/index.ts:135 lê h.cache_hit_ratio na raiz, mas a migration :82-85 devolve database.cache_hit_ratio_pct (aninhado, em %, escala 0-100), então :141 ('if value undefined/null continue') pula a métrica — dois defeitos empilhados, nenhum corrigido

### M4. Métricas estoki_db_* (connections_active/_total, locks_waiting, size_bytes, slow_queries)

- **Fonte:** `docs/OBSERVABILIDADE.md:76-80` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - RPC continua falhando para o chamador service_role; mapeamento de chaves (raiz vs aninhado), unidade (MB vs bytes) e tipo (array vs numeric) continuam incompatíveis com o que metrics/index.ts lê
- **Evidência no HEAD:**
  - Mesma causa raiz do idx 739: supabase/migrations/20260713122433...sql:23-25 guarda has_role(auth.uid(),'admin') inalterada; chamada por service_role (metrics/index.ts:126) falha e só gera log.warn (:127-128), sem emitir nenhuma métrica estoki_db_*
  - metrics/index.ts:133-138 continua mapeando chaves de nível raiz (h.active_connections, h.waiting_locks, h.slow_queries_count, h.database_size_bytes) que não existem no retorno aninhado da RPC (connections.active/total, database.size_mb — migration :90-99)
  - estoki_db_locks_waiting: a função SQL (20260713122433...sql:1-101) não consulta pg_locks em nenhum ponto — confirmado reabrindo o arquivo completo, sem fonte do dado

### M5. Página de status pública /status

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:29,150` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem rota, página, entrada de menu ou fonte de dados para status público — nada mudou
- **Evidência no HEAD:**
  - grep por 'path="status"', '/status', 'StatusPage', 'PublicStatus' em src/**/*.ts(x): nenhum resultado
  - supabase/functions/health-check existe mas só é chamado por src/pages/admin/SimulationPage.tsx:40 (smoke test interno, não página pública)
  - public/.well-known/security.txt agora existe (item vizinho citado na mesma fonte), mas isso não cobre a página de status em si

### M6. Regras de alerta Prometheus EstokiMetricsDown/ErrorRateAlta/LatenciaP95Alta/CacheHitBaixo/LocksEmEspera

- **Fonte:** `docs/OBSERVABILIDADE.md:110-124` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum arquivo de regra Prometheus/Grafana versionado nem aplicado, os nomes seguem só no doc
  - Configuração em Prometheus externo, se existir, continua não verificável estaticamente
- **Evidência no HEAD:**
  - docs/OBSERVABILIDADE.md:110-124 — os 5 nomes de alerta continuam só sob o título 'Regras de alerta sugeridas'
  - grep -n 'EstokiMetricsDown\|EstokiErrorRateAlta\|EstokiLatenciaP95Alta\|EstokiCacheHitBaixo\|EstokiLocksEmEspera' em docs/OBSERVABILIDADE.md supabase/functions/_shared/prometheus.ts supabase/functions/_shared/prometheus_test.ts: só bate no .md, nenhum nos dois arquivos de código
  - find . -iname '_prometheus_' -o -iname '_grafana_' -o -iname '_alert_.y*ml' (fora .github/): nada versionado

### M7. Teste withAnalytics.test.tsx

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:55` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo de teste withAnalytics.test.tsx não existe
  - HOC só é re-exportado; nenhuma tela o aplica
- **Evidência no HEAD:**
  - find . -iname 'withAnalytics*test*' (fora node_modules) não retorna nenhum arquivo
  - find . -iname 'withAnalytics*' só acha src/hoc/withAnalytics.tsx
  - grep -rn withAnalytics em src (fora de **tests**) só acha a própria definição (src/hoc/withAnalytics.tsx:11,52,57) e o reexport em src/hoc/index.ts:4 — nenhuma tela aplica o HOC

### M8. Alertas de banco wal_size >500MB, rollback_ratio >5% piso 100, deadlocks

- **Fonte:** `docs/agentes/regras-dominio.md:54-55` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Execução real do job em produção é NÃO VERIFICÁVEL ESTATICAMENTE (depende de pg_cron ativo e migration aplicada).
  - Resíduo FUNCTION_PLACEHOLDER não removido.
  - docs/OBSERVABILIDADE.md:181 desatualizado em relação ao agendamento via pg_cron que já existe.
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:13-16 — cron.schedule('db-health-check','@hourly', ... select public.check_db_alert_thresholds(500,0.05)) — agendamento agora existe no repo, resolvendo a lacuna 'sem cron.schedule nem workflow'
  - supabase/migrations/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql:22-25,77-121 — função e thresholds inalterados (wal>500MB, rollback_ratio>5%, deadlocks)
  - docs/OBSERVABILIDADE.md:181 — ainda afirma 'pg_cron/pg_net não estão habilitados neste projeto', mas há 9 migrations com cron.schedule no repo (ex.: 20261121110000_EST01_reorder-check-cron.sql, 20261126194000_OBS_refresh_mv_dashboard_cron.sql) — doc desatualizado/contraditório

### M9. Alertas de banco.json e LIMIARES (inventário)

- **Fonte:** `inventario/estado/README.md:16-20` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - README.md:16-20 não documenta todos os tipos de alerta que o script de fato emite.
  - Limiar de cron_parado continua sem constante nomeada em LIMIARES.
  - Se o secret do workflow está configurado no GitHub e roda semanalmente de fato é NÃO VERIFICADO (config de secret não é visível no repo).
- **Evidência no HEAD:**
  - inventario/estado/banco.json agora existe no HEAD, com 'medido_em': '2026-11-26T19:47:14Z' e 'alertas' populado (ex.: cron_sem_execucao, objeto_citado_sem_banco, edge_sem_deploy) — resolve a lacuna principal ('banco.json NÃO existe')
  - inventario/estado/README.md:16-20 — lista tabela_sem_rls, cron_falhando, cron_parado, cron_sem_execucao, historico_cron_sem_limpeza, edge_sem_deploy, edge_publicada_sem_codigo; ainda SEM mencionar 'rls_sem_policy' (existe no código: scripts/inventario/gerar-banco.mjs:230-231) nem 'policy_anon_permissiva'/'funcao_definer_sem_guarda'/'objeto_citado_sem_banco' (que aparecem de fato no banco.json gera
  - scripts/inventario/gerar-banco.mjs:40-42 LIMIARES={taxaFalhaCronPct, historicoCronMaisDe7Dias}; linha 284 (cron_parado, 'metade das execuções falhando') continua sem usar uma constante nomeada em LIMIARES, embora README:20 diga 'Limiares em LIMIARES'

### M10. Alertas de banco: anti-flapping 6 h por codigo e cálculo por delta entre snapshots

- **Fonte:** `docs/agentes/regras-dominio.md:55-57` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Execução real em produção não verificável estaticamente.
  - Resíduo FUNCTION_PLACEHOLDER continua no código (mesmo resíduo do idx 716).
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:9-16 — cron.schedule 'db-health-check' @hourly chamando check_db_alert_thresholds, resolvendo a lacuna 'nenhum agendamento' (antes só havia referência em README/docs/contract_test.ts)
  - supabase/migrations/20260726161300_...sql:80-81,96-97,113-114 — anti-flapping de 6h por código permanece intacto (dados_contexto->>'codigo' + interval '6 hours')
  - supabase/migrations/20260726161300_...sql:45 — FUNCTION_PLACEHOLDER ainda presente, não removido

### M11. Audit log 100% coberto: tabela audit_log

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Cobertura de trigger continua em só 3 tabelas, não '100%'
  - Tabela duplicada audit_logs não foi removida/consolidada
  - Política escrita sobre retenção/uso do audit log continua ausente
  - Sem GRANT explícito documentado
- **Evidência no HEAD:**
  - supabase/migrations/20260715174907_1610e522-0ec7-43d5-93ed-38c625a19cb0.sql:67-79 — trigger audit_sensitive_row_change continua ligado só a 3 tabelas: ajustes_estoque, orders, gamificacao_transacoes
  - supabase/migrations/20240115000002_audit_logs.sql ainda existe (tabela duplicada audit_logs convivendo com audit_log)
  - docs/SOC2_GAP_ANALYSIS.md:21 — CC1.5 continua 🟡 ('Audit log 100% coberto ... falta política escrita')

### M12. Ações emit_telemetry / query_telemetry / cleanup_telemetry (external-db-bridge)

- **Fonte:** `docs/ARCHITECTURE.md:208` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador no front para a edge function (AdminTelemetriaPage bypassa, lendo a tabela direto)
  - Não usa withLogging()
  - Sem checagem de Authorization/papel além do service_role embutido na função — risco de segurança inalterado
- **Evidência no HEAD:**
  - git diff 1412962 HEAD -- supabase/functions/external-db-bridge/index.ts: vazio (arquivo inalterado)
  - supabase/functions/external-db-bridge/index.ts:131 Deno.serve(async (req) => ...) sem withLogging; grep 'withLogging' no arquivo: zero
  - grep -rln 'external-db-bridge' src/: zero chamadores

### M13. Cardinalidade capada em 20 séries na função metrics

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:40` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Função metrics ainda sem chamador no repo: grep por scrape config/invoke em src, .github e migrations não achou nada
- **Evidência no HEAD:**
  - supabase/functions/metrics/index.ts:111 topOps = [...perOp.entries()].sort(...).slice(0, 20)

### M14. Checklist: logs não expõem dados sensíveis

- **Fonte:** `docs/SECURITY.md:61` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Redação de edge ainda só cobre as 2 funções com withLogging, regex ainda sem email
  - Logger do front ainda sem redação de PII
  - Checklist segue desmarcado
- **Evidência no HEAD:**
  - supabase/functions/_shared/logger.ts:11 — SENSITIVE_KEY continua sem 'email' (pass(word)?\|token\|secret\|apikey\|api_key\|authorization\|cookie\|cpf\|cnpj)
  - docs/SECURITY.md:61 — item '- [ ] Logs não expõem dados sensíveis' continua desmarcado
  - src/utils/logger.ts:42-56 — error() ainda manda metadata/stack para console sem redação

### M15. Classificação severity normal/slow/very_slow/error

- **Fonte:** `docs/ARCHITECTURE.md:218` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - external-db-bridge continua sem qualquer chamador identificável no repo
  - query_telemetry continua sem alimentação ativa comprovada
  - Edge continua sem withLogging
- **Evidência no HEAD:**
  - grep 'external-db-bridge' fora de supabase/functions/external-db-bridge/: vazio — continua sem chamador em src, outras edges, migrations ou testes
  - grep 'query_telemetry' em supabase/migrations/*.sql: só as mesmas 4 migrations antigas (20260323120938, 20260404154739, 20260404160244, 20261122134000) — nenhuma nova migration alimentando a tabela via caminho ativo
  - supabase/functions/external-db-bridge/index.ts — grep 'withLogging': vazio, ainda sem logging estruturado

### M16. Dashboard /admin/auditoria-critica

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:27` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Aba de XP (3ª aba) ainda sem estado de erro visível.
  - Página continua sem entrada no menu administrativo.
- **Evidência no HEAD:**
  - src/pages/admin/AuditoriaCriticaPage.tsx:161-168 — aba 'ações críticas' agora renderiza query.isError com <ErrorState onRetry=.../> (antes só havia throw na queryFn e nenhum isError tratado na UI)
  - src/pages/admin/AuditoriaCriticaPage.tsx:278-285 — aba 'movimentações de estoque' também ganhou o mesmo tratamento de isError/ErrorState
  - src/pages/admin/AuditoriaCriticaPage.tsx:~420-434 — aba de XP (terceira aba) continua só com isLoading/vazio, sem isError/ErrorState: falha de rede/RLS nessa aba ainda cai silenciosamente em 'Nenhum evento de XP registrado.'

### M17. Dashboard /admin/saude-backend

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:27 \| docs/SOC2_GAP_ANALYSIS.md:100` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem entrada de menu
  - Página continua muito acima do limite de linhas por componente
  - Edge que alimenta a página continua sem withLogging/Zod
  - Deploy em produção continua não verificável estaticamente
- **Evidência no HEAD:**
  - src/routes/adminRoutes.tsx:24-29 — rota continua carregando BackendHealthPage com ProtectedRoute allowedRoles admin
  - src/pages/admin/BackendHealthPage.tsx tem 446 linhas (convenção ≤150 segue violada, praticamente igual às 447 anteriores)
  - grep 'saude-backend' em sidebarNavData.ts/menu.ts: vazio — continua sem link de menu

### M18. Edge Function audit-log (Audit Log)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:924` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - action=log continua falhando por inserir coluna inexistente ('changes')
  - action=query continua com embed sem FK (profiles)
  - Continua sem guarda de autorização e sem chamador
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/audit-log/index.ts:38-48 continua inserindo a coluna 'changes' em audit_log
  - supabase/migrations/20251230000001_create_audit_log_table.sql e migrations subsequentes de audit_log continuam só com old_values/new_values; src/integrations/supabase/types.ts:591-609 confirma colunas atuais (new_values/old_values), sem 'changes'
  - supabase/functions/audit-log/index.ts:72 ainda embute 'user:profiles(full_name, email)' sem FK entre audit_log e profiles

### M19. Edge Function backup-data (Backup de Dados)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:925` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem bucket 'backups' criado em migration/config
  - Erros de select/upload continuam ignorados (success:true mesmo sem gravar)
  - Continua sem chamador, sem cron, sem Zod/withLogging/guarda de autorização
- **Evidência no HEAD:**
  - supabase/functions/backup-data continua inexistente; equivalente é supabase/functions/backup-database/index.ts (arquivo idêntico ao da auditoria antiga)
  - supabase/functions/backup-database/index.ts:15-21 continua com as mesmas 5 tabelas fixas e select('*') sem paginação
  - supabase/functions/backup-database/index.ts:24-27 continua sem checar erro do select; :38-43 continua sem checar erro do upload

### M20. Edge Function db-alert-monitor

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:41` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - A edge function db-alert-monitor continua sem chamador: o novo cron invoca a RPC via SQL direto, pulando a function
  - contract_test.ts da function continua fora do runner do CI
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:13-16 cria job pg_cron 'db-health-check' (@hourly) que chama diretamente a RPC public.check_db_alert_thresholds(500,0.05) — automação nova, mas via SQL direto, não via esta edge function
  - supabase/functions/db-alert-monitor/index.ts ainda não tem nenhum chamador em src/, outra edge ou cron.schedule que invoque a própria function (grep -rln 'db-alert-monitor' src/ vazio; grep em supabase/migrations por cron.schedule+db-alert-monitor vazio)
  - supabase/functions/db-alert-monitor/index.ts:72-79 trata erro do RPC com headers CORS (não depende só do catch do withLogging) — mas este arquivo não mudou desde antes do commit 1412962 (git log -1 -- index.ts = 52b02f6, de 12/11, anterior ao audit)

### M21. Edge Function external-db-bridge invocada por hook

- **Fonte:** `docs/ARCHITECTURE.md:127-141` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum chamador real no app; sem autorização; sem withLogging — nenhuma lacuna antiga foi resolvida
- **Evidência no HEAD:**
  - grep 'external-db-bridge' em src/scripts/.github/supabase/migrations: só scripts/edge-functions/decisao-edges.json:614 (inventário interno, não é chamador de runtime)
  - src/pages/admin/AdminTelemetriaPage.tsx:115,137 lê .from('query_telemetry' as any) diretamente, não via invoke('external-db-bridge') — confirma que a função continua sem chamador real
  - supabase/functions/external-db-bridge/index.ts:131 Deno.serve(async...) sem withLogging; :136-139 createClient com SUPABASE_SERVICE_ROLE_KEY sem ler Authorization nem checar papel

### M22. Edge Function health (Health Status)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:923` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Resposta ainda fixa, não verifica dependências reais
  - API_ENDPOINTS continua sem nenhum consumidor em src/
- **Evidência no HEAD:**
  - supabase/functions/health/index.ts:13-18 retorna status "healthy" e version "1.0.0" fixos, sem checar banco/storage/auth
  - supabase/functions/health/index.ts:11 só ganhou 405 (metodoNaoPermitido) no commit 602f804 (#366), nada de checagem real
  - src/constants/api.ts:1,8 API_ENDPOINTS.HEALTH declarado; grep -rn "API_ENDPOINTS" src/ só retorna a própria declaração — constante morta, sem chamador

### M23. Edge Function health-check (Health Check)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:922` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - system.memory/system.load continuam hardcoded em 0
  - Checagem de cache continua fixa (status pass, latency 0), sem verificação real
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/health-check/index.ts:44-95 checa database (profiles), storage (listBuckets) e auth (getSession) com latência e try/catch
  - supabase/functions/health-check/index.ts:113-115 system.memory e system.load ainda fixos em 0
  - supabase/functions/health-check/index.ts:36-37 ganhou exigirSessao no commit 8874e2a (#296), não é a lacuna original mas confirma só mudança de auth, não de métricas

### M24. Edge Function metrics servindo 14 famílias

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:40` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - As 6 famílias de saúde do Postgres continuam nunca saindo (get_backend_health ainda lança excecão para o client service_role)
  - Continuam saindo 9 famílias, não 14
  - up=1 continua mascarando a falha do RPC de banco
  - Sem scraper configurado, sem teste
- **Evidência no HEAD:**
  - git log -1 -- supabase/functions/metrics/index.ts = 52b02f6 (12/11/2026), anterior ao audit de 1412962 (19/11) — arquivo não mudou desde então
  - supabase/functions/metrics/index.ts:124-141 ainda tenta ler chaves planas (h.active_connections, h.cache_hit_ratio etc.) com fallback '??' para nomes alternativos, mas dbErr (linha 125) ainda intercepta tudo antes de chegar lá
  - supabase/migrations/20260713122433_ebc44c79-e831-405f-a2c8-5f309e379057.sql:20-21 get_backend_health ainda faz RAISE EXCEPTION se NOT has_role(auth.uid(),'admin'); não foi redefinida para aceitar o client service_role (migrations recentes 2026112x só tocam GRANT/REVOKE, não o corpo da função)

### M25. Edge function backend-health

- **Fonte:** `README.md:81 \| README_PT.md:81` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem withLogging, sem Zod, CORS fixo com '*', requireAdmin fora do try/catch — todas as lacunas antigas persistem
- **Evidência no HEAD:**
  - supabase/functions/backend-health/index.ts:1-192 sem alteração relevante: :51 Deno.serve direto (sem withLogging); nenhum 'z.' no arquivo (sem Zod); :54 requireAdmin fica fora do try/catch (:62-191); :3-7 corsHeaders fixo com '*' em vez de getCorsHeaders
  - Chamador confirmado: src/pages/admin/BackendHealthPage.tsx:127 supabase.functions.invoke<HealthReport>('backend-health', ...)
  - supabase/functions/backend-health/index.ts:66 admin.rpc('get_backend_health'); :71 .from('query_telemetry') — tabela e RPC existem em migrations

### M26. Edge function create-sales-order usa withLogging

- **Fonte:** `docs/OBSERVABILIDADE.md:16-20` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela sales_orders inexistente, sem chamador, sem withLogging — todas as lacunas antigas persistem sem mudança
- **Evidência no HEAD:**
  - supabase/functions/create-sales-order/index.ts:1,5 ainda usa serve() do std@0.168.0, não withLogging; nenhum 'pedido.criado' no arquivo
  - grep 'sales_orders' em supabase/migrations/ = 0 ocorrências — tabela não criada em migration (insert em :24-33 falharia)
  - grep 'create-sales-order' em src/scripts/.github = 0 ocorrências — sem chamador, código morto

### M27. Edge function db-alert-monitor (WAL, rollback ratio, deadlocks) com withLogging e db_alert.checked

- **Fonte:** `README.md:83-84 \| README_PT.md:83-84 \| docs/SECURITY.md:90 \| docs/OBSERVABILIDADE.md:168-173` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - contract_test.ts da própria função continua fora do runner Deno do CI (qa.yml:112 só varre supabase/functions/_shared/)
  - Deploy da função e do cron job em produção: NÃO VERIFICADO (análise estática)
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:1-17 cria job pg_cron 'db-health-check' @hourly chamando public.check_db_alert_thresholds(500, 0.05) — a lacuna 'sem agendamento/chamador' foi resolvida
  - supabase/functions/db-alert-monitor/index.ts:94 ainda Deno.serve(withLogging('db-alert-monitor', handler)); :72 admin.rpc('check_db_alert_thresholds'); :84 log['warn'\|'info']('db_alert.checked', ...)
  - supabase/functions/db-alert-monitor/contract_test.ts existe (3 testes) mas .github/workflows/qa.yml:111 só roda 'deno test ... supabase/functions/_shared/' — contract_test.ts fica fora do CI

### M28. Endpoint Prometheus GET /functions/v1/metrics

- **Fonte:** `README.md:84-85 \| README_PT.md:84 \| docs/OBSERVABILIDADE.md:52-54` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem scraper/consumidor no repo; deploy e secret não verificáveis estaticamente
- **Evidência no HEAD:**
  - grep 'functions/v1/metrics' em src/scripts/.github = 0 ocorrências — sem scraper/consumidor versionado
  - supabase/functions/metrics/index.ts:9 PROM_CONTENT_TYPE/PrometheusRegistry; :22,40 METRICS_TOKEN com safeEqual; :209 Deno.serve(withLogging('metrics', handler)) — endpoint em si inalterado e funcional no código
  - Deploy da função e secret METRICS_TOKEN em produção continuam NÃO VERIFICADOS (estático)

### M29. Error Boundary com react-error-boundary ^4.0.0

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:916` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - react-error-boundary continua dependência morta
  - Versão declarada ainda não bate com a documentada
- **Evidência no HEAD:**
  - package.json:155 react-error-boundary "^6.1.6" (ainda diverge de ^4.0.0 e segue sem import em src/: grep -rn "react-error-boundary" src/ vazio)
  - src/components/common/ErrorBoundary.tsx:1-49 implementação própria (class Component) com componentDidCatch -> captureException (Sentry)
  - src/App.tsx:7,31-35 usa RouteErrorBoundary; alterações do commit 16c31ba foram só migração Tailwind (classes), não lógica

### M30. Eventos request.start / request.end / request.failed

- **Fonte:** `docs/OBSERVABILIDADE.md:29` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Adoção ainda 2/249 funções; demais ~247 não emitem esses eventos
- **Evidência no HEAD:**
  - grep 'withLogging(' em supabase/functions/*/index.ts = exatamente 2 arquivos (db-alert-monitor/index.ts, metrics/index.ts) de 249 diretórios de função — mesma proporção do achado antigo
  - supabase/functions/_shared/logger.ts:79,83,89 request.start/request.end/request.failed inalterados
  - request.failed continua raramente emitido: os handlers capturam o erro e devolvem 500/200 (db-alert-monitor/index.ts:77-80, metrics/index.ts:200-206), saindo como request.end

### M31. Evidência SOC 2: circuit breaker

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:29` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - circuits (bitrix24/correios/lalamove/sefaz) continuam sem execução real no front/edges
  - Integrações externas ainda não passam por circuit breaker
- **Evidência no HEAD:**
  - src/lib/circuit-breaker.ts:165-171 instâncias circuits (bitrix24, correios, lalamove, sefaz, ai) continuam só declaradas; grep -rn "circuits\." src/ fora do próprio arquivo não retorna nada
  - grep -rn "aiBreaker" src/ sem resultado nesta sessão de verificação direta mas presente no painel CircuitBreakersPage.tsx:1-40 que lista Object.entries(circuits)
  - nenhuma edge function em supabase/functions/ importa circuit-breaker (grep -rln vazio)

### M32. Função redact() de mascaramento de segredos/PII

- **Fonte:** `docs/OBSERVABILIDADE.md:35-36` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Redação rasa; adoção restrita a 2 funções; sem teste — tudo igual ao achado antigo
- **Evidência no HEAD:**
  - supabase/functions/_shared/logger.ts:11 SENSITIVE_KEY regex inalterada; :14-20 redact() continua shallow (só nível raiz do objeto)
  - Só se aplica a funções com withLogging (2/249: db-alert-monitor, metrics) — demais continuam com console.* sem redação (ex.: external-db-bridge/index.ts:76-101)
  - find supabase/functions -iname '_logger_' -o -iname '_redact_' só retorna o próprio _shared/logger.ts — nenhum teste de redact()

### M33. Header x-request-id sempre na resposta

- **Fonte:** `docs/OBSERVABILIDADE.md:36-37` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Exceção não tratada ainda sai sem x-request-id; adoção ainda restrita a 2 funções
- **Evidência no HEAD:**
  - supabase/functions/_shared/logger.ts:84-86 headers.set('x-request-id', requestId) só no caminho de sucesso; :87-93 exceção não tratada é relançada (throw err) sem o header — inalterado
  - Só 2/249 funções instrumentadas (withLogging) continuam emitindo x-request-id
  - grep no front por 'x-request-id' não foi re-executado nesta rodada, mas nenhuma mudança em logger.ts ou nas páginas admin sugere leitura do header

### M34. Insert fire-and-forget em query_telemetry (slow/error)

- **Fonte:** `docs/ARCHITECTURE.md:148` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Insert ainda fire-and-forget sem waitUntil; função ainda sem chamador real
- **Evidência no HEAD:**
  - supabase/functions/external-db-bridge/index.ts:103-106 severidade 'normal' não persiste (inalterado)
  - index.ts:109-126 supabase.from('query_telemetry').insert(...) continua sem await, só .then para log de falha — sem EdgeRuntime.waitUntil
  - index.ts:157-160 'persisted:true' é devolvido sem confirmação do insert (resultado síncrono antes do insert terminar)

### M35. Log estruturado das edges: ts, level, fn, requestId (x-request-id/x-correlation-id), duration_ms, status

- **Fonte:** `docs/OBSERVABILIDADE.md:27-33` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 246/248 edge functions ainda não usam withLogging/createLogger
  - request.failed continua sem campo status
  - Testes continuam cobrindo só redact, sem teste de withLogging/requestIdFrom (não reverificado nesta passada, mas nenhum arquivo novo de teste apareceu)
- **Evidência no HEAD:**
  - grep -rl withLogging supabase/functions/*/index.ts: só supabase/functions/db-alert-monitor/index.ts e supabase/functions/metrics/index.ts — ainda 2 de 248 funções (246 continuam fora)
  - supabase/functions/_shared/logger.ts:83 'request.end' inclui status; linha 89-92 'request.failed' (catch) continua sem o campo status — mesma lacuna de antes

### M36. Logger estruturado JSON (_shared/logger.ts) com withLogging, redact e x-request-id

- **Fonte:** `docs/agentes/edge-functions.md:92-94 \| docs/OBSERVABILIDADE.md:3-10 \| README.md:84 \| README_PT.md:84` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - AGENTS.md exige withLogging em toda função — ainda não cumprido (2/249); sem teste do logger
- **Evidência no HEAD:**
  - supabase/functions/_shared/logger.ts:36-42 JSON.stringify({ts, level, msg, ...redact(ctx), ...redact(fields)}) inalterado; :71-96 withLogging inalterado
  - grep 'withLogging(' em supabase/functions/*/index.ts: continua só db-alert-monitor e metrics — adoção 2/249 (era 2/248; função cresceu em ~1 mas proporção igual)
  - Nenhum arquivo de teste do logger encontrado (find por '_logger_'/'_redact_' só acha o próprio arquivo fonte)

### M37. Logger estruturado _shared/logger.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:40` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Adoção ainda mínima (2 de ~247 funções), apesar de AGENTS.md exigir em todas
  - Ainda não existe logger_test.ts em supabase/functions/_shared/
- **Evidência no HEAD:**
  - supabase/functions/_shared/logger.ts: redact(), request.end/request.failed com duration_ms
  - grep -rl withLogging supabase/functions --include=index.ts: ainda só 2 arquivos (metrics, db-alert-monitor)

### M38. Monitoramento Prometheus/Grafana ou logs estruturados com alertas em tempo real

- **Fonte:** `.lovable/analysis_report.md:46` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum Prometheus/Grafana, dashboard ou regra de alerta versionado no repo
  - Sem scraper/chamador da edge metrics
  - Alertas em tempo real a partir dessas métricas: nada encontrado
- **Evidência no HEAD:**
  - find por grafana/prometheus.yml fora de node_modules: nenhum resultado
  - supabase/functions/metrics/index.ts (idêntico ao baseline) continua expondo só o endpoint exporter Prometheus (:9, :209 withLogging)
  - get_backend_health continua lançando 'Acesso restrito a administradores' sob chamada com service_role (ver evidência do idx 742)

### M39. Métricas de telemetria: estoki_queries_total, estoki_query_errors_total, estoki_query_duration_ms (quantis), estoki_operation_requests/errors_total (top 20)

- **Fonte:** `docs/OBSERVABILIDADE.md:71-75` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador/scraper da edge 'metrics' em todo o repo (confirmado de novo)
  - external-db-bridge continua descartando telemetria normal, distorcendo quantis e contadores
  - Sem teste para supabase/functions/metrics; deploy e secret METRICS_TOKEN em produção continuam NÃO VERIFICADO
- **Evidência no HEAD:**
  - git diff 1412962..HEAD -- supabase/functions/metrics/index.ts = 0 linhas (arquivo idêntico ao da auditoria antiga)
  - supabase/functions/metrics/index.ts:73-77 lê query_telemetry (24h, .limit(5000)); :86,:90 estoki_queries_total/estoki_query_errors_total; :94-100 estoki_query_duration_ms por quantil; :102-123 top 20 por operation/rpc_name/table_name
  - supabase/functions/external-db-bridge/index.ts:103-106 ainda descarta severity 'normal' antes de persistir em query_telemetry — só slow/very_slow/error chegam à tabela

### M40. Métricas estoki_metrics_scrape_duration_ms e estoki_metrics_up

- **Fonte:** `docs/OBSERVABILIDADE.md:83-84` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - estoki_metrics_up continua =1 mesmo quando get_backend_health falha
  - Sem scraper/chamador configurado no repo
  - Deploy e secret METRICS_TOKEN em produção: NÃO VERIFICADO
- **Evidência no HEAD:**
  - git diff 1412962..HEAD -- supabase/functions/metrics/index.ts = 0 linhas
  - supabase/functions/metrics/index.ts:175 estoki_metrics_scrape_duration_ms; :179 reg.add('estoki_metrics_up', 1, ...) incondicional após o bloco de get_backend_health
  - supabase/functions/metrics/index.ts:126-128: erro de get_backend_health só é logado (log.warn), não afeta estoki_metrics_up

### M41. Painel /admin/saude-backend (latência, cache hit, conexões, queries lentas)

- **Fonte:** `README.md:81-83 \| README_PT.md:81-82` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Caminho de dados ainda deve falhar sempre (RPC exige admin via auth.uid(), chamada feita com service_role sem contexto de usuário)
  - Sem entrada em src/config/menu.ts — acesso só por URL direta
  - backend-health/index.ts sem withLogging e sem Zod; CORS hardcoded local
  - Texto da UI continua hardcoded em PT fora de t()
- **Evidência no HEAD:**
  - git diff 1412962..HEAD -- supabase/functions/backend-health/index.ts = 0 linhas; src/pages/admin/BackendHealthPage.tsx teve só refactor cosmético (troca de <Card> inline por <ErrorState>, reordenação de classes Tailwind) — sem relação com as lacunas
  - src/routes/adminRoutes.tsx:27 rota 'admin/saude-backend' carrega src/pages/admin/BackendHealthPage.tsx (lazy import linha 17), montada em src/App.tsx
  - supabase/functions/backend-health/index.ts:66-67 'const { data: dbHealth, error: dbErr } = await admin.rpc("get_backend_health"); if (dbErr) throw dbErr;' — admin é client com service_role (sem JWT de usuário), então auth.uid() é nulo e a RPC sempre lança 'Acesso restrito a administradores' (ver migration 20260713122433:23-24); painel cai no estado de erro

### M42. Payload { operation, duration_ms }

- **Fonte:** `docs/ARCHITECTURE.md:209` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum chamador real em src, supabase/migrations, tests ou .github
  - Sem withLogging; 'as any' na linha 144
  - Persiste só severidade != 'normal', contrariando a ideia de telemetria completa
- **Evidência no HEAD:**
  - git diff 1412962..HEAD -- supabase/functions/external-db-bridge/index.ts = 0 linhas
  - supabase/functions/external-db-bridge/index.ts:9-20 tipo TelemetryPayload com operation/duration_ms; :40-46 valida esses campos
  - grep -rln 'external-db-bridge' em src, supabase, tests, .github, scripts: só aparece em scripts/edge-functions/decisao-edges.json (metadado de inventário, não chamador real)

### M43. Propagação de x-request-id para correlação

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:40` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Cobertura ainda restrita a 2 funções
  - Sem exposição CORS do header para o browser
  - Sem correlação ponta a ponta no front
- **Evidência no HEAD:**
  - supabase/functions/_shared/logger.ts:55-60 requestIdFrom e :84-86 withLogging anexando x-request-id continuam intactos
  - grep -rl "withLogging" supabase/functions/*/index.ts retorna só db-alert-monitor e metrics (2 de ~247)
  - grep -rn "Expose-Headers" supabase/functions/ vazio — sem Access-Control-Expose-Headers

### M44. Query p95 de latência por função (Logs Explorer)

- **Fonte:** `docs/OBSERVABILIDADE.md:39-48` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Comentário 'últimas 6h' sem filtro de timestamp real no SQL
  - Só documentação: nenhum script ou painel do repo roda essa query; só verificável no Logs Explorer de produção
- **Evidência no HEAD:**
  - git diff 1412962..HEAD -- docs/OBSERVABILIDADE.md = 0 linhas
  - docs/OBSERVABILIDADE.md:42-47 query com approx_quantiles sobre function_edge_logs, sem filtro de timestamp apesar do comentário 'últimas 6h' (linha 42)
  - supabase/functions/_shared/logger.ts:83 log.info('request.end', { status, duration_ms }) — campos que a query extrai (fn, duration_ms) existem no logger

### M45. RPC check_db_alert_thresholds existe (db-alert-monitor)

- **Fonte:** `docs/estado/EVIDENCIAS.md:199` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - db-alert-monitor continua sem chamador nem cron no repo — a RPC nunca é disparada automaticamente
  - Handler ainda sem try/catch próprio: um erro fora do rpc (ex.: createClient, insert) cai no catch de withLogging, que relança e gera 500 sem CORS
  - Existência em produção continua NÃO VERIFICADA (sem ledger de migrations)
  - FUNCTION_PLACEHOLDER boolean ainda declarada sem uso (linha 45)
- **Evidência no HEAD:**
  - git diff 1412962..HEAD -- supabase/migrations/20260726161300_32dcb402-...sql e -- supabase/functions/db-alert-monitor/index.ts = 0 linhas em ambos
  - supabase/migrations/20260726161300_32dcb402-...sql:45 'FUNCTION_PLACEHOLDER boolean;' continua declarada e sem uso no corpo da função
  - supabase/functions/db-alert-monitor/index.ts:53-92 handler sem try/catch próprio ao redor de admin.rpc/admin.from; _shared/logger.ts:84-93 mostra que withLogging relança a exceção (throw err) em vez de responder com CORS

### M46. RPC get_backend_health() existe e alimenta backend-health / painel de saúde

- **Fonte:** `docs/estado/EVIDENCIAS.md:200 \| README.md:81 \| README_PT.md:81` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum item de menu leva a /admin/saude-backend
  - backend-health/index.ts continua sem Zod e sem withLogging
  - RPC/função publicadas em produção: NÃO VERIFICADO (só análise estática)
- **Evidência no HEAD:**
  - supabase/functions/backend-health/index.ts:66 admin.rpc("get_backend_health") continua chamado; grep por withLogging\|zod\|catch no arquivo só acha 'catch' na linha 186 — sem Zod e sem withLogging
  - src/routes/adminRoutes.tsx:27 path="admin/saude-backend" carrega src/pages/admin/BackendHealthPage.tsx:123 (confirmado), mas grep 'saude-backend\|telemetria' em src/config/menu.ts não tem nenhum resultado — sem item de menu
  - supabase/migrations/20260713122433_ebc44c79-...sql ainda tem a função get_backend_health() SECURITY DEFINER (sem mudança desde o baseline)

### M47. Recomendação: monitorar WAL 112MB

- **Fonte:** `.qa-report/execucao-final.md:35 (+v2:42,49; v3:48; v4:44)` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - db-alert-monitor continua sem chamador nem agendamento (nem cron.schedule, nem workflow, nem invoke) em todo o repo
  - pg_ls_waldir() falhando continua zerando o WAL em silêncio, sem disparar alerta
  - Nenhum ajuste de checkpoint do Postgres em migration (os 8 arquivos com 'checkpoint' são sobre checkpoints_zona/setores_checkpoint, módulo de picking, não tuning de WAL)
- **Evidência no HEAD:**
  - git diff 1412962..HEAD -- supabase/functions/db-alert-monitor/index.ts e -- supabase/migrations/20260726161300_32dcb402-...sql = 0 linhas em ambos
  - grep -rln 'db-alert-monitor' em supabase/migrations e .github/workflows: nenhum resultado; grep de cron.schedule em todas as migrations do repo não cita db-alert-monitor nem check_db_alert_thresholds
  - supabase/migrations/20260726161300_32dcb402-...sql:51-55 'BEGIN SELECT ... FROM pg_ls_waldir(); EXCEPTION WHEN OTHERS THEN v_wal_bytes := 0; END;' — falha de permissão ainda zera o WAL em silêncio

### M48. Recomendação: monitorar pg_stat_statements 24h para impacto dos índices

- **Fonte:** `.qa-report/execucao-final.md:34 (+v2:47, v3:47, v4:46)` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem histórico de 24h nem comparação antes/depois dos índices: get_backend_health devolve só uma foto do momento
  - Monitorar continua sendo ação manual, não verificável no código
- **Evidência no HEAD:**
  - git diff 1412962..HEAD -- supabase/migrations/20260713122433_ebc44c79-...sql = 0 linhas
  - get_backend_health continua lendo top 5 slow queries de extensions.pg_stat_statements (migration, linhas 48-60, sem filtro de janela 24h) e exibindo em src/pages/admin/BackendHealthPage.tsx:298-301 (ScrollArea de slow_queries)

### M49. Scrape config Prometheus job estoki-backend

- **Fonte:** `docs/OBSERVABILIDADE.md:89-102` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Não há prometheus.yml nem scrape config versionado — só o exemplo em docs/
  - Scraper em produção e secret METRICS_TOKEN: NÃO VERIFICADO (sem acesso a produção)
- **Evidência no HEAD:**
  - docs/OBSERVABILIDADE.md:91-102 — mesmo YAML de exemplo (job_name estoki-backend, 60s, /functions/v1/metrics, credentials_file .../estoki_metrics_token)
  - find . -iname 'prometheus.yml' (fora node_modules) não retorna nenhum arquivo no repo
  - supabase/functions/metrics/index.ts continua existindo e aceitando Bearer METRICS_TOKEN/JWT admin

### M50. Stack de observabilidade pronta para produção

- **Fonte:** `README.md:11-12 \| README_PT.md:11-12` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - /admin/saude-backend e /admin/telemetria continuam sem entrada em src/config/menu.ts
  - backend-health continua sem withLogging/Zod
  - query_telemetry sem gravador ativo (external-db-bridge sem chamador)
  - DSN do Sentry e METRICS_TOKEN em produção: NÃO VERIFICADO
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:106-112 — novo step 'Testes das Edge Functions (deno)' roda `deno test --allow-all --node-modules-dir=none supabase/functions/_shared/`, cobrindo prometheus_test.ts; qa.yml:201 `[ "${{ steps.deno.outcome }}" = "success" ] \|\| fail "deno test (edge functions)"` — agora barra o merge. Commit ad723f5 (PR #333, 26/11/2026) 'ci: roda os 49 testes Deno das edge functions no Qua
  - src/config/menu.ts ainda sem 'saude-backend'/'telemetria' (grep sem match)
  - supabase/functions/backend-health/index.ts ainda sem Zod/withLogging (ver idx 754)

### M51. Tabela query_telemetry recebe telemetria slow/error

- **Fonte:** `docs/ARCHITECTURE.md:36,138,148,238` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum GRANT explícito para query_telemetry nas migrations
  - Único escritor (external-db-bridge) sem chamador — telemetria não é gravada por caminho ativo
  - AdminTelemetriaPage ainda usa 'as any', violando a regra sem any
- **Evidência no HEAD:**
  - grep -i grant em supabase/migrations/*.sql para 'query_telemetry' não retorna nenhuma linha — continua sem GRANT explícito
  - src/pages/admin/AdminTelemetriaPage.tsx:115 e :137 ainda usam .from("query_telemetry" as any)
  - supabase/functions/external-db-bridge/index.ts (único escritor, persiste em query_telemetry) sem chamador: grep 'external-db-bridge' em src/tests/.github/workflows/scripts só acha scripts/edge-functions/decisao-edges.json (inventário estático, não uma chamada real)

### M52. Tabela sem consumidor: db_health_snapshots

- **Fonte:** `docs/estado/EVIDENCIAS.md:65` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Citação de rota do item está errada: /dashboard (App.tsx:38-45) carrega src/pages/Dashboard.tsx (via SystemHealthHUD), não o arquivo com SystemHealthMonitor; o consumidor real é a rota índice '/' (App.tsx:27-37) via features/dashboard/pages/DashboardPage.tsx
  - Para role não-admin, RLS devolve lista vazia e o componente exibe 'Operacional' sem distinguir esse caso de dado real — estado 'vazio' não é comunicado ao operador
  - Edge function db-alert-monitor continua sem qualquer chamador no repo
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:13-16 cria cron.schedule('db-health-check','@hourly', ... check_db_alert_thresholds(500,0.05)) — commit 0cf906b (PR #137, 21/11/2026) 'AUTO-01 agenda monitor de saude do banco ... via pg_cron'. Agora há geração automática de snapshots, sem depender da edge db-alert-monitor
  - src/features/dashboard/components/SystemHealthMonitor.tsx:14-21 consulta public.db_health_snapshots (wal_bytes, xact_commit, xact_rollback, deadlocks); é importado e renderizado em src/features/dashboard/pages/DashboardPage.tsx:14,141; a rota 'dashboard' em src/App.tsx:38-45 carrega essa página (menu=True conforme base_fatos_head.md). Primeiro leitor real desde PR #262 (commit 81dfeb7, 'fix: statu
- **Contestação adversarial mudou o status:** A citação central da evidência está errada e muda a conclusão. src/App.tsx:38-45 (`path="dashboard"`) carrega `<Dashboard />` = `src/pages/Dashboard.tsx`, que importa `SystemHealthHUD` (não `SystemHealthMonitor`) e NÃO consulta `db_health_snapshots` (grep confirma zero ocorrências em Dashboard.tsx e em SystemHealthHUD.tsx). Quem de fato consome a tabela é `src/features/dashboard/components/SystemH

### M53. Telemetria sem dados: analytics_events, query_telemetry

- **Fonte:** `docs/estado/EVIDENCIAS.md:36-47` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Colunas usadas por analyticsService.ts não existem na tabela real — falharia mesmo se fosse chamado
  - Nenhum caminho ativo grava em query_telemetry nem em analytics_events
  - Sem GRANT explícito nas migrations das duas tabelas
  - Contagem zero de linhas é dado de produção: NÃO VERIFICADO
- **Evidência no HEAD:**
  - src/services/analyticsService.ts:6-26 ainda grava/lê colunas action/metadata/entity_type/event_name que não existem na tabela — CREATE TABLE em supabase/migrations/20260521103249_ac506458-...sql:16-24 só define event, properties, user_agent, session_id, timestamp; o código usa '.from("analytics_events" as "audit_log")' e '.from("analytics_events" as any)'
  - grep -rln analyticsService src só acha src/services/index.ts (reexport) — nenhuma tela chama trackEvent/getMetrics; serviço é código morto na prática
  - external-db-bridge (único escritor de query_telemetry) continua sem chamador (ver idx 760/763)

### M54. Telemetria slow/error em query_telemetry

- **Fonte:** `docs/ARCHITECTURE.md:238` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Edge continua sem chamador (código morto na prática)
  - Sem withLogging
  - Persistência real e deploy em produção: NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/functions/external-db-bridge/index.ts:131 Deno.serve(async (req) => {...}) — grep withLogging no arquivo não retorna nada: continua sem withLogging
  - grep -rn 'external-db-bridge\|emit_telemetry' em src, tests, .github, supabase(sql) não encontra nenhum chamador real (só aparece em scripts/edge-functions/decisao-edges.json, um inventário)
  - Classificação de severidade (classifySeverity) e persistência fire-and-forget em query_telemetry permanecem no código (index.ts:103-125), mas sem ninguém disparando a action emit_telemetry

### M55. Variáveis de build SENTRY_AUTH_TOKEN / SENTRY_ORG / SENTRY_PROJECT

- **Fonte:** `docs/OBSERVABILITY.md:13-15` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum workflow em .github/ define SENTRY_AUTH_TOKEN/SENTRY_ORG/SENTRY_PROJECT; plugin não roda no CI
  - Se Lovable/Vercel definem essas variáveis no build continua NÃO VERIFICADO (depende de produção)
- **Evidência no HEAD:**
  - vite.config.ts:15-16 só ativa o plugin do Sentry se SENTRY_AUTH_TOKEN, SENTRY_ORG e SENTRY_PROJECT estiverem definidas
  - docs/OBSERVABILITY.md:13-15 continua afirmando as três variáveis como 'CI (build)'
  - grep -rl SENTRY .github/ = 0 ocorrências: nenhum workflow define essas variáveis

### M56. Wrapper withLogging(fnName, handler)

- **Fonte:** `docs/OBSERVABILIDADE.md:12-21` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua só 2/247 funções usando withLogging, contra a regra do AGENTS.md ('Sempre ... withLogging()')
- **Evidência no HEAD:**
  - supabase/functions/_shared/logger.ts:71 export function withLogging(...)
  - grep -l 'withLogging(' supabase/functions/_/index.ts = 2 resultados (db-alert-monitor/index.ts, metrics/index.ts) de 247 funções (ls supabase/functions/_/index.ts \| wc -l = 247)
  - supabase/functions/create-sales-order/index.ts:1,5 ainda usa serve() de std@0.168.0 sem withLogging, confirmando o exemplo falso do doc

### M57. _shared/telemetry.ts trace()

- **Fonte:** `docs/agentes/edge-functions.md:74` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma edge function importa trace() — código morto
  - Sem envio a coletor OTLP, apenas console.info/console.error
- **Evidência no HEAD:**
  - git diff 1412962 HEAD -- supabase/functions/_shared/telemetry.ts: vazio (arquivo inalterado)
  - supabase/functions/_shared/telemetry.ts:5 export const trace = async <T>(name, fn) => ...; :10 comentário 'In a real scenario, we would send this to an OTLP collector'; só faz console.info/console.error
  - grep -rln '_shared/telemetry' supabase/functions/: zero importadores

### M58. `redact()` mascarando campos sensíveis

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:40` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - redact ainda não cobre objeto aninhado (ex.: {user:{cpf}})
  - err.message de erro ainda é logado sem sanitização de conteúdo
  - Adoção ainda é 2/248 funções
- **Evidência no HEAD:**
  - supabase/functions/_shared/logger.ts:14-19 redact() continua shallow: só itera Object.entries(fields) de 1º nível, sem recursão em objeto aninhado
  - supabase/functions/_shared/logger.ts:89-92 withLogging loga error.message cru (err instanceof Error ? err.message : String(err)) sem passar por redact de conteúdo da string
  - grep '_shared/logger' em supabase/functions/*/index.ts: só 2 arquivos (db-alert-monitor, metrics) usam o Logger, de 248 funções

### M59. `withLogging()` instrumentando `request.start\|end\|failed`

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:40` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Adoção continua em 2/248 funções, apesar de AGENTS.md exigir em todas
  - Emissão real nos logs do Supabase em produção continua NÃO VERIFICADO (depende de deploy)
- **Evidência no HEAD:**
  - supabase/functions/_shared/logger.ts:71-96 withLogging continua emitindo request.start/end/failed e setando x-request-id — comportamento idêntico
  - grep -rl 'withLogging(' supabase/functions --include=index.ts: ainda só db-alert-monitor/index.ts e metrics/index.ts (2 de ~248)
  - picking-optimize/index.ts:8 ainda usa serve() direto, sem withLogging

### M60. analytics_events com session_id escopada por user_id via RLS

- **Fonte:** `.qa-report/execucao-final.md:30` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - analyticsService.ts continua com nomes de coluna incompatíveis com a tabela real — código quebrado em runtime.
  - Sem GRANT explícito para analytics_events.
  - Edge analytics ainda sem chamador real no front; exigirSessao não valida identidade do user_id do payload.
- **Evidência no HEAD:**
  - supabase/functions/analytics/index.ts:12-13 — agora chama 'exigirSessao(req)' antes de gravar (antes a edge era puramente service_role sem checar sessão); mas não confere se o user_id do body (:29) é o mesmo da sessão autenticada — supabase/functions/_shared/auth.ts:45-51 só exige ALGUMA sessão válida ou chamada interna, não valida identidade
  - src/services/analyticsService.ts:7-11 — trackEvent ainda insere {action, metadata, entity_type} em 'analytics_events' (cast 'as "audit_log"' + 'as any'); a tabela real tem colunas user_id/session_id/event/properties/user_agent/timestamp (supabase/migrations/20260521103249_ac506458-...sql:15-23) — grava nas colunas erradas, insert deve falhar em runtime
  - src/services/analyticsService.ts:18-24 — getMetrics ainda filtra 'event_name'/'created_at', colunas que não existem na tabela (é 'event'/'timestamp')

### M61. backend-health chamada por BackendHealthPage

- **Fonte:** `docs/estado/EVIDENCIAS.md:103` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Edge ainda sem withLogging e sem validação Zod, CORS hardcoded
  - Página ainda sem entrada no menu administrativo (acesso só por URL direta)
- **Evidência no HEAD:**
  - src/pages/admin/BackendHealthPage.tsx (446 linhas) — ainda chama supabase.functions.invoke('backend-health'); estados erro/loading/vazio continuam presentes
  - supabase/functions/backend-health/index.ts:3-7 — CORS ainda hardcoded ('corsHeaders' próprio) em vez de _shared/cors; grep 'withLogging' e 'z.' nesse arquivo: vazio — ainda sem withLogging e sem Zod
  - grep 'saude-backend' em src/components/layout/sidebar/sidebarNavData.ts e src/config/menu.ts: vazio — continua sem entrada de menu, só a rota em src/routes/adminRoutes.tsx:27

### M62. external-db-bridge: proxy de telemetria com contrato emit/query/cleanup

- **Fonte:** `docs/agentes/edge-functions.md:100-103 \| docs/ARCHITECTURE.md:198-230` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Código morto sem chamador, sem autorização, sem withLogging, sem teste — nenhuma lacuna resolvida
- **Evidência no HEAD:**
  - supabase/functions/external-db-bridge/index.ts:148 'emit_telemetry', :164 'query_telemetry', :188 'cleanup_telemetry' — contrato inalterado
  - Sem chamador real (ver idx 731); sem withLogging (Deno.serve direto em :131); logs em texto livre com emojis :76-101 inalterados
  - Validação ainda manual: validateTelemetryPayload (:29-63) + GenericPayloadSchema genérico (:142); 'as any' em :144

### M63. validateTelemetryPayload() no external-db-bridge

- **Fonte:** `docs/ARCHITECTURE.md:143` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Edge sem chamador (código morto na prática)
  - Sem withLogging
  - Payload de telemetria validado à mão, não com Zod
- **Evidência no HEAD:**
  - supabase/functions/external-db-bridge/index.ts:29 export function validateTelemetryPayload — validação manual (checa operation e duration_ms), não Zod
  - index.ts:142 só valida o envelope genérico com validateInput(GenericPayloadSchema); index.ts:149 chama validateTelemetryPayload especificamente na action emit_telemetry, 400 se inválido
  - index.ts:131 Deno.serve(async (req) => {...}) continua sem withLogging

### M64. Métricas DB v2: Database up, PgBouncer up, 0 restarts, disco 20%

- **Fonte:** `.qa-report/execucao-final-v2.md:39-40` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Continua sem coletor no repo para PgBouncer/restarts/disco
  - Estado de infraestrutura só verificável no painel/API do Supabase em produção (acesso proibido nesta tarefa)
- **Evidência no HEAD:**
  - grep por 'pgbouncer'/'PgBouncer' em supabase/ e src/: nenhum resultado
  - get_backend_health (supabase/migrations/20260713122433_ebc44c79-...sql, sem diff desde 1412962) continua sem coletar PgBouncer, restarts ou uso de disco

### M65. Métricas de performance DB (mean_ms <= 1ms, 17MB, mem 51%/57%, conn 13/60 e 8/60)

- **Fonte:** `.qa-report/execucao-final.md:13; .qa-report/execucao-final-v2.md:13,39-40` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Só verificável consultando produção (proibido nesta tarefa)
  - O caminho de coleta via get_backend_health continua falhando sob service_role
- **Evidência no HEAD:**
  - git diff 1412962..HEAD -- supabase/migrations/20260713122433_ebc44c79-...sql = 0 linhas (get_backend_health inalterada)
  - Mesma falha de autorização sob service_role descrita no idx 746/742 continua presente, então o caminho de coleta no repo ainda não reproduz esses números

### M66. Rollbacks since boot atribuídos a UPSERT ON CONFLICT

- **Fonte:** `.qa-report/execucao-final.md:36 (+v2:41, v3:49, v4:45)` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Nada no repo sustenta a causa ser ON CONFLICT (continua sendo leitura de produção)
  - O monitor de tendência de rollbacks ainda não tem chamador/cron
- **Evidência no HEAD:**
  - git diff 1412962..HEAD nos mesmos arquivos de idx 751 = 0 linhas
  - supabase/migrations/20260726161300_32dcb402-...sql:57-71 calcula delta de xact_rollback/xact_commit e ratio; db-alert-monitor/index.ts:28 rollbackRatio default 0.05 — continuam existindo mas sem agendamento (mesmo gap do idx 751)

### M67. Runtime edge functions: 10/10 endpoints responderam 200

- **Fonte:** `.qa-report/execucao-final.md:14` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Relatório não identifica os 10 endpoints nem traz log reproduzível
  - Nenhum teste no repo reproduz a simulação de 100 chamadas
- **Evidência no HEAD:**
  - .qa-report/execucao-final.md:14 — mesmo texto '✅ 10/10 Runtime edge functions ... erros restantes = rate-limit correto'; arquivo datado 20/11/2026 03:05, ou seja anterior ao próprio commit-base da auditoria (1412962), sem nova rodada desde então
  - Nenhum arquivo de request/resposta bruta ou teste reproduzível apareceu em .qa-report/ (ls mostra só os mesmos markdowns de 20/11 + relatórios de CI mais recentes não relacionados a esse endpoint)

### M68. Top queries p95 <= 16ms (alertas_historico, tarefas, posicoes_estoque)

- **Fonte:** `.qa-report/execucao-final-v2.md:43; .qa-report/execucao-final-v3.md:9; .qa-report/execucao-final-v4.md:9` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - p95 é métrica de produção (pg_stat_statements); sem acesso ao banco = NÃO VERIFICADO
  - Nenhum script ou artefato no repo reproduz a medição
- **Evidência no HEAD:**
  - .qa-report/execucao-final-v2.md:43 mesmo relato 'Top queries: p95 ≤ 16ms...' sem artefato reproduzível, arquivo de 20/11/2026
  - Tabelas confirmadas: migrations de 16/12/2025 ainda criam posicoes_estoque, tarefas e alertas_historico (append-only, sem remoção)

### M69. supabase--db_health v3/v4 (up, memória, disco, conexões)

- **Fonte:** `.qa-report/execucao-final-v3.md:19 \| .qa-report/execucao-final-v4.md:15` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Memória, disco, conexões e restarts só verificáveis consultando a instância de produção (fora do escopo desta tarefa)
- **Evidência no HEAD:**
  - .qa-report/execucao-final-v3.md e -v4.md ainda presentes, mesmos números (mem/disco/conexões vêm de ferramenta MCP externa, não de código do repo); datados 20/11/2026, sem nova rodada no HEAD atual

### M70. supabase--slow_queries: top 0.82ms mean / 15.9ms max (alertas_historico)

- **Fonte:** `.qa-report/execucao-final-v4.md:16` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Latência real só verificável em produção
  - Índices aplicados em produção: NÃO VERIFICADO (sem ledger de migrations neste repo)
- **Evidência no HEAD:**
  - Índices ainda presentes: supabase/migrations/20260712222326_18df344b-...sql:3 idx_alertas_historico_status_created_at; 20260713102242_1ebdfcbc-...sql:2 idx_alertas_ativos; 20260723162825_46412ce8-...sql:13 brin_alertas_historico_created_at (migrations são append-only, nenhuma removeu os índices)
  - Tempos de query continuam vindo de pg_stat_statements de produção via ferramenta MCP, não de artefato no repo
