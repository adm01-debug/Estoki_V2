# Outros

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 12            | 33       | 10                | 2                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Certificação 10/10 com 229 testes automatizados (83 lógica v1.6.1, 100 WMS core, 44 sanitização XSS/SQLi)

- **Fonte:** `src/docs/REPORTE_AUDITORIA_ENTERPRISE.md:3-14` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma suíte específica de 83, 100 ou 44 testes temáticos (lógica v1.6.1 / WMS core / XSS-SQLi) existe
  - Versão v1.6.1 não existe no projeto
  - Documento de 'certificação' continua não revisado desde antes do commit 1412962
- **Evidência no HEAD:**
  - src/docs/REPORTE_AUDITORIA_ENTERPRISE.md:3-13 (HEAD) continua afirmando '229 testes automatizados', '83/83 (v1.6.1)', '100/100 WMS Core', '44/44 XSS/SQLi' — arquivo não editado desde 52b02f6 (git log -- src/docs/REPORTE_AUDITORIA_ENTERPRISE.md mostra 1 único commit)
  - package.json:4 '"version": "0.0.0"' — v1.6.1 não existe
  - grep -r '1.6.1' fora de package-lock.json (deps do radix-ui) = nada

### M2. Consolidação de funções granulares (cold starts)

- **Fonte:** `.lovable/analysis_report.md:45` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma consolidação foi feita; 247 funções granulares continuam separadas
- **Evidência no HEAD:**
  - ls supabase/functions ainda mostra as mesmas famílias granulares separadas: wave-cancel, wave-merge, wave-optimize, wave-planning, wave-release, wave-split; packing-cancel/confirm/repack/split/start; picking-assign/batch/cancel/confirm/optimize/skip/split
  - Busquei qualquer menção a merge/consolidação de funções em .lovable/analysis_report.md e no código: nenhuma mudança estrutural encontrada

### M3. Eventos SEFAZ de NF-e (cancelamento, CC-e, distribuição DF-e, manifestação) e importação de CT-e só ecoam

- **Fonte:** `supabase/functions/nfe-cancel/index.ts:10-23; supabase/functions/nfe-manifest/index.ts:10-23; supabase/functions/cte-imp` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem integração SEFAZ real (webservice, certificado A1, assinatura XML)
  - Sem persistência do evento
  - Sem chamador de produto
  - Sem withLogging
  - Schema ainda permite cancelamento/CC-e sem justificativa/correção obrigatórias
- **Evidência no HEAD:**
  - supabase/functions/nfe-cancel/index.ts, nfe-correct/index.ts, nfe-distribution/index.ts, nfe-manifest/index.ts (lidos integralmente no HEAD) são byte-a-byte idênticos ao achado antigo: validam com NfeActionSchema e devolvem { success:true, function:"<nome>", timestamp, ...v.data } — puro eco, client service_role criado e nunca usado
  - supabase/functions/cte-import/index.ts idêntico: valida com GenericPayloadSchema e ecoa
  - grep -rln (nome da função) em src, scripts, tests, .github para as 5 funções -> só scripts/edge-functions/decisao-edges.json (inventário, não chamador real); nenhum chamador de produto

### M4. Hub Central (/hub) com 7 filiais hardcoded e sincronização simulada

- **Fonte:** `src/config/menu.ts:36; src/pages/Hub.tsx:23-89` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum backend/tabela/edge de sincronização
  - Dados das 7 filiais continuam inventados
  - Loading e sync continuam simulados com setTimeout
  - Estado de erro continua inalcançável
- **Evidência no HEAD:**
  - src/pages/Hub.tsx:24-29 — useEffect com setTimeout de 1200ms simulando loading (idêntico ao relatado)
  - src/pages/Hub.tsx:31-81 — array 'projects' com 7 unidades hardcoded e status/lastSync fixos
  - src/pages/Hub.tsx:83-89 — handleSync com setTimeout de 2000ms e toast 'Sincronização global concluída entre todos os 7 projetos!'

### M5. Motor NF-e validado com 60+ cenários em src/utils/nfe-parser.comprehensive.test.ts

- **Fonte:** `src/docs/REPORTE_AUDITORIA_ENTERPRISE.md:60` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo nfe-parser.comprehensive.test.ts continua não existindo
  - parseNFXML.ts continua sem nenhum teste unitário
  - Testes da edge nfe-import continuam cobrindo só validação de schema, não parsing
- **Evidência no HEAD:**
  - ls src/utils/nfe-parser* -> 'No such file or directory' no HEAD atual
  - src/utils/parseNFXML.ts continua sendo o parser real, usado por src/features/receiving/components/ImportarNFDialog.tsx:27 ('import { parseNFeXML, NFeParsed, validateNFeXML } from "@/utils/parseNFXML"')
  - Busquei qualquer teste cobrindo parseNFXML.ts: nenhum arquivo .test.* referencia parseNFXML (nenhum teste encontrado em src)

### M6. Stress test de telemetria com 300+ cenários (qsa-stress-security.test.ts)

- **Fonte:** `src/docs/REPORTE_AUDITORIA_ENTERPRISE.md:67` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo qsa-stress-security.test.ts continua não existindo
  - Nenhum teste de carga/estresse de telemetria em src nem supabase/functions
  - Componentes de telemetria continuam sem nenhum teste
- **Evidência no HEAD:**
  - find . -iname '_qsa-stress_' (fora node_modules) -> nada no HEAD atual
  - find src -path '_telemetry_' -name '_.test._' -> nada
  - ls src/components/admin/telemetry/ e src/components/telemetry/ -> só TelemetryCharts.tsx, PerformanceHUD.tsx, TelemetryOffenders.tsx, TelemetryStatsCards.tsx, TelemetryTable.tsx, sem pasta **tests**

