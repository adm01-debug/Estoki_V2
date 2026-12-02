# Alertas e notificações

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 18            | 28       | 3                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge function send-notification (Enviar Notificação)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:594` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Função com o nome documentado continua não existindo
  - Nenhum chamador para os equivalentes de nome próximo
- **Evidência no HEAD:**
  - supabase/functions/send-notification/ não existe (ls falha); grep 'send-notification' sem ocorrências em src/supabase/.github
  - Funções de nome próximo (notify-user, notifications, push-notification) continuam existindo sem chamador localizado fora da própria pasta

### M2. Edge function send-sms (Enviar SMS)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:597` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Stub continua respondendo success:true sem enviar SMS
  - Client não usado, sem withLogging, sem chamador
- **Evidência no HEAD:**
  - supabase/functions/send-sms/index.ts:13-25 continua idêntico em estrutura: client service_role não usado, só ecoa payload com success:true, sem provedor
  - Sem withLogging; nenhum chamador em src/, supabase/ e .github
  - catch (linha 26-28) ainda devolve 400

### M3. Edge function send-whatsapp (Enviar WhatsApp)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:598` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Stub continua respondendo success:true sem enviar WhatsApp
  - Client não usado, sem withLogging, sem chamador
- **Evidência no HEAD:**
  - supabase/functions/send-whatsapp/index.ts:13-25 continua idêntico: client service_role não usado, só ecoa payload com success:true
  - Sem withLogging; nenhum chamador em src/, supabase/ e .github
  - catch (linha 26-28) ainda devolve 400

### M4. Alertas de saúde do banco gravados em alertas_historico com anti-flapping de 6h

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:41` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Dedupe ainda só considera status='ativo' — alerta reconhecido/resolvido libera novo alerta antes de 6h
  - Aplicação efetiva do cron job em produção é NÃO VERIFICÁVEL ESTATICAMENTE (migrations são apply manual, sem ledger neste repo)
  - Migration 20260317222353 (linhas 11-13) ainda mantém a policy separada 'Authenticated users can insert alerts' (INSERT, WITH CHECK auth.uid() IS NOT NULL) — qualquer usuário autenticado pode inserir alertas diretamente
  - contract_test.ts de db-alert-monitor continua fora do que o CI roda
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:1-17 — NOVO: cria job pg_cron 'db-health-check' @hourly chamando public.check_db_alert_thresholds(500, 0.05) (resolve a lacuna 'sem agendamento no repo')
  - supabase/migrations/20260317222353_2deb04fd-97c5-43ca-8528-ada5034faa67.sql:4-10 e 20260531125120_59015d9b-23c6-463b-a314-f807c5b7602c.sql:4-11 — a policy 'manage alerts' em alertas_historico JÁ é 'Admins and supervisors can manage alerts' com USING/WITH CHECK has_role(admin) OR has_role(supervisor) (resolve a lacuna 'policy permissiva USING(true) sem has_role' apontada na auditoria antiga)
  - supabase/functions/db-alert-monitor/index.ts:72 ainda chama a RPC check_db_alert_thresholds; contract_test.ts existe mas .github/workflows/qa.yml só roda 'deno test' sobre supabase/functions/_shared/ — continua fora do CI

### M5. Componente Centro de Notificações (NotificationCenter.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:580` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Componente continua >150 linhas (204) e com texto hardcoded fora de t() — mesmas lacunas antigas, levemente piores em linhas
- **Evidência no HEAD:**
  - src/components/notifications/NotificationCenter.tsx agora tem 204 linhas (era 198; segue acima do limite de 150 da convenção estoki-v2)
  - linha 174: texto 'Nenhuma notificação' continua hardcoded em PT fora de t()
  - Cadeia de chamada inalterada: Header.tsx renderiza <NotificationCenter/>, AppLayout usa Header, App.tsx:27 rota '/' carrega AppLayout

### M6. Dependência react-hot-toast (Toast Alternativo)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:588` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Dependência continua morta: nenhum import/uso em src/
  - Versão ainda divergente da doc (^2.6.1 vs ^2.4.0 documentado)
- **Evidência no HEAD:**
  - package.json:158 ainda declara "react-hot-toast": "^2.6.1"
  - grep -rln 'react-hot-toast' src/ não retorna nenhum arquivo (sem import nem Toaster)
  - docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:588 ainda documenta ^2.4.0

