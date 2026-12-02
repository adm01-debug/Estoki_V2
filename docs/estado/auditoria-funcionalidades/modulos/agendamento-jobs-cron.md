# Agendamento e jobs

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 5             | 14       | 1                 | 2                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Job de purga após retenção

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:63,108` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma função, RPC ou edge trata deleted_at para purga pós-retenção
  - cleanup-old-data continua sem chamador e sem agendamento
- **Evidência no HEAD:**
  - grep -liE 'purge\|retention\|retencao' em supabase/migrations/ e supabase/functions/*/index.ts: 0 resultados
  - supabase/functions/cleanup-old-data/index.ts:30 .from("alertas_historico"); :37 .from("notificacoes") — continua só apagando por idade (parâmetro days), nada trata deleted_at
  - Nenhum cron.schedule chama cleanup-old-data (grep vazio)

### M2. Agendamento externo de db-alert-monitor a cada 5 min

- **Fonte:** `docs/OBSERVABILIDADE.md:175-182` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem cron.schedule em migration ou workflow com schedule chamando db-alert-monitor
  - Continua sem chamador em src/, .github/, scripts/ ou outras edge functions
- **Evidência no HEAD:**
  - supabase/functions/db-alert-monitor/ ainda existe (ls confirma)
  - base_fatos_head.md:164 lista db-alert-monitor entre os 206 'sem chamador' no HEAD atual
  - grep -rln 'db-alert-monitor' supabase/migrations .github scripts: 0 resultados — nenhuma migration com cron.schedule nem workflow com schedule chama a função

### M3. Edge Function batch-process (Processamento em Lote)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:885` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nome do doc (batch-process) não existe
  - batch-processor segue stub sem lógica de lote e sem chamador/agendamento
  - Foi removida de produção (decisao-edges.json), mas o fonte continua em supabase/functions/batch-processor/ como código morto que pode ser republicado
- **Evidência no HEAD:**
  - supabase/functions/batch-process/ não existe no HEAD (teste -f falhou); o equivalente segue sendo supabase/functions/batch-processor/index.ts (11 linhas)
  - supabase/functions/batch-processor/index.ts:4-10 continua stub: createBulkHandler(BatchProcessorSchema, body => ({success:true, function:'batch-processor', timestamp, ...body})), só ecoa o payload
  - grep por 'batch-processor' em src/, supabase/, .github/, scripts/ só acha scripts/edge-functions/decisao-edges.json (nenhum chamador nem cron.schedule)

### M4. Edge Function cleanup-old-data (Limpeza Automática)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:883` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Limpeza nunca roda sozinha: sem cron.schedule nem workflow
  - Sem withLogging; importação morta de handleCors (index.ts:3)
  - Destrutiva com service_role e sem guarda de sessão/cron; fonte permanece no repo e pode ser republicada
  - Em produção foi removida (decisao-edges.json) — não há limpeza automática nenhuma hoje
- **Evidência no HEAD:**
  - supabase/functions/cleanup-old-data/index.ts:3 importa handleCors e não usa; :13-14 usa SUPABASE_SERVICE_ROLE_KEY; :17 valida com CleanupOldDataSchema (400 em :18-23); :29-41 DELETE em alertas_historico e notificacoes; :53-57 catch 500
  - grep -c withLogging em cleanup-old-data/index.ts = 0; nenhuma leitura de Authorization nem exigirSessao no arquivo
  - git log do diretório: último commit 52b02f6 (anterior à auditoria) — fonte não mudou

### M5. Edge Function daily-jobs (Jobs Diários)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:880` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - cron-daily segue sem chamador e grava em tabelas inexistentes (sessions, cron_logs)
  - scheduler-daily-tasks é stub idêntico a scheduler-reports exceto o nome da função
  - Limpeza de sessões e processamento de fila (queue-process) não têm agendamento real via pg_cron, só o cron-daily quebrado
  - Aplicação das migrations de cron em produção não verificada neste checkout (sem ledger)
- **Evidência no HEAD:**
  - supabase/functions/daily-jobs/ não existe; supabase/functions/cron-daily/index.ts segue igual: :16 delete em 'sessions', :24/:32/:40 invocam stock-alert, expiration-check, queue-process, :47 insert em 'cron_logs'
  - grep -E 'create table ... (sessions\|cron_logs)' em supabase/migrations: nenhum resultado — tabelas inexistentes; erros do client não lançam, então :16-17 marca 'completed' mesmo falhando
  - cron-daily sem chamador (grep 'cron-daily' em src/, supabase/, .github/, scripts/ vazio), sem Zod e sem withLogging (contagem 0)

### M6. Edge Function queue-processor (Processador de Fila)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:884` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Fila nunca é processada automaticamente (sem cron para queue-process)
  - process-queue segue stub duplicando o nome
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/queue-processor/ não existe
  - supabase/functions/process-queue/index.ts difere de scheduler-reports/index.ts só na linha 20 (stub que ecoa payload)
  - supabase/functions/queue-process/index.ts:24-32 lê job_queue (status pending, scheduled_at) — processador real; tabela criada em supabase/migrations/20260713104838_09833c38-e0d9-4435-8687-7df227b97c37.sql:3