### M7. Webhooks de entrada (webhook-receiver, shipping-track-webhook, carrier-webhooks) sem assinatura e sem persistência

- **Fonte:** `supabase/functions/webhook-receiver/index.ts:10-23; supabase/functions/shipping-track-webhook/index.ts:10-23` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma autenticação por HMAC/token para webhook-receiver e shipping-track-webhook
  - carrier-webhooks continua exigindo JWT de usuário, incompatível com chamada de transportadora externa
  - Sem persistência do evento em nenhuma das três
  - Client service_role criado e não usado em webhook-receiver/shipping-track-webhook
  - Sem withLogging e sem chamador em src/
- **Evidência no HEAD:**
  - supabase/functions/webhook-receiver/index.ts:1-29 (lido inteiro) — ainda só valida GenericPayloadSchema e ecoa {success,function,...v.data}, client service_role criado (13-16) e nunca usado
  - supabase/functions/shipping-track-webhook/index.ts:1-29 — corpo idêntico
  - supabase/functions/carrier-webhooks/index.ts:1-53 — ainda exige JWT de usuário Supabase (19-27) e não grava nada, só devolve validation.data

### M8. analyticsService grava colunas de audit_log em analytics_events e consulta colunas inexistentes

- **Fonte:** `src/services/analyticsService.ts:7-24` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - trackEvent continua sempre falhando (colunas erradas)
  - getMetrics continua sempre lançando erro (colunas erradas)
  - Continua código morto, sem nenhum chamador real
- **Evidência no HEAD:**
  - src/services/analyticsService.ts:7-11 — insert ainda com {action, metadata, entity_type} via cast 'analytics_events' as 'audit_log' e 'as any', colunas que não existem
  - src/services/analyticsService.ts:20-23 — getMetrics ainda filtra event_name e created_at
  - supabase/migrations/20260521103249_ac506458-f9b6-4a80-b501-91b5d21a6c4c.sql:16-24 — analytics_events continua só com id, user_id, session_id, event, properties, user_agent, timestamp; nenhum ALTER TABLE depois (grep 'analytics_events' em todas as migrations não mostra ALTER ADD COLUMN)

### M9. check-permission consulta coluna inexistente user_roles.permissions e não autentica o chamador

- **Fonte:** `supabase/functions/check-permission/index.ts:16-29` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Query continua em coluna inexistente -> allowed sempre false
  - Erro da query continua engolido
  - Não valida JWT do chamador
  - Sem withLogging e sem chamador (código morto)
- **Evidência no HEAD:**
  - supabase/functions/check-permission/index.ts:21-24 — ainda .from('user_roles').select('permissions'); error não desestruturado
  - supabase/migrations/20251216141003_...sql:17-23 — CREATE TABLE user_roles só com id, user_id, role, created_at; nenhuma migration dá ALTER TABLE user_roles ADD COLUMN permissions (confirmado também em 20260531125120 e 20261122141000, que só tocam RLS/tenant_id)
  - check-permission/index.ts:17-20 — ainda cria client com SERVICE_ROLE_KEY e nunca lê o header Authorization

### M10. scheduler-cleanup, scheduler-daily-tasks, scheduler-reports e scheduler-sync são stubs de eco

- **Fonte:** `ESTADO_ATUAL.md:92-96,280-281; supabase/functions/scheduler-daily-tasks/index.ts:10-23` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma lógica de limpeza/tarefa diária/relatório/sincronização
  - Sem chamador e sem cron.schedule nas migrations (confirmado na lista de cron do HEAD)
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/scheduler-cleanup/index.ts, scheduler-daily-tasks/index.ts, scheduler-reports/index.ts, scheduler-sync/index.ts (lidos inteiros, 29 linhas cada) — corpo idêntico ao antigo, só muda o literal 'function'
  - base_fatos_head.md:164 lista as 4 em 'sem chamador (206)'
  - grep -n withLogging nos 4 arquivos -> vazio; client service_role criado e nunca usado em todos

### M11. /admin/configuracoes: botão Salvar só exibe toast, nada é persistido

- **Fonte:** `src/pages/admin/SettingsPage.tsx:13-18,149` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Abas notificacoes/seguranca sem funcionalidade real
  - Botoes Zona de Perigo sem acao, apenas disabled
- **Evidência no HEAD:**
  - src/pages/admin/SettingsPage.tsx:45-64 agora carrega de supabase.from('system_settings').select('value') no useEffect, com loading (Loader2) e fallback silencioso
  - src/pages/admin/SettingsPage.tsx:66-90 handleSave agora faz upsert real em system_settings e trata erro (inclusive 'does not exist'/42P01) com toast distinto
  - supabase/migrations/20261123080000_WMS_system_settings.sql:4-42 — CREATE TABLE system_settings + ENABLE RLS + políticas + GRANT (tabela real existe)

### M12. /automacoes: workflows sem persistência nem agendamento, 2 de 4 só por execução manual

- **Fonte:** `src/pages/Automacoes.tsx:77-83,94,130,168` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ativar/desativar ainda se perde no reload (sem persistência)
  - aprovacao_movimentacao e resumo_diario continuam sem executar nada real
  - Nenhum agendamento (cron/edge)
  - Consultas de produtos/estoque_posicao continuam sem .limit(500) e sem checar error
  - Notificação ainda vai só para quem clicou
  - Botão Executar ainda roda mesmo com workflow desativado