### M7. Edge function expiry-alert (Alerta de Vencimento)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:601` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nome documentado 'expiry-alert' continua inexistente, so o equivalente alert-expiration
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/expiry-alert/ continua não existindo; grep 'expiry-alert' sem ocorrências em src/supabase/.github
  - Equivalente alert-expiration/index.ts (140 linhas) agora lê lotes reais (data_validade, quantidade_atual), mapeia produtos e grava em alertas_historico (linhas 42-120), com exigirSessaoOuCron (linha 13) e Zod (linha 23)
  - supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:82-98 agenda cron.schedule('alert-expiration-daily','0 7 * * *', net.http_post(... url .../alert-expiration ... headers x-cron-secret ...)) — cron real com credencial, não mais órfão

### M8. Edge function send-email (Enviar Email)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:596` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Envio continua simulado (apenas log), resposta success:true é enganosa
  - PII (e-mail) ainda vai para o log
  - Função continua sem chamador (código morto)
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/send-email/index.ts:38-42 ainda só faz console.log('Email queued...') e retorna success:true — nenhum envio real nem fila
  - Linha 38-39 ainda loga o e-mail do destinatário no console (PII em log)
  - Sem withLogging (grep sem ocorrência no arquivo)

### M9. Edge function send-push (Enviar Push)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:595` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua stub: não envia push de fato
  - Client service_role criado e não usado
  - Sem withLogging e sem chamador (código morto)
- **Evidência no HEAD:**
  - supabase/functions/send-push/index.ts:13-25 ainda cria client service_role sem usá-lo e só devolve {success:true, function:'send-push', ...payload} — stub sem web-push/VAPID
  - Sem withLogging (grep sem ocorrência)
  - Nenhum chamador em src/, supabase/ ou .github (grep sem ocorrência fora da própria pasta)

### M10. Edge function sla-alert (Alerta de SLA)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:602` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nome documentado 'sla-alert' continua inexistente
  - Equivalente alert-sla-breach ganhou autenticacao mas continua stub (nao persiste/notifica) e sem chamador
- **Evidência no HEAD:**
  - supabase/functions/sla-alert/ continua não existindo; grep 'sla-alert' sem ocorrências
  - Equivalente alert-sla-breach/index.ts (54 linhas) agora exige autenticação real via supabase.auth.getUser() (linhas 13-27), ausente na auditoria antiga
  - alert-sla-breach/index.ts:38-43 ainda só monta e devolve {success:true, function:'alert-sla-breach', data:body} — não persiste nem notifica nada; sem withLogging; nenhum chamador em src/, migrations, edges ou .github

### M11. Edge function slack-notification (Notificação Slack)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:599` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nome documentado 'slack-notification' continua inexistente
  - notify-slack notifica de fato mas continua sem chamador (codigo morto) e sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/slack-notification/ continua não existindo; grep 'slack-notification' sem ocorrências
  - Equivalente notify-slack/index.ts (71 linhas) agora FAZ fetch real para o webhook do Slack (linhas 48-62), com exigirSessao (linha 24), Zod (NotifySlackSchema, linhas 15-20) e trata erro do Slack (linhas 58-62) — deixou de ser stub que só ecoava payload
  - Ainda sem withLogging (grep sem ocorrência) e sem nenhum chamador em src/, migrations, edges ou .github

### M12. Funções de alerta sem agendamento: alert-monitor, db-alert-monitor, alert-expiration, alert-pending-orders, alert-productivity, alert-quality, alert-sla-breach, alert-stock-low

- **Fonte:** `docs/estado/EVIDENCIAS.md:228-234` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 7 das 8 funções continuam sem cron.schedule e sem chamador
  - 6 dessas 7 continuam sem withLogging