### M7. Edge Function scheduled-reports (Relatórios Agendados)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:881` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma rotina lê relatorios_agendados e gera/envia o relatório: o agendamento cadastrado na tela /relatorios-agendados nunca dispara
  - scheduler-reports segue stub, sem chamador, sem cron, sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/scheduled-reports/ não existe
  - supabase/functions/scheduler-reports/index.ts:13-16 cria client que não usa; :17-25 só devolve {success, function:'scheduler-reports', ...v.data}; :27 catch 400
  - grep 'relatorios_agendados' em supabase/functions: nenhum resultado — só src/pages/RelatoriosAgendados.tsx, types.ts e migrations (20260317214736, 20260317222315, 20261122134000)

### M8. Edge Function scheduled-sync (Sync Agendado)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:882` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - scheduler-sync continua stub sem chamador
  - produtos-sync/index.ts:237 lê o corpo via cast de tipo, sem validação Zod (só clamp manual de 'limite' nas linhas seguintes)
  - Aplicação do cron de produtos-sync-catalogo em produção não verificada neste checkout
- **Evidência no HEAD:**
  - supabase/functions/scheduled-sync/ não existe; supabase/functions/scheduler-sync/index.ts difere de scheduler-reports/index.ts só na linha 20 (stub)
  - grep 'scheduler-sync' em src/, supabase/, .github/: sem chamador
  - Sync agendado real por outro caminho: supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:28-35 'produtos-sync-catalogo' '*/30 * * * *' chama /functions/v1/produtos-sync; supabase/functions/produtos-sync/index.ts:230-231 exigirSessaoOuCron e :244-247 lê produtos_sync_estado

### M9. Edge Function task-scheduler (Scheduler de Tarefas)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:879` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - schedule-task não agenda nada nem grava em job_queue
  - Sem chamador e sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/task-scheduler/ não existe
  - supabase/functions/schedule-task/index.ts difere de scheduler-reports/index.ts só na linha 20 (stub; nenhum .from()/.rpc())
  - job_queue existe em supabase/migrations/20260713104838_09833c38-e0d9-4435-8687-7df227b97c37.sql:3, mas schedule-task não grava nela

### M10. Fila de jobs sem dados: job_queue

- **Fonte:** `docs/estado/EVIDENCIAS.md:38-46` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ninguém enfileira jobs em job_queue
  - queue-process nunca roda de fato, pois seu único chamador (cron-daily) não está agendado
  - Volume em produção não verificável estaticamente
- **Evidência no HEAD:**
  - supabase/functions/queue-process/index.ts e queue-retry/index.ts continuam só lendo/atualizando job_queue; grep em src/ e supabase/functions/ por insert em job_queue: só ocorrência é tipagem gerada (src/integrations/supabase/types.ts), nenhum enfileirador real
  - cron-daily/index.ts:40 ainda é o único chamador de queue-process, e cron-daily continua sem cron.schedule (ver idx 442)
  - Tabela job_queue continua intacta com GRANT+RLS em supabase/migrations/20260713104838_...sql (sem mudança)

### M11. Funções cron, scheduler, checagem e limpeza sem agendamento

