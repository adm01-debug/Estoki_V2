# Automações sem agendamento ou com cron quebrado

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 17 vieram da varredura de 20/11 e foram reconferidos no HEAD; 4 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 17.

### V1. Eventos de domínio do SDK nunca são disparados

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Nenhum código chama pluginRegistry.dispatch com lote.recebido, picking.confirmado, estoque.ajustado ou xp.ganho. Os handlers 'on' dos plugins nunca executam.
- **O que falta:**
  - Nenhum chamador de pluginRegistry.dispatch(...) em src/ fora de src/plugins
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:15-19 — tipos de evento lote.recebido/picking.confirmado/estoque.ajustado/xp.ganho inalterados
  - grep desses literais fora de src/plugins/ não retorna chamada a pluginRegistry.dispatch

### V2. Página /automacoes mostra workflows 'Ativos' que só existem em useState e nunca rodam sozinhos

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **NÃO IMPLEMENTADO**
- **Problema:** A rota /automacoes (menu, perfis admin e supervisor) lista 4 workflows fixos no código, entre eles 'Auto-Bloqueio de Lotes Vencidos' ('Bloqueia automaticamente') e 'Alerta de Estoque Baixo', ambos com `ativo: true`. Ligar e desligar só altera estado local (useState) e se perde no reload. Nenhum cron bloqueia lote vencido: o alert-expiration só olha lotes com validade de hoje em diante. 'Aprovação de Movimentações' e 'Resumo Diário por Email' caem no default e mostram 'Workflow configurado. Será
- **O que falta:**
  - Não há tabela de configuração de workflows; persistir exige migration (decisão do dono)
- **Evidência no HEAD:**
  - src/pages/Automacoes.tsx:36-73 (defaultWorkflows fixos, com ativo: true nas linhas 42 e 51)
  - src/pages/Automacoes.tsx:77 (useState, sem persistência)
  - src/pages/Automacoes.tsx:80-84 (toggle só local)

### V3. Relatórios agendados nunca são disparados: proximo_envio gravado sem nenhum processador (scheduler-reports é eco, sem cron)

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** A tela cria registros em relatorios_agendados com frequência e proximo_envio, prometendo envio diário/semanal/mensal. Nenhuma edge lê relatorios_agendados (grep em supabase/functions vazio), scheduler-reports só ecoa a entrada e não existe cron.schedule em migrations nem workflow que chame funções.
- **O que falta:**
  - Edge que leia relatorios_agendados com proximo_envio <= now(), gere e envie o relatório e avance proximo_envio
  - cron.schedule em migration (pg_net) chamando essa edge
  - pg_cron ativo em produção NÃO VERIFICADO
- **Evidência no HEAD:**
  - src/pages/RelatoriosAgendados.tsx:83-88: insert em relatorios_agendados com proximo_envio
  - supabase/functions/scheduler-reports/index.ts:17-23: retorna success + ...v.data, cria client service_role mas não faz I/O
  - grep 'relatorios_agendados' em supabase/functions => 0 resultados (só migrations de tabela/RLS/tenant)

### V4. Relatórios agendados não têm executor: a tela grava proximo_envio e promete envio automático, mas nenhum cron ou edge lê a tabela

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **NÃO IMPLEMENTADO**
- **Problema:** A rota /relatorios-agendados, que está no menu, cria linhas em `relatorios_agendados` com frequência e `proximo_envio` e diz 'Crie um agendamento para receber relatórios automaticamente'. Nenhuma das 9 migrations com cron.schedule trata relatórios. Nenhuma edge (scheduler-reports incluída) nem função SQL lê `relatorios_agendados` ou `proximo_envio`. O usuário agenda e nada é enviado.
- **O que falta:**
  - Conteúdo e formato do relatório (o que é 'estoque', 'movimentação' e afins) não estão definidos no repo