- **Evidência no HEAD:**
  - supabase/migrations/20261121130000_AUTO01_alert-expiration-cron.sql:14-15 e 20261126090000_SEC_edges-cron-com-credencial.sql:58-70 — alert-expiration passou a ter cron.schedule('alert-expiration-daily','0 7 * * *') com credencial, resolvendo 1 das 8
  - grep 'cron.schedule\\|functions/v1/<nome>' em supabase/migrations/*.sql para alert-monitor, db-alert-monitor, alert-pending-orders, alert-productivity, alert-quality, alert-sla-breach, alert-stock-low = nenhum resultado
  - grep dessas 7 funções em src/, .github/*.yml e nas outras edge functions (fora da própria pasta) = nenhum resultado — continuam código morto sem chamador

### M13. KPI alerting

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:73` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - checkKPIs nunca é chamado em produção; alerta de KPI não dispara na prática
  - Sem persistência em alertas_historico e sem execução no servidor
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useKPIAlerts.ts:94 — checkKPIs ainda definido como useCallback; único useEffect do hook (linhas 170-176) só faz cleanup de AudioContext, não chama checkKPIs
  - grep 'checkKPIs' em src/ fora do próprio hook = nenhuma ocorrência — nunca é disparado automaticamente
  - src/features/analytics/pages/KPIsPage.tsx:70 e src/pages/AlertasInteligentes.tsx:45 — ambos continuam só desestruturando { criticalAlerts, hasCriticalAlerts }, que ficam sempre vazios

### M14. Regra `wal_size` (crítico) em `check_db_alert_thresholds`

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:41` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - FUNCTION_PLACEHOLDER ainda no código (cosmético, não li se afeta execução do bloco DECLARE, mas não impede o resto da função)
  - pg_ls_waldir() pode cair em 0 silenciosamente por falta de permissão em produção — efetividade não verificável estaticamente, nenhum acesso a produção foi feito
  - Edge function db-alert-monitor continua órfã (0 chamadores em src/, confirmado por grep)
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:1-16 — novo job pg_cron 'db-health-check' @hourly chama public.check_db_alert_thresholds(500, 0.05) diretamente (commit 0cf906b, PR #137); principal lacuna antiga (nenhum cron invocava a regra) está resolvida
  - supabase/migrations/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql:45 ainda tem 'FUNCTION_PLACEHOLDER boolean;' morto no DECLARE
  - ...20260726161300...sql:51-55 pg_ls_waldir() ainda envolto em BEGIN/EXCEPTION que zera silenciosamente sem permissão — ainda NÃO VERIFICADO se funciona em produção

### M15. Regra deadlocks (aviso)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:41` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Na primeira execução (sem snapshot anterior) ou após reset de estatísticas do Postgres, o delta de deadlocks fica 0 e a regra não alerta — não corrigido
  - Aplicação efetiva do job em produção não verificável estaticamente
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:1-17 — NOVO cron.schedule 'db-health-check' @hourly chamando check_db_alert_thresholds, resolvendo a lacuna 'não há agendamento nem chamador no repo'
  - supabase/migrations/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql:109-120 regra deadlocks inalterada: IF v_d_deadlocks > 0 insere em alertas_historico severidade 'aviso', dedupe 6h
  - mesma migration, linhas 63-67: delta calculado só se v_prev.id IS NOT NULL AND v_rollback >= v_prev.xact_rollback — senão v_d_deadlocks fica 0 (comportamento inalterado)

### M16. Schema Zod específico para notifications

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - notification-push/sms/whatsapp continuam stubs sem Zod
  - push-notification ainda usa GenericPayloadSchema
  - notify-user e notify-slack sem chamador
  - nenhuma edge de notificação usa withLogging
- **Evidência no HEAD:**
  - supabase/functions/notifications/index.ts:7,45 agora usa NotificationsSchema específico (supabase/functions/_shared/schemas.ts:829-847), não mais GenericPayloadSchema (commit 37217c6, PR #368)
  - supabase/functions/notification-email/index.ts:9-16 agora tem NotificationEmailSchema próprio com validação Zod (era stub; commit 602f804, PR #366)
  - supabase/functions/notification-push/index.ts, notification-sms/index.ts, notification-whatsapp/index.ts: continuam stubs sem Zod, só retornam {ok:true, fn:'...'}

### M17. Severidade de alerta urgente

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:624` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - UI ainda rebaixa 'urgente' para 'info'
  - Filtro ainda não oferece 'urgente'
  - Nenhum produtor grava severidade 'urgente' (o único tipo configurado para isso, gargalo_triagem, não tem gerador de alerta)
- **Evidência no HEAD:**
  - src/pages/AlertasInteligentes.tsx:73-82 — mapeamento de severidade do banco ainda só trata 'critico'→critical e 'aviso'→warning, qualquer outro valor (incluindo 'urgente') cai em 'info'
  - src/components/alertas/AlertasHistoricoTable.tsx:18-22,69-72 — tipo AlertaHistorico e o <select> de filtro continuam só com info/warning/critical e critico/aviso/info, sem opção 'urgente'
  - grep "'urgente'" em supabase/functions e supabase/migrations fora de ENUM/seed: nenhum INSERT real em alertas_historico com severidade 'urgente' — único tipo configurado para 'urgente' (gargalo_triagem, migration 20251216161138...sql:118 e 20261130120000...sql:13) ainda não tem produtor que o dispare (ver idx 311)

### M18. Severidades de alerta aviso, critico e info

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:621-623` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - avisosCount hardcoded em 0 continua sem ser corrigido (src/pages/AlertasInteligentes.tsx:166)
- **Evidência no HEAD:**
  - supabase/migrations/20251216161138_95eefea7-eb4a-44b6-bb2d-4cba5d09e1bb.sql:14 CREATE TYPE public.severidade_alerta AS ENUM ('info','aviso','critico','urgente') — inalterado
  - supabase/functions/alerta-divergencia-fornecedor/index.ts:120 grava severidade 'critico' ou 'aviso' conforme taxaDivergencia
  - src/pages/AlertasInteligentes.tsx:166 continua com avisosCount={0} hardcoded — contagem de 'aviso' não aparece no resumo, mesma linha/comportamento do achado antigo

### M19. Tabela alertas_config (Configuração de alertas)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:985` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - query de configAlertas ainda sem estado de erro/loading exposto na tela
- **Evidência no HEAD:**
  - supabase/migrations/20261130120000_UI_alertas_config_edicao.sql:5 — GRANT SELECT, INSERT, UPDATE ON public.alertas_config TO authenticated agora explícito (commit 0db6aec, PR #355); resolve a lacuna de GRANT implícito
  - src/components/alertas/AlertasConfigTable.tsx:37-50 e src/pages/AlertasInteligentes.tsx:214-218 — tela agora é editável (podeEditar={hasRole('admin')}, onSalvar=salvarConfigAlerta); não é mais somente leitura
  - src/pages/AlertasInteligentes.tsx:100-109 salvarConfigAlerta faz UPDATE em alertas_config com toast de erro/sucesso

### M20. Tabela alertas_historico (Histórico de alertas)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:986` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem GRANT explícito em migration
  - handleReconhecer/handleResolver ainda ignoram erro do update
- **Evidência no HEAD:**
  - grep 'GRANT.*alertas_historico' em supabase/migrations: nenhum resultado — ainda sem GRANT explícito, depende de default privileges
  - src/pages/AlertasInteligentes.tsx:112-119 — handleReconhecer e handleResolver continuam sem checar o retorno de error do update (nenhum toast, só refetch()); usuário sem permissão ainda falha sem feedback

### M21. Tabela notificacoes (Notificações do sistema)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:987` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - tabela notificacoes ainda sem GRANT explícito em migration
- **Evidência no HEAD:**
  - grep 'GRANT.*notificacoes\b' em todas as migrations: só acerta mv_notificacoes_tipo (materialized view), não a tabela base — ainda sem GRANT explícito na tabela notificacoes
  - src/pages/notifications/NotificationsPage.tsx:290-294 agora renderiza <ErrorState> quando isError (commit cc47353, PR #250) — resolve a lacuna antiga de não renderizar estado de erro
  - src/hooks/useNotificacoes.ts:51,57,124,281 — hook expõe isError via setError(err) e isError: !!error, consumido pela página

### M22. Tipo de alerta divergencia_inventario

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:614` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - Disparo continua manual pela tela de divergências, não automático a partir do inventário (mesma lacuna antiga); não verifiquei se o threshold de alertas_config (5) passou a ser consumido pelo produtor
- **Evidência no HEAD:**
  - supabase/migrations/20251216161138_95eefea7-eb4a-44b6-bb2d-4cba5d09e1bb.sql:9 valor 'divergencia_inventario' no enum tipo_alerta; :119 seed em alertas_config com threshold 5 e severidade 'critico'
  - supabase/functions/alerta-divergencia-fornecedor/index.ts:110,119-120 continua filtrando/inserindo tipo='divergencia_inventario' em alertas_historico
  - src/hooks/useDivergencias.ts:174 continua invocando a edge 'alerta-divergencia-fornecedor'

### M23. Tipo de alerta vencimento_proximo

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:612` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - alertas_config não é lido por alert-expiration; o threshold configurado na UI não tem efeito (dias fixos no index.ts e no body do cron)
  - catch devolve 400 em vez de 500 e a função não usa withLogging
  - expiration-check (chamada por cron-daily) continua stub, fora do escopo desta function
  - Deploy/cron ativo em produção não verificado
- **Evidência no HEAD:**
  - supabase/functions/alert-expiration/index.ts:43-46 lê lotes (data_validade <= limite); :67-72 deduplica alertas ativos 'vencimento_proximo'; :92-96 monta tipo 'vencimento_proximo' com severidade urgente/critico/aviso; :116-118 insere em alertas_historico (colunas existem em 20251216161138:36-50)
  - supabase/functions/alert-expiration/index.ts:13-14 exigirSessaoOuCron; :23 valida AlertExpirationSchema (400 em :24-35)
  - Agendamento: supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:82-93 'alert-expiration-daily' '0 7 * * *' com x-cron-secret e body {"days_threshold":30}

### M24. Tipos de alerta estoque_maximo, estoque_minimo, gargalo_triagem, item_sem_movimentacao, ponto_pedido, posicao_ociosa

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:608-615` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - gargalo_triagem, item_sem_movimentacao e posicao_ociosa continuam sem produtor
  - alertaSchema divergente do enum real e sem importador
- **Evidência no HEAD:**
  - supabase/functions/stock-alert/index.ts:1-78 + supabase/functions/_shared/alertas.ts:58-126 (montarAlertas) agora gera e insere em alertas_historico os tipos 'estoque_minimo', 'ponto_pedido' e 'estoque_maximo', lendo regras de alertas_config
  - supabase/migrations/20261121120000_EST01_stock-alert-cron.sql:1-17 — job pg_cron 'stock-alert-daily' às 06:45 chama a edge stock-alert via net.http_post (commit 0db6aec, PR #355); resolve 'nenhum produtor' para esses 3 tipos
  - grep 'gargalo_triagem\|item_sem_movimentacao\|posicao_ociosa' em supabase/functions e migrations fora da criação do enum/seed: só aparece a coluna de config alerta_posicao_ociosa_dias (migration 20251216155903...sql:170) — nenhum INSERT real em alertas_historico para esses 3 tipos

### M25. alert-expiration usa alerts e location_stock inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:136` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem withLogging()
  - Aplicação efetiva do cron em produção não verificável estaticamente
- **Evidência no HEAD:**
  - supabase/functions/alert-expiration/index.ts:44 .from("lotes") e :67-71 .from("alertas_historico") (select) e :115 .from("alertas_historico").insert — agora usa só tabelas reais do schema PT (lotes, produtos, alertas_historico), nenhuma referência a 'alerts' ou 'location_stock' sobrou (grep vazio)
  - supabase/functions/alert-expiration/index.ts:5-6 — agora tem Zod (AlertExpirationSchema/validateInput) e guarda de auth (exigirSessaoOuCron), e try/catch
  - Cron real: supabase/migrations/20261121130000_AUTO01_alert-expiration-cron.sql:13-15, reescrito com segredo em 20261126120000_SEC_cron-header-x-cron-secret.sql:61-71 ('alert-expiration-daily', diário 07:00)

### M26. alert-pending-orders usa alerts inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:137` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem withLogging()
  - Sem chamador/agendamento — código morto
- **Evidência no HEAD:**
  - supabase/functions/alert-pending-orders/index.ts:36 .from("orders") e :64 .from("stock_alerts").insert — trocou 'alerts'/'customers' (inexistentes) por orders e stock_alerts, tabelas reais (stock_alerts criada em supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql)
  - index.ts:4-7 — agora tem exigirSessao, Zod (AlertPendingOrdersSchema) e try/catch via corpoValidado/erroInterno
  - Comentário do próprio arquivo (index.ts:9-15) documenta a correção

### M27. alert-stock-low usa alerts inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:138` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem withLogging()
  - Sem chamador/agendamento — a função agendada por cron é a homônima 'stock-alert', não esta
- **Evidência no HEAD:**
  - supabase/functions/alert-stock-low/index.ts:22 .from("estoque_posicao"), :59 .from("produtos") e :91 .from("stock_alerts").insert — trocou 'products'/'location_stock' (inexistentes) por tabelas reais
  - index.ts:4-7 — agora tem exigirSessao, Zod (AlertStockLowSchema) e erroInterno(try/catch)
  - Comentário do arquivo (index.ts:9-14) documenta a correção; é função distinta de 'stock-alert' (diff -q confirma arquivos diferentes), que é a que tem cron

### M28. alerta-divergencia-fornecedor chamada em useDivergencias

- **Fonte:** `docs/estado/EVIDENCIAS.md:102` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - enviarAlertaDivergencia e enviarAlertasCriticos continuam sem nenhum botão/entrada de UI que os chame
  - Edge alerta-divergencia-fornecedor continua sem withLogging
- **Evidência no HEAD:**
  - git log --oneline -- src/hooks/useDivergencias.ts src/pages/RelatorioDivergencias.tsx: só o commit antigo 52b02f6, nenhuma mudança desde a auditoria base
  - src/pages/RelatorioDivergencias.tsx:19-28 ainda desestrutura só divergencias, metricasFornecedor, kpis, loading, error, refetch, getEvolucaoDiaria, getTopFornecedoresCriticos — enviarAlertaDivergencia/enviarAlertasCriticos continuam fora do destructuring (confirmado também via grep 'enviarAlerta' na página: 0 ocorrências)
  - grep 'withLogging' em supabase/functions/alerta-divergencia-fornecedor/index.ts: 0 resultados

### M29. db-alert-monitor idempotente (sem alertas duplicados)

- **Fonte:** `docs/OBSERVABILIDADE.md:182-183` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Dedupe só na janela de 6h e status 'ativo': condição persistente gera novo alerta a cada 6h; resolver/reconhecer libera outro imediatamente
  - Sem lock/constraint única contra corrida concorrente
  - Função sem agendamento nem chamador
- **Evidência no HEAD:**
  - supabase/migrations/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql:76-84,94-98 — dedupe continua restrito a status='ativo' e janela de 6h (interval '6 hours'), sem lock nem constraint única
  - Migration não foi alterada desde 26/07 (antes do próprio audit de 20/11); nenhum commit posterior toca o arquivo
  - Função ainda sem agendamento/chamador confirmado em supabase/migrations (grep 'db-alert-monitor' em cron.schedule = vazio) — mesma lacuna do item 456

### M30. notifications usa notifications inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:166` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela 'notifications' (EN) duplicada em duas migrations sem GRANT, mas já não é usada pelo código (que usa 'notificacoes')
  - Sem withLogging() e sem chamador — código morto
- **Evidência no HEAD:**
  - supabase/functions/notifications/index.ts:4,6 — agora importa exigirSessao/usuarioDaSessao/veioDoInterno e corpoValidado/erroInterno/metodoNaoPermitido/semValidacao; linha 40 chama exigirSessao(req); linha 47 valida com NotificationsSchema (Zod); linha 184 usa erroInterno (try/catch) — antes a função não tinha Zod nem withLogging/guarda nenhuma
  - Tabela continua existindo em duplicidade: supabase/migrations/20240115000001_notifications.sql e 20240115_notifications.sql (ambas sem GRANT — grep 'GRANT' nos dois arquivos: 0 resultados)
  - grep ' notifications: {' em src/integrations/supabase/types.ts: ainda 0 resultados — indício de que a tabela não existe no banco gerado/produção, igual antes

### M31. stock-alert usa stock_alerts e RPC get_min_stock_threshold inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:178; docs/estado/EVIDENCIAS.md:204` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem Zod na validação de entrada e sem withLogging()
  - stock_alerts e get_min_stock_threshold criadas na migration mas nunca usadas pelo código atual
- **Evidência no HEAD:**
  - supabase/functions/stock-alert/index.ts:21-22,34,42,57 — função reescrita: não usa mais tabela stock_alerts nem RPC get_min_stock_threshold; agora lê produtos+estoque_posicao, cruza com alertas_config e grava em alertas_historico, com dedupe por produto+tipo em status 'ativo' (linhas 40-54)
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:46,75 — tabela stock_alerts e RPC get_min_stock_threshold passaram a existir (com GRANT/RLS), mas o código não as usa mais; ficaram órfãs
  - supabase/migrations/20261126090000_SEC_edges-cron-com-credencial.sql:43-56 — cron.schedule('stock-alert-daily', '45 6 * * *') chama a função via net.http_post com Authorization Bearer service_role (substitui a falta de agendamento via cron-daily)