- **Fonte:** `docs/estado/EVIDENCIAS.md:227-234` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 11 das 13 funções originais continuam sem agendamento real
- **Evidência no HEAD:**
  - supabase/migrations/20261121110000_EST01_reorder-check-cron.sql:13-15 e reafirmado em 20261126090000_SEC_edges-cron-com-credencial.sql:31-39 e 20261126120000_SEC_cron-header-x-cron-secret.sql:29-39 — reorder-check agora TEM cron.schedule real ('reorder-check-daily')
  - check-expiration foi removida do repo: git log mostra commit 1637f78 'chore: remove check-expiration, fonte morta que consultava lots (#362)'; a pasta supabase/functions/check-expiration/ não existe mais
  - As outras 11 (cron-daily, cron-weekly, scheduler-daily-tasks, scheduler-reports, scheduler-sync, scheduler-cleanup, check-reorder, cleanup-old-data, cleanup-sessions, expiration-check, inventory-snapshot) continuam sem nenhuma referência em .github, scripts, supabase/migrations ou config.toml (grep de cada nome vazio, exceto check-reorder que só aparece em src/pages/admin/SimulationPage.tsx:44 e s

### M12. Timer e hooks locais de automação sem push automático

- **Fonte:** `README.md:121 \| README_PT.md:121` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - repo-maintenance.service e a cadeia repo-automation-nightly/central.mjs continuam não versionados no repo
  - Instalação efetiva dos hooks e do timer continua não verificável estaticamente
- **Evidência no HEAD:**
  - scripts/automation.mjs continua com 35707 bytes e trata install-hooks (linha 147) e a mensagem 'hooks não instalados; use install-hooks' (linha 585), igual à auditoria antiga
  - package.json:60-68 ainda define automation:doctor/test/check/heal/nightly/install-hooks/uninstall-hooks
  - .github/workflows/automation-local.yml continua existindo e rodando em pull_request/push

### M13. cleanup-sessions usa cache_entries, cron_logs, temp_files, temp_tokens, user_sessions inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:146` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - As 5 tabelas continuam inexistentes em qualquer migration
  - Falha silenciosa continua (error das queries não é tratado, só count)
  - Continua sem chamador e sem agendamento
- **Evidência no HEAD:**
  - supabase/functions/cleanup-sessions/index.ts (lido agora, 1-96): linhas 30-35 .from("user_sessions"), 48-51 temp_tokens, 57-60 temp_files, 66-69 cache_entries, 75-79 cron_logs — idêntico ao comportamento antigo
  - grep -rn 'user_sessions\|temp_tokens\|temp_files\|cache_entries\|cron_logs' supabase/migrations/*.sql: 0 resultados — nenhuma das 5 tabelas é criada em migration
  - catch genérico (index.ts: final) ainda devolve apenas error.message com status 400, e o fluxo de sucesso ainda monta success:true com total_cleaned mesmo que as tabelas não existam (erro de cada .from() é ignorado, só count é lido)

### M14. cron-daily usa cron_logs, sessions inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:150` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabelas sessions e cron_logs continuam sem migration
  - try/catch em index.ts:15-20 ainda engole erro do delete em sessions e marca cleanup_sessions como completed mesmo falhando
  - Sem cron.schedule e sem outro chamador — stock-alert/expiration-check/queue-process que ela orquestra (linhas 24,32,40) continuam sem disparo periódico por essa via
- **Evidência no HEAD:**
  - supabase/functions/cron-daily/index.ts:16 .from("sessions").delete() — tabela sessions ainda inexistente
  - supabase/functions/cron-daily/index.ts:47 .from("cron_logs").insert — tabela cron_logs ainda inexistente
  - grep 'CREATE TABLE.*sessions\b\|CREATE TABLE.*cron_logs\b' em supabase/migrations/: 0 resultados

### M15. cron-weekly usa activity_logs e cron_logs inexistentes, e a RPC recalculate_weekly_stats

- **Fonte:** `docs/estado/EVIDENCIAS.md:151 \| docs/estado/EVIDENCIAS.md:206` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - activity_logs, cron_logs e a RPC recalculate_weekly_stats continuam sem migration
  - supabase.raw ainda quebraria em runtime (NÃO VERIFICADO em execução)
  - Sem agendamento e sem chamador
- **Evidência no HEAD:**
  - supabase/functions/cron-weekly/index.ts:24 supabase.raw('min_stock') — API inexistente no supabase-js@2, continua idêntica
  - supabase/functions/cron-weekly/index.ts:32 .from("activity_logs"); :39 supabase.rpc("recalculate_weekly_stats"); :51 .from("cron_logs").insert — mesmas linhas de antes
  - grep 'recalculate_weekly_stats\|CREATE TABLE.*activity_logs\b' em supabase/migrations/: 0 resultados

### M16. Timer noturno local 04:30

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:29,31` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - repo-maintenance.service, repo-automation-nightly e central.mjs continuam fora do repo
  - Estado ativo do timer só verificável na máquina local (systemctl --user), fora do alcance desta auditoria estática
- **Evidência no HEAD:**
  - docs/AUTOMACAO_LOCAL.md:29 continua com a mesma frase: 'Configuração do timer fica fora do repositório... presença dos arquivos versionados não comprova serviço/timer ativo'
  - scripts/automation.config.json ainda existe com a config de nightly; scripts/automation.mjs ainda trata a ação nightly (grep 'nightly' presente)

### M17. pg_cron/pg_net e o job update-profile-nome-daily-v3

- **Fonte:** `docs/agentes/edge-functions.md:110-113 \| docs/estado/EVIDENCIAS.md:32 \| docs/OBSERVABILIDADE.md:181` · **Declarado:** dado como parcial · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - O job específico update-profile-nome-daily-v3 continua fora de qualquer migration (drift de schema não resolvido)
  - Documentação (edge-functions.md, OBSERVABILIDADE.md, ESTADO_ATUAL.md) continua contraditória e não foi reconciliada nesta janela de commits
  - Confirmar o estado real de cron.job e pg_extension depende de consulta a produção, que não fiz (fora do escopo desta tarefa)
- **Evidência no HEAD:**
  - docs/agentes/edge-functions.md:110-113 (lido agora) ainda cita, sem alteração, a mesma contradição: OBSERVABILIDADE.md:181-183 diz pg_cron/pg_net não habilitados, enquanto ESTADO_ATUAL.md mediu job update-profile-nome-daily-v3 — texto idêntico ao da auditoria antiga
  - grep -rn 'update-profile-nome\|update_profile_nome' supabase/ scripts/ .github/ src/: 0 resultados — o job continua não versionado em nenhuma migration (drift persiste)
  - ESTADO_ATUAL.md:25 agora fala de outros 2 jobs em produção (db-health-check jobid 4, reorder-check-daily jobid 7) e :134 ainda cita o antigo update-profile-nome-daily-v3 — nova inconsistência interna no próprio ESTADO_ATUAL.md, não reconciliada