- **Evidência no HEAD:**
  - src/pages/RelatoriosAgendados.tsx:78-89 (insert com frequencia e proximo_envio)
  - src/pages/RelatoriosAgendados.tsx:255-257 (texto 'receber relatórios automaticamente')
  - src/components/layout/sidebar/sidebarNavData.ts:139 (entrada no menu)

### V5. cron-daily/cron-weekly sem agendamento, com tabelas e RPC inexistentes e falha mascarada como sucesso

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** cron-daily apaga de `sessions` e loga em `cron_logs`. cron-weekly usa activity_logs, cron_logs e a RPC recalculate_weekly_stats. Nenhum desses objetos existe em migration nem em types.ts. Erros do supabase-js vêm em {error} e não lançam exceção, então os try/catch marcam 'completed' mesmo falhando. cron-daily invoca expiration-check, que é eco. Nada agenda essas funções.
- **O que falta:**
  - Tabelas sessions, cron_logs e activity_logs, a RPC recalculate_weekly_stats e a coluna weekly_digest continuam ausentes
  - Erros do supabase-js e do functions.invoke seguem contados como 'completed'
  - cron-daily continua chamando o eco expiration-check
  - As duas funções seguem sem nenhum agendamento
- **Evidência no HEAD:**
  - git log 1412962..HEAD -- supabase/functions/cron-daily supabase/functions/cron-weekly: nenhum commit
  - supabase/functions/cron-daily/index.ts:16-17 - delete em `sessions` sem checar {error}, depois completed.push
  - supabase/functions/cron-daily/index.ts:24 e :32 - invoke de stock-alert e de expiration-check, sem checar erro

### V6. Alertas Inteligentes: 7 dos 8 tipos configuráveis não têm avaliador

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** alertas_config guarda regras por tipo (estoque_minimo, ponto_pedido, posicao_ociosa, vencimento_proximo, gargalo_triagem, divergencia_inventario, item_sem_movimentacao), mas nenhuma edge/trigger/cron lê alertas_config para gerar alertas_historico. Inserts em alertas_historico vêm só de db-alert-monitor (WAL), divergência de fornecedor e webhooks. A tela mostra configuração que não tem efeito.
- **O que falta:**
  - posicao_ociosa, gargalo_triagem e item_sem_movimentacao continuam sem qualquer avaliador
  - vencimento_proximo (alert-expiration) e divergencia_inventario (alerta-divergencia-fornecedor) têm gerador mas ignoram alertas_config
- **Evidência no HEAD:**
  - supabase/functions/stock-alert/index.ts:1-79 agora lê alertas_config (linha 33-35) e usa supabase/functions/_shared/alertas.ts:montarAlertas para gerar estoque_minimo, ponto_pedido e estoque_maximo, respeitando `ativo` e `severidade` por tipo (alertas.ts:44-48, 69-73, 85-90, 101-105)
  - supabase/migrations/20261121120000_EST01_stock-alert-cron.sql:11-17 agenda stock-alert diariamente (06:45)
  - alert-expiration (vencimento_proximo) e alerta-divergencia-fornecedor (divergencia_inventario) continuam existindo mas `grep -n alertas_config` nos dois arquivos → vazio: nenhum dos dois lê a config (ativo/threshold/severidade)