- **Evidência no HEAD:**
  - src/pages/Automacoes.tsx:77 useState(defaultWorkflows) — continua só em memória, sem supabase/localStorage (grep confirma ausência)
  - src/pages/Automacoes.tsx:130-165 alerta_estoque_baixo continua sem checar error das consultas a 'produtos' e 'estoque_posicao' (desestrutura só {data})
  - grep -n '\.limit(' src/pages/Automacoes.tsx -> vazio — consultas de produtos/estoque_posicao continuam sem .limit(500)

### M13. /configuracoes persiste preferências só no localStorage

- **Fonte:** `src/config/menu.ts:37; src/pages/Configuracoes.tsx:55,71` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Não persiste em profiles/banco; preferências não acompanham o usuário entre dispositivos
  - Idioma, formatoData, paginacaoPadrao e exibirValores continuam sem efeito (não chamam i18n.changeLanguage)
  - Nome padrão 'Operador' continua fixo
  - Salvamento com delay simulado
- **Evidência no HEAD:**
  - src/pages/Configuracoes.tsx:55,71 — ainda localStorage.getItem/setItem('app-configuracoes'), sem import de supabase no arquivo nem nos cards (grep supabase vazio)
  - src/pages/Configuracoes.tsx:68-80 handleSalvar ainda tem setTimeout(500ms) simulado antes de confirmar salvo
  - src/pages/Configuracoes.tsx:37 configPadrao.preferencias.nome ainda fixo em 'Operador', não vem do perfil

### M14. /produtividade: série do gráfico gerada com ruído Math.random

- **Fonte:** `src/pages/Produtividade.tsx:52-53` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Distribuicao e media igual por rotulo, nao agregacao real por dia
  - Periodo 'mes' mostra so 7 pontos em vez de 30 dias
- **Evidência no HEAD:**
  - src/pages/Produtividade.tsx:43-56 — dadosEvolucao agora só faz Math.round(metricasGerais.totalTriagens/tarefas / labels.length); nenhum Math.random no arquivo (grep 'Math.random' => 0 ocorrências)
  - src/pages/Produtividade.tsx:50 — comentário 'Distribui a média real do período por dia (sem inventar variação)'
  - src/pages/Produtividade.tsx:48 — período 'mes' ainda limita a Math.min(dias,7) pontos 'Dia N': lacuna de rótulos genéricos permanece

### M15. 115 edge functions são stubs: 107 ecoam o payload e 8 devolvem {ok:true}