### V7. Automações prometidas em AUTO-01 e ESTADO_ATUAL seguem sem agendamento; as duas reescritas no HEAD nem têm como ser chamadas por cron

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** O AUTO-01 e o ESTADO_ATUAL listam alert-pending-orders, alert-stock-low, alert-sla-breach, alert-quality, alert-productivity, cron-daily, cron-weekly, cleanup-* e scheduler-* como automações que pressupõem agendamento e pedem 'agendar ou assumir que não existem'. Os 6 jobs do repo cobrem só db-health-check, reorder-check, stock-alert, alert-expiration, produtos-sync e o refresh das MVs. alert-pending-orders e alert-stock-low foram 'conectadas às tabelas reais' no HEAD (#368), mas usam `exigirSes
- **O que falta:**
  - Quais dessas automações o negócio quer de fato (retenção do cleanup-old-data é destrutiva, AUTO-01:8) é decisão do dono
  - Deploy atual de alert-pending-orders e alert-stock-low em produção NÃO VERIFICADO
- **Evidência no HEAD:**
  - docs/pendencias/AUTO-01-cron-automacao.md:4-5,8,12 (lista e estado parcial)
  - ESTADO_ATUAL.md:134-138,322 ('Agendar as automações ... ou assumir que não existem')
  - supabase/functions/alert-pending-orders/index.ts:4,18 (exigirSessao)

### V8. KPIs operacionais dependem de calculate-kpis sem agendamento

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O único gravador de metricas_operacionais é a edge calculate-kpis, chamada só pela página de simulação admin. Não há cron.schedule em migrations, então os KPIs só têm dados de seed ou de execução manual.
- **O que falta:**
  - Nenhum job de cron grava metricas_operacionais
  - Único gerador continua sendo execução manual via tela de simulação admin
- **Evidência no HEAD:**
  - grep 'calculate-kpis' em src/** e supabase/functions/**: chamadores continuam sendo apenas src/pages/admin/SimulationPage.tsx:42(via tasks array) e supabase/functions/simulation-test/index.ts:42 (ambos de teste/simulação)
  - grep 'cron.schedule' em supabase/migrations/*.sql: 9 migrations com cron, nenhuma referencia calculate-kpis
  - supabase/migrations/20261126194000_OBS_refresh_mv_dashboard_cron.sql:9-11 comentário explícito (26/11/2026): 'os 5 jobs do pg_cron ativos sao db-health-check, produtos-sync-catalogo, reorder-check-daily, stock-alert-daily e alert-expiration-daily' — calculate-kpis não está entre eles

### V9. Relatórios agendados: UI grava proximo_envio mas nada envia

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A tela calcula e salva proximo_envio (diário/semanal/mensal) e exibe 'Próximo:', mas nenhuma edge/RPC/cron lê relatorios_agendados nem proximo_envio. O usuário acredita que o relatório sai sozinho; nunca sai.
- **O que falta:**
  - Continua sem nenhum job ou função que leia proximo_envio e dispare o envio; CRUD/listagem continuam funcionando
- **Evidência no HEAD:**
  - src/routes/featureRoutes.tsx:231 carrega RelatoriosAgendados (rota 'relatorios-agendados')
  - src/pages/RelatoriosAgendados.tsx:82-88 (ainda calcula e grava proximo_envio no insert)
  - src/pages/RelatoriosAgendados.tsx:297-298 (ainda exibe 'Próximo:')

### V10. alert-stock-low e alert-pending-orders com lógica e tabela certas, mas sem cron nem chamador

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** Ambas foram corrigidas para ler produtos/estoque_posicao/orders e gravar em stock_alerts (tabela real lida pela tela de alertas), mas, diferente das edges irmãs já agendadas (stock-alert, reorder-check, alert-expiration — todas com cron.job em supabase/migrations/2026112*), não existe nenhum cron.schedule/pg_net para alert-stock-low ou alert-pending-orders em supabase/migrations, nenhuma chamada de outra edge e nenhum uso em src/. Não aparecem no PADRAO de deploy do .github/workflows/deploy-func
- **O que falta:**
  - Criar migration de cron.schedule para as duas (seguindo o padrão de 20261121120000_EST01_stock-alert-cron.sql) ou decidir se são duplicatas mortas de stock-alert/reorder-check
- **Evidência no HEAD:**
  - supabase/functions/alert-stock-low/index.ts:9-14 (comentário: grava em stock_alerts, tela lê essa tabela)
  - supabase/functions/alert-pending-orders/index.ts:9-15 (mesma lógica, orders)
  - grep -rln "alert-stock-low\\|alert-pending-orders" supabase/migrations/_.sql .github/workflows/_.yml src/ → nenhum resultado

### V11. backup-database sem agendamento, sem auth e com bucket 'backups' não criado

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Exporta 5 tabelas reais para o bucket 'backups', que não é criado em migration; erro do upload é ignorado e a função responde success. Sem cron/chamador, sem guarda de usuário (service_role exposto a quem tem anon key). Não há backup lógico automatizado pelo app.
- **O que falta:**
  - Bucket 'backups' continua sem criação em migration (existência em produção: NÃO VERIFICADO)
  - Sem cron/chamador — backup nunca roda automaticamente
  - Sem guarda de autorização; erro de upload continua silenciado
- **Evidência no HEAD:**
  - supabase/functions/backup-database/index.ts:14-20 ainda exporta posicoes_estoque, eventos_triagem, recebimentos, gamificacao_usuarios, lotes sem paginação/limite
  - index.ts:34-39 ainda faz `supabase.storage.from("backups").upload(...)` sem checar o resultado/erro
  - `grep -rn "'backups'" supabase/migrations/*.sql supabase/config.toml` → vazio: bucket continua não criado em migration

### V12. cleanup-old-data funcional, sem agendamento e sem guarda de autorização

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Apaga alertas_historico e notificacoes lidas mais antigos que 'days' (tabelas reais), mas não tem cron/chamador — retenção nunca roda. Também não lê Authorization: qualquer portador da anon key (verify_jwt padrão) pode chamar com days=1 e apagar quase todo o histórico de alertas.
- **O que falta:**
  - Sem cron/chamador — retenção ainda não roda automaticamente
  - Sem guarda de autorização — anon key + days=1 ainda apagaria quase todo o histórico de alertas
  - Se a função está publicada em produção continua NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/functions/cleanup-old-data/index.ts:1-50 continua idêntico em estrutura: deleta em alertas_historico e notificacoes (tabelas reais), sem checar Authorization/getUser/has_role (grep confirma vazio)
  - `grep -rln cleanup-old-data supabase/migrations/*.sql` → vazio: nenhum cron.schedule chama a função
  - `grep -n cleanup-old-data supabase/config.toml` → vazio: sem verify_jwt=false explícito nem outra config

### V13. cron-daily: sem agendamento, tabelas inexistentes e invoca stub

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Função 'diária' sem cron/workflow/chamador. Mesmo se disparada: apaga de 'sessions' e grava em 'cron_logs', tabelas nunca criadas em migration; invoca expiration-check (stub que só ecoa) e stock-alert (quebrado). Os erros do supabase-js não lançam exceção, então tudo é registrado como 'completed'. Sem guard de autenticação além do verify_jwt padrão.
- **O que falta:**
  - Sem cron.schedule, sem workflow com schedule e sem chamador em src apontando para cron-daily.
  - Tabelas sessions e cron_logs continuam inexistentes nas migrations.
  - Não reconfirmei nesta checagem se stock-alert/expiration-check mudaram de comportamento (não lidos de novo; ver idx 219 e achados fora deste lote).
- **Evidência no HEAD:**
  - supabase/functions/cron-daily/index.ts:16 (from('sessions').delete()), :24 (invoke stock-alert), :32 (invoke expiration-check), :40 (invoke queue-process), :47 (insert em cron_logs) — arquivo idêntico ao achado anterior
  - grep -rn 'cron-daily' .github/workflows/_.yml supabase/migrations/_.sql → vazio (sem agendamento novo)
  - grep -rn 'create table.*sessions\b\|create table._cron_logs' supabase/migrations/_.sql → vazio (tabelas ainda inexistentes)

### V14. cron-weekly: sem agendamento e quebra no primeiro passo (supabase.raw inexistente)

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Sem cron/workflow/chamador. Se disparada, supabase.raw não existe no supabase-js v2 (TypeError → 400); products não tem coluna min_stock; activity_logs e cron_logs não existem; RPC recalculate_weekly_stats não existe; profiles.weekly_digest não existe. O 'resumo semanal' nunca envia e-mail (só conta destinatários).
- **O que falta:**
  - supabase.raw continua quebrando a função no 1º passo
  - activity_logs, cron_logs, weekly_digest e recalculate_weekly_stats continuam inexistentes
  - sem agendador ou chamador
- **Evidência no HEAD:**
  - supabase/functions/cron-weekly/index.ts:24 (.lt('stock_quantity', supabase.raw('min_stock'))) — supabase.raw ainda não existe no supabase-js v2, continua quebrando no 1º passo
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:11 (ADD COLUMN IF NOT EXISTS min_stock integer) — a coluna min_stock que faltava em products AGORA EXISTE
  - grep 'weekly_digest' supabase/migrations/*.sql → vazio (coluna ainda inexistente, usada em index.ts:46)

### V15. db-alert-monitor pronto mas sem agendador; deltas de saúde do banco nunca são coletados

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A função documenta 'scheduler externo' com Bearer METRICS_TOKEN e depende de execuções periódicas: a RPC check_db_alert_thresholds compara snapshots de db_health_snapshots. Não há cron em migrations nem workflow. Além disso, com verify_jwt padrão (só migrate-helper tem false), o gateway tende a rejeitar um Bearer METRICS_TOKEN que não é JWT antes de a função rodar.
- **O que falta:**
  - Edge db-alert-monitor continua sem chamador (nem UI nem cron); a coleta horária vai direto à RPC, dispensando a edge
  - Caminho Bearer METRICS_TOKEN tende a ser barrado pelo gateway (verify_jwt padrão true, conforme medição documentada em 20261126120000); não testado com request real
  - Não verificado se o job db-health-check está de fato ativo em produção
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:13-16 - cron.schedule('db-health-check', '@hourly') chama public.check_db_alert_thresholds(500, 0.05) com o claim service_role (commit 0cf906b, #137)
  - supabase/migrations/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql:73 (insert em db_health_snapshots) e :83/:99/:116 (insert em alertas_historico)
  - src/features/dashboard/components/SystemHealthMonitor.tsx:17 lê db_health_snapshots e aparece no dashboard (src/features/dashboard/pages/DashboardPage.tsx:141)

### V16. db-alert-monitor sem agendamento no repo; Grafana documentado sem artefato

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A doc diz que db-alert-monitor depende de cron externo (pg_cron/pg_net desabilitados), mas nenhum workflow chama /functions/v1; também não há dashboard Grafana nem config Prometheus versionados (só exemplos na doc). /metrics em si está implementado.
- **O que falta:**
  - Nenhum cron.schedule ou workflow chama functions/v1/db-alert-monitor; sem dashboard Grafana/Prometheus versionado
- **Evidência no HEAD:**
  - grep -rln db-alert-monitor supabase/migrations/_.sql .github/workflows/_.yml: sem resultado — segue sem cron.schedule nem workflow agendado
  - .github/workflows/edges-guarda-cron.yml:50 FUNCOES: reorder-check stock-alert alert-expiration — não inclui db-alert-monitor
  - docs/OBSERVABILIDADE.md:181 'pg_cron/pg_net não estão habilitados neste projeto — por isso o agendamento é externo'

### V17. release_expired_reservations sem agendamento e escrevendo em tabela inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Função de manutenção que expira reservas vencidas não tem cron nem chamador; e o UPDATE em stock_balances aponta para tabela nunca criada. Reservas vencidas nunca são liberadas.
- **O que falta:**
  - stock_balances continua inexistente
  - Sem cron/chamador — reservas vencidas nunca são liberadas
  - SECURITY DEFINER sem search_path travado
- **Evidência no HEAD:**
  - supabase/migrations/20240118_stock_reservations.sql:38-46 ainda faz UPDATE em `stock_balances`
  - `grep -rln "CREATE TABLE.*stock_balances" supabase/migrations/*.sql` → vazio: tabela continua inexistente
  - `grep -rn release_expired_reservations src/ supabase/functions/` → vazio: nenhum chamador