- **Fonte:** `ESTADO_ATUAL.md:208-214; supabase/functions/nfe-cancel/index.ts:17-23; supabase/functions/integration-erp/index.ts:11-13` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Dezenas de edge functions continuam sem lógica real (contagem exata depende de metodologia de grep, confirmado variar entre 88-120 em diferentes buscas)
  - safety-stock perdeu até o chamador fraco que tinha
  - dashboard-stats/abc-analysis continuam sem invocação real, só nome de queryKey
  - nfe-cancel e integration-erp continuam sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/notification-email/index.ts (HEAD atual) saiu da lista de stubs {ok:true}: agora valida com Zod (NotificationEmailSchema), exige sessão (exigirSessao), chama a API real do Resend (fetch https://api.resend.com/emails) e trata erro — não é mais stub
  - grep -l 'ok: *true, *fn: _"' supabase/functions/_/index.ts agora retorna só 7 (integration-accounting, integration-ecommerce, integration-erp, integration-marketplace, notification-push, notification-sms, notification-whatsapp) — antes eram 8 com notification-email incluído
  - src/features/*/hooks/useSafetyStock.ts (hardcode de demanda=10) não existe mais; git log -- '_useSafetyStock_' mostra remoção em beb469c 'fix: apaga hooks simulados, remove leitura falsa da balanca e usa a fila real de armazenagem (E-161) (#235)'

### M16. 400+ testes de lib (RLS, telemetria, utilitários) e suíte Vitest em src/tests/

- **Fonte:** `src/docs/REPORTE_AUDITORIA_ENTERPRISE.md:62,87` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança media
- **O que falta:**
  - src/tests/ continua não existindo
  - Teste de RLS continua mockando supabase, não testa RLS real
  - Thresholds continuam divergentes de AGENTS.md
  - Total de testes de lib está em dezenas (53-54), não 400+
- **Evidência no HEAD:**
  - ls src/lib/**tests**/ agora tem 10 arquivos (cache-unico, codigoOnda, create-lot-tabela-real, edges-tabelas-existentes, exigirLinhaAfetada, export, filaArmazenagem, fornecedorScore, seo-canonico, seo-pwa .test.ts) com 54 chamadas it(/test( — antes era 1 arquivo só (exigirLinhaAfetada.test.ts)
  - ls src/tests -> 'No such file or directory' no HEAD atual (ainda não existe)
  - src/pages/categories/**tests**/CategoriesPage.rls.test.tsx:8 'vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }))' — continua mockando o supabase, não testando RLS real do banco

### M17. 52 edge functions quebradas (tabela ou RPC inexistente)

- **Fonte:** `docs/estado/EVIDENCIAS.md:127-130` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Contagem exata de funções quebradas não re-verificada integralmente (amostragem confirma o padrão, não o total)
  - wave-planning e wave-release (idx 771/772) confirmados entre as funções ainda quebradas
- **Evidência no HEAD:**
  - O exemplo confirmado antigo (check-reorder/index.ts:17 RPC get_reorder_point) agora EXISTE: supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:57 'CREATE OR REPLACE FUNCTION public.get_reorder_point' com GRANT (linha 103)
  - Varredura própria no HEAD (regex .from("<literal>") contra as 101 tabelas de supabase/migrations): 28 arquivos index.ts com tabela fora da lista (ex.: wave-planning→picking_waves, wave-release→pick_lists/pick_list_items/picking_waves, create-sales-order→sales_orders, picking-confirm→pick_lists/pick_list_items), contra a estimativa antiga de ~49-52
  - Varredura de .rpc("<literal>") contra as funções SQL do HEAD: 2 ocorrências (cron-weekly→recalculate_weekly_stats, picking-confirm→decrease_location_stock), ambas em arquivos já contados

### M18. AGV sem dados: agv_devices, agv_missions

- **Fonte:** `docs/estado/EVIDENCIAS.md:36` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem UI, rota ou menu para AGV e sem chamador real de agv-dispatch
  - Volume de dados em produção continua NÃO VERIFICÁVEL estaticamente
- **Evidência no HEAD:**
  - supabase/migrations/20260723153520_cbc1631c-2a8f-43fe-832b-18563a710c15.sql ainda cria agv_devices/agv_missions com GRANT/RLS/POLICY (tabelas continuam íntegras)
  - grep -rln 'agv-dispatch\|agv_devices\|agv_missions' src/ = só src/integrations/supabase/types.ts (gerado) — sem UI, rota ou menu
  - grep -rni agv src/config/menu.ts src/App.tsx src/routes/*.tsx = 0 ocorrências

### M19. Anexo técnico: 300+ componentes atômicos em src/components/ui e lógica de dados em src/lib com zustand

- **Fonte:** `src/docs/REPORTE_AUDITORIA_ENTERPRISE.md:85-86` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - zustand continua sem nenhum import real
  - Contagem de componentes de UI continua muito abaixo de 300+
- **Evidência no HEAD:**
  - package.json:176 '"zustand": "^5.0.15"' continua declarado
  - grep -rn 'from ['\''\"]zustand' src -> 0 ocorrências no HEAD atual (continua dependência morta)
  - ls src/components/ui \| wc -l = 81 (antes 82) — longe dos 300+ declarados

### M20. Apenas 18 de 248 edge functions com chamador

- **Fonte:** `docs/estado/EVIDENCIAS.md:93-108` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Mesmo com a melhora, a maioria das 247 funções (206) continua sem qualquer chamador no repo
  - Pequena imprecisão de citação: useDivergencias.ts:173 é invoke literal (já contado), não chamador dinâmico extra; o fetch dinâmico de SimulationPage.tsx está na linha 70, não 65
- **Evidência no HEAD:**
  - base_fatos_head.md linha 164: 'total 247 \| sem chamador (206)' → 41/247 têm algum chamador (era 18/248 na auditoria antiga)
  - Seção '## Edge functions: ... chamadores' do índice regerado lista 44 entradas com algum tipo de chamador (src/outras_edges/migrations/e2e/ci_config), 26 delas com chamador em src/ (contra invoke literal simples de 7 funções: ScannerOCR, useDesafiosDiarios, useWebAuthn x4, RelatoriosAgendados)
  - src/hooks/useDivergencias.ts:173 e src/pages/admin/SimulationPage.tsx:65 continuam sendo chamadores dinâmicos (fetch/invoke por variável), fora da contagem literal

### M21. Cadastros básicos: /categorias, /clientes, /armazens (CRUD) e /seriais (só leitura)

- **Fonte:** `sidebarNavData.ts:92-95; CustomersPage.tsx:41-88; WarehousesPage.tsx:39-62; SerialsPage.tsx` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem .limit(500) nas 4 listagens
  - Migration de cadastros sem GRANT explicito
  - register-serial continua edge sem chamador
  - RLS real em producao (pg_policies): NAO VERIFICADO (sem acesso a producao)
- **Evidência no HEAD:**
  - src/pages/categories/CategoriesPage.tsx:99,312 — agora lê isError e renderiza ErrorState
  - src/pages/customers/CustomersPage.tsx:72-77 e uso de isError — idem
  - src/pages/serials/SerialsPage.tsx:35-39 — idem, com ErrorState

### M22. Convenção 'componente ≤ 150 linhas' violada por 166 de 657 .tsx

- **Fonte:** `CONTRIBUTING.md:43; .claude/skills/estoki-v2/SKILL.md:27` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum gate de lint/CI aplica a convencao de 150 linhas
  - Numero (187 vs 188, diferenca de contagem minima) e proporcao de arquivos acima de 150 linhas confirmadamente maior que a auditoria anterior (166/657)
- **Evidência no HEAD:**
  - find src/components src/pages src/features -name '*.tsx' \| wc -l => 652 (era 657); dos quais 188 passam de 150 linhas (era 166) — tanto em número absoluto quanto em proporção (28.8% vs 25.3%) a violação aumentou
  - eslint.config.js — grep 'max-lines' => 0 ocorrências, continua sem regra de lint
  - Novo pior caso: src/components/ui/sidebar.tsx com 734 linhas, src/features/quality/pages/TriagemPage.tsx 702, src/features/quality/pages/FormularioTriagem.tsx 692, src/pages/Romaneios.tsx 668 — todos maiores que o antigo pior caso DashboardTriador.tsx (661, que continua inalterado)

### M23. Convenção 'sem any' violada: 258 ocorrências de 'as any'/': any' fora de testes

- **Fonte:** `CONTRIBUTING.md:40; .claude/skills/estoki-v2/SKILL.md:24` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Regra continua so 'warn', lint sem --max-warnings: nada barra novas ocorrencias de any
  - Contagem de 'as any'/': any' confirmada em alta (258 para 264)
- **Evidência no HEAD:**
  - grep -rn -E '\bas any\b\|: any\b' src --include=_.ts --include=_.tsx \| grep -v **tests** \| grep -v '.test\.\|.spec\.' \| wc -l => 264 (era 258)
  - eslint.config.js:30 — '@typescript-eslint/no-explicit-any': 'warn' continua warn, não error
  - package.json:10 — 'lint': 'eslint .' continua sem --max-warnings

### M24. Convenção 'só token semântico' violada: 787 classes de cor fixa da paleta Tailwind

- **Fonte:** `CONTRIBUTING.md:41-42; .claude/skills/estoki-v2/SKILL.md:25-26` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Convenção continua sem aplicação (nenhum plugin/regra de Tailwind no eslint)
  - Cores arbitrárias (bg-[#...]) continuam no mesmo componente
- **Evidência no HEAD:**
  - grep -rn -E '\b(bg\|text\|border)-(red\|blue\|green\|yellow\|gray\|white\|black\|orange\|purple\|amber\|emerald\|slate)(-[0-9]{2,3})?\b' src --include=*.tsx \| wc -l => 788 (era 787, praticamente igual)
  - src/features/inventory/components/EstoqueMapaTab.tsx:334,338,342,346 — ainda 4 ocorrências de bg-[#...] (linhas deslocadas de 332/336/340/344, mesmo conteúdo)
  - eslint.config.js — grep 'tailwind' => 0 ocorrências, continua sem lint de classes

### M25. Dashboard do Triador /triador (gamificação + eventos_triagem)

- **Fonte:** `src/features/quality/pages/DashboardTriador.tsx:55-109` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem entrada de menu/link
  - Breadcrumb ainda não bate com o segmento real da rota
  - Leituras de eventos_triagem ainda ignoram error
  - Componente ainda com 661 linhas
  - Edge gerar-desafios-diarios ainda sem Zod/withLogging
  - Rota ainda sem restrição de papel
- **Evidência no HEAD:**
  - grep 'triador' em sidebarNavData.ts e config/menu.ts => 0 ocorrências: continua sem entrada de menu
  - Breadcrumbs.tsx:31 — mapeia 'dashboard-triador', não 'triador' (rota real), igual ao achado antigo
  - src/features/quality/pages/DashboardTriador.tsx:94-103,105-115 — loadRecentActivity e loadTriagensHoje continuam destruturando só {data}/{count}, ignorando error

### M26. Edge Functions Deno (245/248)

- **Fonte:** `README.md:11,32 \| README_PT.md:11,32` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Número do README continua desatualizado (245 vs 247 real)
  - withLogging ainda em só 2/247
  - Afirmação de Zod '212/212' continua superestimando (muitas usam schema genérico)
- **Evidência no HEAD:**
  - ls supabase/functions/*/index.ts \| wc -l = 247 (README.md:11 ainda diz 245 — número continua desatualizado, só mudou a divergência de 248→245 para 247→245)
  - grep -l withLogging supabase/functions/*/index.ts = 2 de 247
  - README.md:33 ainda afirma '212/212 Edge Functions' com Zod; grep -rl GenericPayloadSchema supabase/functions/*/index.ts = 78 funções usando validação genérica (não schema específico)

### M27. Enterprise features

- **Fonte:** `docs/ROADMAP.md:39` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - SSO/SAML continua inexistente; auth-social-login é stub
  - Hub.tsx segue afirmando informação falsa ao usuário
  - Nada de SLA/multi-tenant enterprise encontrado
- **Evidência no HEAD:**
  - supabase/functions/auth-social-login/index.ts:9-28 continua só ecoando o payload validado ({success, function, timestamp, ...v.data}), sem OAuth/SSO real
  - src/pages/Hub.tsx:164 ainda exibe hardcode "SSO Ativo"
  - src/routes/adminRoutes.tsx:8,87-92 rota admin/roles carrega RolesPage (RBAC) — segue existindo, não é SSO

### M28. Enums de tarefa: status e tipo

- **Fonte:** `docs/agentes/regras-dominio.md:21-22` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Divergência front x banco em state-machines.ts continua
  - Sem GRANT explícito para tarefas nas migrations (não re-conferido linha a linha, mas não encontrado)
- **Evidência no HEAD:**
  - supabase/migrations/20251216160741_32595229-5a1f-47ac-b397-6f6efefc149e.sql:5 CREATE TYPE status_tarefa ('pendente','atribuida','em_andamento','concluida','bloqueada'); :8 CREATE TYPE tipo_tarefa; :33 CREATE TABLE tarefas; :75 ENABLE RLS; :86,89 POLICY
  - src/lib/state-machines.ts:31,33-35,39-42 ainda usa 'cancelada' e 'atrasada', que não existem no enum status_tarefa (divergência front x banco persiste)
  - src/hooks/useTarefas.ts:15,18,28,41 .from("tarefas"); src/config/menu.ts:32 entrada /tarefas

### M29. Gestão de pedidos /pedidos via orderService sobre orders/order_items

- **Fonte:** `sidebarNavData.ts:150; OrdersPage.tsx:13-48; orderService.ts:18,89` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - order_items sem policy de INSERT: insert de itens pelo orderService.create (chamado pela UI) seria bloqueado pelo RLS em producao
  - Confirmacao definitiva exigiria ler pg_policies em producao (fora do escopo desta verificacao, que e estatica)
- **Evidência no HEAD:**
  - src/pages/orders/OrdersPage.tsx:215-232 — agora tem PageLoader/ErrorState/EmptyState completos
  - src/pages/orders/OrdersPage.tsx:210-212,292-304 — 'Novo Pedido' e 'Gerenciar' têm onClick/Link reais; :253 onMoveItem={aoMover} é passado ao KanbanBoard
  - src/services/orderService.ts:14-50 — getAll agora usa count:'exact' e calcula totalPages real; chamado por OrdersPage.tsx:100-106

### M30. Import/Export /import-export: importação CSV client-side por template e exportação até 5000 linhas

- **Fonte:** `src/components/ImportExport/ImportSection.tsx:61-103; src/components/ImportExport/ExportSection.tsx:20` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Exportação ainda limit(5000) sem paginação
  - Inserção ainda linha a linha com 'as any', sem transação nem Zod
  - Rota ainda sem restrição de papel
  - Edges import-csv/import-products ainda sem chamador
- **Evidência no HEAD:**
  - src/components/ImportExport/ExportSection.tsx:20 — '(supabase as any).from(template.table).select("*").limit(5000)' inalterado
  - src/components/ImportExport/ImportSection.tsx:46,100 — 'row as any' e '(supabase.from(template.table as any) as any).insert(insertData)' inalterados, insert ainda linha a linha sem transação/Zod
  - src/routes/featureRoutes.tsx:199 — rota 'import-export' continua sem ProtectedRoute/allowedRoles (só login via AppLayout)

### M31. Kanban logístico /kanban de lotes com atualização realtime

- **Fonte:** `sidebarNavData.ts:81; KanbanPipeline.tsx:10-12; useKanbanData.ts:18-45` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 3 colunas (Armazenado, Em Separacao, Expedido) nunca recebem lotes pois os status nao existem no enum
  - Lotes em 'quarentena' continuam sem coluna dedicada
  - lotes fora da publicacao supabase_realtime (fallback refetchInterval 30s)
  - Texto 'Nenhum lote' continua hardcoded
- **Evidência no HEAD:**
  - src/components/kanban/useKanbanData.ts:11-32 — agora expõe e usa isError (antes não tratado); KanbanPipeline.tsx:14-23 consome isError e usa ErrorState
  - src/components/kanban/constants.ts — colunas 'armazenado','separacao','expedido' continuam mapeando status ('armazenado','em_separacao','expedido','entregue') que não existem no enum
  - supabase/migrations/20251220131737_...sql:2 e 20260513191848_...sql:2 — enum status_recebimento = aguardando, em_transito, recebido, em_conferencia, conferido, divergencia, cancelado, quarentena — sem armazenado/em_separacao/expedido/entregue

### M32. Logs de auditoria imutáveis em admin/auditoria

- **Fonte:** `src/docs/REPORTE_AUDITORIA_ENTERPRISE.md:78` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - A policy aberta original de INSERT em audit_log (WITH CHECK true, sem TO) nunca foi derrubada pelo nome exato; qualquer papel com GRANT de INSERT ainda pode gravar log falso
  - Estado real de pg_policies em produção continua NÃO VERIFICADO (arquivos de migration não provam o que está aplicado)
- **Evidência no HEAD:**
  - supabase/migrations/20251230000001_create_audit_log_table.sql:40-42 'CREATE POLICY "System can insert audit_log" ON audit_log FOR INSERT WITH CHECK (true);' sem cláusula TO — continua existindo, sem DROP pelo nome exato
  - grep -rn 'DROP POLICY.*[Aa]udit' em todas as migrations: só aparecem DROPs de nomes diferentes ('System can insert audit logs' com 's' e espaço, 'Sistema pode inserir logs', etc.) — nenhum corresponde exatamente a 'System can insert audit_log' (singular, sem espaço)
  - supabase/migrations/20260619183230_f9687bf2-124a-4e6c-b216-4c8b5bf9eef2.sql:5 adiciona CREATE POLICY "Only service role can insert audit logs" ... TO service_role WITH CHECK (true) — é aditiva (RLS usa OR entre policies), não substitui a policy aberta de 20251230000001

### M33. Navegação em duas fontes: src/config/menu.ts (16 itens) e sidebarNavData.ts (72 caminhos)

- **Fonte:** `src/config/menu.ts:36-38; src/components/layout/sidebar/sidebarNavData.ts:81-164` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - menu.ts e SimpleSidebar.tsx continuam codigo morto, divergente da sidebar real usada pelo app
  - Script de inventario continua lendo a fonte errada (menu.ts)
- **Evidência no HEAD:**
  - wc -l src/pages/admin/IntegrationsPage.tsx => 231 linhas com CatalogoMestreCard e config real por integração (sap/totvs/amazon/...) — já não é mais placeholder de 15 linhas
  - src/components/layout/SimpleSidebar.tsx e src/config/menu.ts continuam existindo; grep 'config/menu' em src => só SimpleSidebar.tsx importa; grep 'SimpleSidebar' em src => só src/components/layout/index.ts reexporta; nenhum arquivo importa o barrel '@/components/layout' diretamente — continuam código morto
  - scripts/inventario/gerar-rotas.mjs:7,215-217,262 — continua lendo src/config/menu.ts (fonte morta) em vez de sidebarNavData.ts

### M34. Ocorrências

- **Fonte:** `README.md:25 \| README_PT.md:25` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - OcorrenciasTab continua sem tratar erro de query (sem isError)
  - Continua sem GRANT explícito para ocorrencias_perda (efeito real em produção NÃO VERIFICADO)
  - Tabela 'ocorrencias' (nome citado no README) continua não existindo — só ocorrencias_perda
- **Evidência no HEAD:**
  - src/components/governanca/OcorrenciasTab.tsx:169,277 só tratam isLoading/vazio; grep isError no arquivo = 0 ocorrências — sem estado de erro
  - supabase/migrations/20260317202521_922d6054-37f3-476c-b141-40fe9b09645c.sql:60 'CREATE TABLE public.ocorrencias_perda' — tabela continua chamada ocorrencias_perda, não 'ocorrencias'
  - grep GRANT ocorrencias_perda em supabase/migrations/*.sql = 0 ocorrências (ainda sem GRANT explícito)

### M35. Outras tabelas vazias: alertas_config, comprovantes_entrega, inventario_config, produtividade_operador, recuperacao_materiais, regras_ponto_pedido, saved_filters, setores_checkpoint

- **Fonte:** `docs/estado/EVIDENCIAS.md:36-42` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - produtividade_operador e regras_ponto_pedido continuam sem nenhum consumidor em src/ ou supabase/functions/
  - saved_filters ainda usa cast 'as any' e schema duplicado em 3 migrations
  - Contagem de linhas em produção continua não verificável estaticamente
- **Evidência no HEAD:**
  - src/pages/AlertasInteligentes.tsx:93-107 lê/grava alertas_config; supabase/migrations/20261130120000_UI_alertas_config_edicao.sql:5 GRANT SELECT,INSERT,UPDATE ON public.alertas_config
  - src/features/shipping/services/shippingService.ts:30 .from('comprovantes_entrega')
  - src/hooks/useInventarioConfig.ts:70-100 e src/hooks/useInventarioCiclico/index.ts:22 usam inventario_config

### M36. Relatórios agendados (/relatorios-agendados): 'Enviar agora' manda payload incompatível e mesmo assim marca como enviado

- **Fonte:** `src/pages/RelatoriosAgendados.tsx:106-125; supabase/functions/send-email-alert/index.ts:11-29` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Payload de handleEnviarAgora ainda incompatível com o schema de send-email-alert (falta 'to')
  - handleEnviarAgora não lê o error do invoke e marca ultimo_envio mesmo em falha
  - toggleAtivo continua ignorando erro do update
- **Evidência no HEAD:**
  - src/pages/RelatoriosAgendados.tsx:111-120 handleDelete agora desestrutura { error } e mostra toast.error se falhar, só confirma sucesso quando não há erro (gap antigo corrigido)
  - src/pages/RelatoriosAgendados.tsx:122-141 handleEnviarAgora ainda faz 'await supabase.functions.invoke(...)' sem desestruturar { error } — invoke não lança em erro HTTP, então ultimo_envio é gravado e toast de sucesso aparece mesmo se send-email-alert devolver 400/401
  - src/pages/RelatoriosAgendados.tsx:124-130 — body ainda é {type, reportType, recipients, reportName}, sem 'to'; supabase/functions/send-email-alert/index.ts:12-17 exige 'to' obrigatório -> continua incompatível

### M37. Score de fornecedores: /fornecedores (useFornecedores) e /fornecedores-avancado (recálculo client-side em fornecedor_scores)

- **Fonte:** `src/hooks/useFornecedores.ts:56-65; src/pages/FornecedoresAvancado.tsx:44,60-111,157` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem cron/RPC: recalculo so por clique manual em FornecedoresAvancado
  - Migration de fornecedor_scores sem GRANT explicito
  - Limite de 2000 ainda acima da convencao .limit(500) do projeto
- **Evidência no HEAD:**
  - src/services/fornecedorScoreService.ts:187-213 — recalcularFornecedorScores agora checa o erro do upsert, acumula falhas[] e FornecedoresAvancado.tsx:51-66 só mostra toast.success quando falhas.length===0 (antes sempre mostrava sucesso)
  - src/services/fornecedorScoreService.ts:118,196-205 — ultima_entrega agora vem de metrica.ultimaEntrega (data real do último lote.data_recebimento), não mais new Date()
  - src/hooks/useFornecedores.ts:1-13 e src/services/fornecedorScoreService.ts:66-150 — as duas telas agora compartilham a mesma função calcularMetricasPorFornecedor/fetchFornecedorScores (antes calculavam de forma diferente)

### M38. Stripe: create-subscription (Checkout) real, stripe-webhook stub sem verificação de assinatura

- **Fonte:** `supabase/functions/create-subscription/index.ts:17-24; supabase/functions/stripe-webhook/index.ts:10-23` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Webhook não verifica assinatura, não trata eventos e não persiste assinatura/pagamento
  - verify_jwt padrão (true) continua sem exceção no config.toml para stripe-webhook
  - req.json() ainda descarta o corpo cru necessário ao constructEvent
  - Sem chamador no front (sem tela de checkout) nas 3 funções
  - create-subscription/create-payment-intent não conferem o usuário autenticado
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/create-subscription/index.ts:17-24 continua chamando stripe.checkout.sessions.create sem checar usuário autenticado
  - supabase/functions/stripe-webhook/index.ts:10-25 continua recebendo req.json() (perde corpo cru) e só ecoa GenericPayloadSchema, sem constructEvent
  - grep -rn 'constructEvent\|stripe-signature' supabase/functions -> vazio

### M39. TODO resolvido: remote config de featureFlags via Supabase

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:153` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma feature real do app lê featureFlags.isEnabled()/getValue(): o serviço remoto só é usado pela tela admin para reload()/setFlag() após editar
  - useFeatureFlag.ts e config/feature-flags.tsx continuam desconectados do Supabase — e, mais grave, nenhum dos dois mecanismos de flag (novo ou antigo) tem qualquer import real fora de si mesmos/admin, ambos efetivamente código morto para o app
- **Evidência no HEAD:**
  - src/lib/featureFlags.ts existe e agora É importado: src/pages/admin/FeatureFlagsPage.tsx:9 'import { featureFlags } from "@/lib/featureFlags"', usado em :58 (featureFlags.reload()) e :68 (featureFlags.setFlag)
  - src/lib/featureFlags.ts:36-38 init() chama loadFromRemote() lendo supabase.from('feature_flags'); o módulo roda featureFlags.init() no load (linha final do arquivo) — não é mais código morto
  - Porém src/hooks/useFeatureFlag.ts:2 continua lendo um objeto local vazio 'flags={}' (sem Supabase) e src/config/feature-flags.tsx (env-based, sem Supabase) continua sendo o hook usado pelas features reais — grep 'featureFlags.(isEnabled\|getAll\|getValue\|subscribe)' em src/: zero resultados fora do próprio arquivo

### M40. Variável de ambiente VITE_SUPABASE_PROJECT_ID

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:1075` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Variável declarada mas não lida em nenhum código do app
- **Evidência no HEAD:**
  - .env.example:6 VITE_SUPABASE_PROJECT_ID="" ainda declarada
  - grep -rn "VITE_SUPABASE_PROJECT_ID" src/ vite.config.ts — sem nenhum resultado, continua não consumida pelo front

### M41. ai-sentiment é análise por léxico de palavras, sem modelo de IA

- **Fonte:** `supabase/functions/ai-sentiment/index.ts:7-40` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum modelo de IA/LLM
  - Sem chamador (código morto)
  - Sem withLogging
  - Heurística de negação e includes() por substring continuam causando falsos positivos
  - language ignorado; erro interno devolve 400
- **Evidência no HEAD:**
  - supabase/functions/ai-sentiment/index.ts:1-126 (lido inteiro) é byte-a-byte igual ao relatado: listas positiveWords/negativeWords fixas (13-50), includes() por substring (78,82), negações invertendo escore a cada ocorrência (88-96), language lido e não usado (66), erro devolve 400 (121-124)
  - grep -n 'OPENAI\|LOVABLE\|fetch(' supabase/functions/ai-sentiment -> vazio; sem Deno.env.get
  - grep -rln ai-sentiment src/ supabase/functions/*/index.ts -> vazio

### M42. nfe-validate: validação local do dígito verificador da chave de acesso sobre nfe_documents, sem chamador

- **Fonte:** `supabase/functions/nfe-validate/index.ts:20-52` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem chamador no repo
  - Continua sem consulta de situação na SEFAZ
  - Continua sem withLogging
  - Campos access_key/nfe_id usados sem passar pela validação Zod aplicada
  - Update grava colunas (validation_status, validated_at) que não existem em nenhuma migration nem nos types — falha em silêncio (erro não lido)
- **Evidência no HEAD:**
  - supabase/functions/nfe-validate/index.ts (lido integralmente no HEAD) mantém a mesma lógica: regex /^\d{44}$/, cálculo do DV módulo 11 com pesos 4..2, select em nfe_documents por id, update de validation_status/validated_at
  - O código desestrutura access_key e nfe_id do payload cru (const { access_key, nfe_id } = __raw) após validar com NfeActionSchema (campos chave/nfeId), então os campos usados de fato não passam pela validação Zod
  - grep -rn 'validation_status\|validated_at' em supabase/migrations/*.sql e src/integrations/supabase/types.ts -> 0 ocorrências; colunas continuam não existindo em nenhuma migration nem nos types gerados

### M43. send-email-alert envia via Resend com remetente de sandbox onboarding@resend.dev

- **Fonte:** `supabase/functions/send-email-alert/index.ts:11-50` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Remetente de sandbox do Resend continua
  - Sem withLogging
  - 'tipo' interpolado no HTML sem escape
  - Único chamador (RelatoriosAgendados) envia payload incompatível com o schema (ver item 1082)
- **Evidência no HEAD:**
  - supabase/functions/send-email-alert/index.ts:21-22 agora chama exigirSessao(req) e devolve 401 sem sessão (antes era relay aberto só com GenericPayloadSchema)
  - supabase/functions/_shared/auth.ts:45-52 — exigirSessao exige usuário autenticado real ou chamada interna
  - supabase/functions/send-email-alert/index.ts:49 — ainda from: 'ESTOKI WMS <onboarding@resend.dev>' (domínio de sandbox)

### M44. Autoscaling Supabase

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:99` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Depende do painel/plano do projeto Supabase Cloud; não fica no repo — continua NÃO VERIFICÁVEL estaticamente
- **Evidência no HEAD:**
  - supabase/config.toml continua só definindo o projeto (ookjbflsnoefnsixrspc), sem nenhuma configuração de plano/compute/autoscaling

### M45. Barreiras do plugin project-guard (Hermes) declaradas sem código no repo

- **Fonte:** `.hermes.md:16-24` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Continua sem nenhum código/config/teste do plugin no repo para confirmar estaticamente o bloqueio
- **Evidência no HEAD:**
  - .hermes.md existe (1755 bytes, mtime 20/11), mesmo conteúdo de barreiras citado no achado antigo
  - grep -rl -E 'project-guard\|PROJECT_GUARD' . (excluindo node_modules/.git) => só ./.hermes.md, igual ao achado antigo
