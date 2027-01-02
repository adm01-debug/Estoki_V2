# Contexto do projeto para agentes de IA

GERADO AUTOMATICAMENTE por scripts/ai-context/gerar.mjs — não editar à mão; será sobrescrito.
Publicado em `docs/contexto/codigo/` na branch `contexto` (gerada por workflow, nunca abra PR dela) a cada push em `main` e a cada 10 minutos; índice único das três fontes em `docs/contexto/00-INDEX.md`. Gere local com `node scripts/ai-context/gerar.mjs`. Commit-base: `9926ae5ad6ae24235fa7609b8d72bc95991916b2` (2027-01-02T09:32:07-03:00).

## Como usar (leia antes de planejar ou executar qualquer tarefa)
1. **Tela/rota/menu** → `rotas.json` (url/vista/menu → arquivo → hooks → tabelas → edges; `rotas_http_backend` para APIs) e `modulos.json` (módulo inteiro + dependências entre módulos).
2. **Hook/serviço/lógica** → `hooks.json`, `logica.json` (quem usa, o que toca, se tem teste).
3. **Edge function / serverless** → `edge-functions.json` (verify_jwt, tabelas, env, quem chama, órfãs).
4. **Banco** → `banco.json` (colunas, RLS, policies, índices, FKs, triggers, cron jobs, buckets, drift migration×types, uso no código) — visão do código; para o banco vivo use o MCP.
5. **Antes de criar arquivo** → `convencoes.json` (onde ficam as coisas, nomenclatura, alias), `componentes.json` (nomes duplicados, órfãos), `grafo.json` (hubs, ciclos de import) e `grafo-graphify.json` (grafo por AST: comunidades, símbolos mais chamados, comunidade de cada arquivo).
6. **CI/scripts/deploy/env/integrações/permissões/flags** → `ferramentas.json` e `scripts.json`.
7. **Antes de abrir PR** → `testes.json` (o que tem e não tem teste, onde os testes ficam), `baseline.json` (alertas, TODOs, hotspots, últimos commits).
Os JSONs são grandes: filtre com `grep`/`jq` pelo caminho/arquivo/tabela da sua tarefa; não carregue tudo.

## Stack
- linguagens: TypeScript (1913), SQL (553), Markdown (335), JavaScript (91), JSON (73), YAML (24), Shell (11), CSS (6)
- linguagem_principal: TypeScript
- framework: React
- backend_http: n/d
- bundler: Vite
- roteador: react-router
- banco: Supabase
- testes: vitest, playwright
- ui: tailwind, radix/shadcn
- estado: react-query, zustand, jotai
- gerenciador_pacotes: bun
- node: 22
- python: n/d
- deploy: vercel, docker
- monorepo: n/d
- pastas_fonte: src

## Números
| item | qtd |
|---|---|
| arquivos_total | 3040 |
| arquivos_codigo | 2006 |
| linhas_codigo | 258101 |
| rotas | 107 |
| rotas_http_backend | 13 |
| vistas_por_id | 0 |
| itens_menu | 93 |
| modulos | 122 |
| componentes | 593 |
| hooks | 287 |
| edge_functions | 224 |
| tabelas | 160 |
| migrations | 483 |
| cron_jobs | 19 |
| testes | 443 |
| workflows | 22 |
| scripts | 79 |
| docs_md | 335 |

## Onde ficam as coisas
- telas: src/pages (82), src/features (17), src/components (2)
- componentes: src/components (392), src/pages (97), src/features (92)
- hooks: src/hooks (243), src/features (23), src/contexts (7)
- servicos_logica: src/lib (77), src/services (24), src/utils (11)
- testes: co-localizado (__tests__) (316), co-localizado (*.test) (75), outro (17)
- edge_functions: supabase/functions
- migrations: supabase/migrations
- scripts: scripts/ci (14), scripts/db-audit (12), scripts/diag (7)
- docs: docs (13), (raiz) (7)
- nomenclatura: {"componentes":"PascalCase (92%)","hooks":"use + PascalCase","servicos":"camelCase (95%)","edge_functions":"kebab-case (97%)","tabelas":"snake_case (83%)"}
- instruções para agentes no repo: AGENTS.md, CLAUDE.md

## Módulos (menu → domínio)
| módulo | itens de menu | telas/rotas | arquivos | hooks locais | edges | tabelas |
|---|---|---|---|---|---|---|
| components | 0 | 0 | 10 | 148 | 7 | 81 |
| components/a11y | 0 | 0 | 6 | 0 | 0 | 0 |
| components/admin | 0 | 0 | 8 | 6 | 0 | 0 |
| components/auth | 0 | 0 | 7 | 1 | 0 | 2 |
| components/charts | 0 | 0 | 23 | 0 | 0 | 0 |
| components/common | 0 | 1 | 40 | 35 | 1 | 13 |
| components/compras | 0 | 0 | 5 | 2 | 0 | 4 |
| components/conferencia | 0 | 0 | 6 | 2 | 0 | 1 |
| components/dashboard | 0 | 0 | 11 | 2 | 0 | 7 |
| components/data | 0 | 0 | 18 | 0 | 0 | 0 |
| components/display | 0 | 0 | 13 | 0 | 0 | 0 |
| components/divergencias | 0 | 0 | 5 | 0 | 0 | 0 |
| components/etiquetas | 0 | 0 | 5 | 1 | 0 | 0 |
| components/feedback | 0 | 0 | 8 | 0 | 0 | 0 |
| components/forms | 0 | 0 | 6 | 0 | 0 | 0 |
| components/fornecedores | 0 | 0 | 5 | 1 | 0 | 3 |
| components/gamificacao | 0 | 0 | 11 | 7 | 0 | 11 |
| components/governanca | 0 | 0 | 5 | 4 | 0 | 5 |
| components/ImportExport | 0 | 0 | 6 | 0 | 0 | 1 |
| components/inventario | 0 | 0 | 7 | 4 | 0 | 7 |
| components/kanban | 0 | 0 | 7 | 6 | 0 | 3 |
| components/layout | 1 | 1 | 30 | 148 | 7 | 81 |
| components/navigation | 0 | 0 | 6 | 0 | 0 | 0 |
| components/ocupacao | 0 | 0 | 6 | 1 | 0 | 4 |
| components/print | 0 | 0 | 6 | 0 | 0 | 0 |
| components/produtividade | 0 | 0 | 5 | 0 | 0 | 0 |
| components/produtos | 0 | 0 | 9 | 11 | 0 | 10 |
| components/rastreabilidade | 0 | 0 | 6 | 2 | 0 | 3 |
| components/security | 0 | 0 | 11 | 13 | 1 | 12 |
| components/tarefas | 0 | 0 | 6 | 0 | 0 | 0 |
| components/trocas | 0 | 0 | 8 | 2 | 0 | 2 |
| components/ui | 0 | 0 | 47 | 10 | 0 | 0 |
| components/wms | 0 | 0 | 12 | 0 | 0 | 0 |
| config | 0 | 0 | 7 | 3 | 1 | 1 |
| contexts | 0 | 0 | 7 | 13 | 1 | 8 |
| features/analytics | 4 | 4 | 17 | 148 | 7 | 81 |
| features/dashboard | 0 | 1 | 10 | 17 | 0 | 12 |
| features/inventory | 4 | 4 | 45 | 148 | 7 | 81 |
| features/multiWarehouse | 1 | 1 | 2 | 1 | 0 | 0 |
| features/picking | 1 | 2 | 8 | 148 | 7 | 81 |
| features/quality | 2 | 3 | 35 | 148 | 7 | 81 |
| features/receiving | 3 | 3 | 24 | 149 | 7 | 81 |
| features/shipping | 0 | 0 | 9 | 7 | 0 | 6 |
| features/tarefas | 0 | 1 | 3 | 2 | 0 | 0 |
| hooks | 0 | 0 | 242 | 253 | 7 | 81 |
| lib | 0 | 0 | 59 | 148 | 7 | 81 |
| lib/transitions | 0 | 0 | 5 | 0 | 0 | 0 |
| pages | 42 | 45 | 48 | 148 | 7 | 81 |
| pages/admin | 19 | 19 | 26 | 148 | 7 | 81 |
| pages/auth | 0 | 4 | 4 | 2 | 0 | 2 |
| pages/categories | 1 | 1 | 1 | 0 | 0 | 1 |
| pages/customers | 1 | 2 | 3 | 1 | 0 | 2 |
| pages/help | 1 | 1 | 1 | 148 | 7 | 81 |
| pages/inventory | 3 | 1 | 1 | 148 | 7 | 81 |
| pages/notifications | 1 | 1 | 1 | 148 | 7 | 81 |
| pages/orders | 1 | 2 | 8 | 149 | 7 | 81 |
| pages/profile | 1 | 1 | 2 | 148 | 7 | 81 |
| pages/putaway | 1 | 1 | 1 | 148 | 7 | 81 |
| pages/quality | 1 | 1 | 1 | 148 | 7 | 81 |
| pages/serials | 1 | 1 | 1 | 0 | 0 | 1 |
| pages/warehouses | 1 | 2 | 2 | 1 | 0 | 5 |
| plugins | 0 | 0 | 13 | 9 | 0 | 4 |
| routes | 0 | 0 | 5 | 150 | 7 | 81 |
| services | 0 | 0 | 24 | 0 | 0 | 25 |
| types | 0 | 0 | 26 | 2 | 0 | 2 |
| utils | 0 | 0 | 11 | 0 | 0 | 4 |

## Rotas (url → arquivo)
- `/` [tela] → src/components/layout/AppLayout.tsx
- `/` [tela] → src/features/dashboard/pages/DashboardPage.tsx
- `/*` [tela] → src/pages/NotFound.tsx
- `/2fa` [tela] → src/pages/TwoFactorAuth.tsx (protegida)
- `/admin` [redirect] → **ARQUIVO NÃO RESOLVIDO**
- `/admin/acesso-ip` [tela] → src/pages/admin/AcessoIpPage.tsx (protegida)
- `/admin/api` [tela] → src/pages/admin/ApiPortalPage.tsx (protegida)
- `/admin/auditoria` [tela] → src/pages/admin/AuditLogPage.tsx (protegida)
- `/admin/auditoria-critica` [tela] → src/pages/admin/AuditoriaCriticaPage.tsx (protegida)
- `/admin/automacoes` [tela] → src/pages/admin/AutomacoesPage.tsx (protegida)
- `/admin/backups` [tela] → src/pages/admin/BackupsPage.tsx (protegida)
- `/admin/chaves-360` [tela] → src/pages/ChavesIndicadores360.tsx (protegida)
- `/admin/circuit-breakers` [tela] → src/pages/admin/CircuitBreakersPage.tsx (protegida)
- `/admin/cobrancas` [tela] → src/pages/admin/CobrancasPage.tsx (protegida)
- `/admin/configuracoes` [tela] → src/pages/admin/SettingsPage.tsx (protegida)
- `/admin/eventos` [tela] → src/pages/admin/MalhaEventosPage.tsx (protegida)
- `/admin/funcionalidades` [tela] → src/pages/admin/FeatureFlagsPage.tsx (protegida)
- `/admin/integracoes` [tela] → src/pages/admin/IntegrationsPage.tsx (protegida)
- `/admin/observabilidade` [tela] → src/pages/admin/ObservabilidadePage.tsx (protegida)
- `/admin/roles` [tela] → src/pages/admin/RolesPage.tsx (protegida)
- `/admin/saude-backend` [tela] → src/pages/admin/BackendHealthPage.tsx (protegida)
- `/admin/simulacao` [tela] → src/pages/admin/SimulationPage.tsx (protegida)
- `/admin/telemetria` [tela] → src/pages/admin/AdminTelemetriaPage.tsx (protegida)
- `/admin/usuarios` [tela] → src/pages/admin/UsersPage.tsx (protegida)
- `/admin/webhook-events` [tela] → src/pages/admin/WebhookEventsPage.tsx (protegida)
- `/ajuda` [tela] → src/pages/help/HelpPage.tsx
- `/ajustes` [tela] → src/pages/AjustesEstoque.tsx
- `/alertas` [tela] → src/pages/AlertasInteligentes.tsx (protegida)
- `/aprovacoes` [tela] → src/pages/AprovacaoMovimentacoes.tsx (protegida)
- `/armazenamento` [tela] → src/pages/Armazenamento.tsx
- `/armazens` [tela] → src/pages/warehouses/WarehousesPage.tsx
- `/armazens/:id` [tela] → src/pages/warehouses/WarehouseDetailPage.tsx
- `/assistente-ia` [tela] → src/pages/AssistenteIA.tsx
- `/auth` [tela] → src/components/common/LoadingFallback.tsx (protegida)
- `/auth/forgot-password` [tela] → src/pages/auth/ForgotPassword.tsx
- `/auth/login` [tela] → src/pages/auth/Login.tsx
- `/auth/reset-password` [tela] → src/pages/auth/ResetPassword.tsx
- `/auth/verify-email` [tela] → src/pages/auth/VerifyEmail.tsx
- `/automacoes` [tela] → src/pages/Automacoes.tsx (protegida)
- `/categorias` [tela] → src/pages/categories/CategoriesPage.tsx
- `/clientes` [tela] → src/pages/customers/CustomersPage.tsx
- `/clientes/:id` [tela] → src/pages/customers/CustomerDetailPage.tsx
- `/configuracoes` [tela] → src/pages/Configuracoes.tsx (protegida)
- `/curva-abc` [tela] → src/features/analytics/pages/ABCAnalysisPage.tsx (protegida)
- `/dashboard` [tela] → src/pages/Dashboard.tsx
- `/dashboard-gerencial` [tela] → src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx
- `/dashboard-realtime` [tela] → src/features/analytics/pages/RealtimeDashboardPage.tsx
- `/divergencias` [tela] → src/pages/RelatorioDivergencias.tsx (protegida)
- `/enderecamento` [tela] → src/pages/EndereçamentoAutomatico.tsx
- `/estoque` [tela] → src/features/inventory/pages/EstoquePage.tsx
- `/estoque/seguranca` [tela] → src/features/inventory/pages/EstoqueSegurancaPage.tsx (protegida)
- `/etiquetas` [tela] → src/pages/Etiquetas.tsx
- `/formulario-triagem` [redirect] → **ARQUIVO NÃO RESOLVIDO**
- `/fornecedores` [tela] → src/pages/RelatorioFornecedores.tsx (protegida)
- `/fornecedores-avancado` [tela] → src/pages/FornecedoresAvancado.tsx (protegida)
- `/gamificacao` [tela] → src/pages/Gamificacao.tsx
- `/governanca` [tela] → src/pages/Governanca.tsx (protegida)
- `/hub` [tela] → src/pages/Hub.tsx
- `/import-export` [tela] → src/pages/ImportExport.tsx
- `/inspecoes-qualidade` [redirect] → **ARQUIVO NÃO RESOLVIDO**
- `/inventario` [tela] → src/features/inventory/pages/InventarioCiclico.tsx (protegida)
- `/inventario/:id` [tela] → src/pages/InventarioCicloDetalhe.tsx (protegida)
- `/inventory` [tela] → src/features/inventory/pages/InventoryPage.tsx (protegida)
- `/inventory/movements` [tela] → src/pages/inventory/StockMovementsPage.tsx (protegida)
- `/kanban` [tela] → src/pages/KanbanPipeline.tsx
- `/kpis-operacionais` [tela] → src/features/analytics/pages/KPIsPage.tsx (protegida)
- `/lotes` [tela] → src/pages/Lotes.tsx
- `/modo-offline` [tela] → src/pages/ModoOffline.tsx
- `/monitor` [tela] → src/pages/DashboardOperacional.tsx
- `/movimentacao` [redirect] → **ARQUIVO NÃO RESOLVIDO**
- `/movimentacao-volume` [tela] → src/pages/MovimentacaoVolume.tsx
- `/notificacoes` [tela] → src/pages/notifications/NotificationsPage.tsx
- `/ocupacao` [tela] → src/pages/OcupacaoVisual.tsx
- `/ondas` [tela] → src/pages/Ondas.tsx (protegida)
- `/pedidos` [tela] → src/pages/orders/OrdersPage.tsx
- `/pedidos-compra` [tela] → src/pages/PedidosCompra.tsx (protegida)
- `/pedidos/:id` [tela] → src/pages/orders/OrderDetailPage.tsx
- `/perfil` [tela] → src/pages/profile/ProfilePage.tsx
- `/picking` [tela] → src/features/picking/pages/PickingPage.tsx
- `/picking/:taskId` [tela] → src/features/picking/pages/PickingPage.tsx
- `/posicoes` [tela] → src/pages/Posicoes.tsx (protegida)
- `/previsao-demanda` [tela] → src/features/analytics/pages/DemandForecastPage.tsx (protegida)
- `/produtividade` [tela] → src/pages/Produtividade.tsx (protegida)
- `/produtos` [tela] → src/pages/Produtos.tsx
- `/putaway` [tela] → src/pages/putaway/PutawayPage.tsx
- `/qualidade` [tela] → src/pages/quality/QualityPage.tsx
- `/rastreabilidade` [tela] → src/pages/Rastreabilidade.tsx (protegida)
- `/recebimento` [tela] → src/features/receiving/pages/RecebimentoPage.tsx
- `/recebimento/:id` [tela] → src/features/receiving/pages/ConferenciaRecebimento.tsx (protegida)
- `/recebimento/conferencia/:id` [tela] → src/features/receiving/pages/ConferenciaRecebimento.tsx (protegida)
- `/relatorios` [tela] → src/pages/Relatorios.tsx (protegida)
- `/relatorios-agendados` [tela] → src/pages/RelatoriosAgendados.tsx (protegida)
- `/romaneios` [tela] → src/pages/Romaneios.tsx
- `/scanner` [tela] → src/pages/Scanner.tsx
- `/seguranca` [tela] → src/pages/Seguranca.tsx (protegida)
- `/seriais` [tela] → src/pages/serials/SerialsPage.tsx
- `/setor-conserto` [tela] → src/pages/SetorConserto.tsx
- `/tarefas` [tela] → src/pages/GestaoTarefas.tsx
- `/tarefas-kit` [tela] → src/features/tarefas/pages/TarefasPage.tsx (protegida)
- `/tempos-setor` [tela] → src/pages/TemposSetor.tsx
- `/transportadoras` [tela] → src/pages/IntegracaoTransportadoras.tsx
- `/triador` [tela] → src/features/quality/pages/DashboardTriador.tsx
- `/triagem` [tela] → src/features/quality/pages/TriagemPage.tsx
- `/triagem/:id` [tela] → src/features/quality/pages/FormularioTriagem.tsx
- `/trocas` [tela] → src/pages/TrocasDevolucoes.tsx (protegida)
- `/trocas-dashboard` [tela] → src/pages/DashboardTrocas.tsx (protegida)
- `/unauthorized` [tela] → src/pages/Unauthorized.tsx (protegida)

## Rotas HTTP de backend
- `GET /{t}` → scripts/ai-context/cenarios.mjs
- `GET /a` → scripts/ai-context/cenarios.mjs
- `GET /a` → scripts/ai-context/cenarios.mjs
- `POST /b` → scripts/ai-context/cenarios.mjs
- `POST /b` → scripts/ai-context/cenarios.mjs
- `DELETE /c` → scripts/ai-context/cenarios.mjs
- `PUT /d` → scripts/ai-context/cenarios.mjs
- `GET /items` → scripts/ai-context/gerar.unit.mjs
- `GET /u` → scripts/ai-context/cenarios.mjs
- `GET /users` → scripts/ai-context/cenarios.mjs
- `POST /users/:id` → scripts/ai-context/cenarios.mjs
- `GET sem_dono` → supabase/functions/_shared/sla-tarefas_test.ts
- `GET x` → supabase/functions/_shared/sla-tarefas_test.ts

## Vistas por id (menu/ViewRouter → arquivo)
- (nenhum)

## Edge functions
- `abc-analysis` — tabelas: lotes; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `adjust-inventory` — tabelas: ajustes_estoque, estoque_posicao, lotes, posicoes_estoque, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `admin-convidar-usuario` — tabelas: convites_usuario, profiles, tenant_members, user_roles; chamada por 1 arquivo(s) do front
- `agv-dispatch` — tabelas: agv_devices, agv_missions; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `ai-assistant` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `ai-classification` — tabelas: audit_log; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `ai-classify` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `ai-completion` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `ai-embedding` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `ai-sentiment` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `ai-summarize` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `ai-translate` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `alert-expiration` (verify_jwt=false) — tabelas: alertas_historico, integration_logs, lotes, produtos; chamada por 0 arquivo(s) do front, por SQL/cron
- `alert-monitor` — tabelas: alertas_historico, integration_logs; chamada por 0 arquivo(s) do front, por SQL/cron
- `alert-pending-orders` — tabelas: alertas_historico, orders; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `alert-productivity` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `alert-quality` — tabelas: alertas_historico, eventos_triagem; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `alert-sla-breach` — tabelas: alertas_historico, tarefas_kit; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `alert-stock-low` — tabelas: estoque_posicao, produtos, stock_alerts; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `alerta-divergencia-fornecedor` — tabelas: alertas_historico, lotes, notificacoes, suppliers; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `analytics` — tabelas: analytics_events; chamada por 1 arquivo(s) do front
- `audit-log` — tabelas: audit_log, profiles; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `auth-login` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front
- `auth-session-list` — tabelas: -; chamada por 1 arquivo(s) do front
- `auth-session-revoke` — tabelas: -; chamada por 1 arquivo(s) do front
- `backend-health` — tabelas: alertas_historico, audit_log, query_telemetry; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `backup-database` — tabelas: backups; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `boleto-generate` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `broadcast-event` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `cache` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `calculate-kpis` (verify_jwt=false) — tabelas: eventos_triagem, metricas_operacionais, posicoes_estoque; chamada por 0 arquivo(s) do front, por SQL/cron
- `calculate-shipping` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `cancel-order` — tabelas: orders; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `carrier-book` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `carrier-cancel` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `carrier-label` — tabelas: shipments; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `carrier-quote` — tabelas: -; chamada por 0 arquivo(s) do front
- `carrier-quote-correios` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `carrier-quote-jadlog` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `carrier-rates-cache` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `carrier-track` (verify_jwt=false) — tabelas: shipments; chamada por 0 arquivo(s) do front
- `carrier-webhooks` (verify_jwt=false) — tabelas: shipments; chamada por 0 arquivo(s) do front
- `check-reorder` — tabelas: estoque_posicao, produtos, regras_ponto_pedido; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `cleanup-old-data` — tabelas: alertas_historico, integration_logs, notificacoes; chamada por 0 arquivo(s) do front, por SQL/cron
- `cleanup-sessions` — tabelas: notificacoes, rastreamento_historico; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `complete-job` — tabelas: job_queue, tenant_members; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `create-customer` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `create-lot` — tabelas: lotes, produtos; chamada por 1 arquivo(s) do front
- `create-payment-intent` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `create-purchase-order` — tabelas: purchase_orders, suppliers; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `create-sales-order` — tabelas: clientes, order_items, orders, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `create-shipment` — tabelas: orders, shipments; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `cron-daily` — tabelas: audit_log, produtos; chamada por 0 arquivo(s) do front, por SQL/cron
- `cron-weekly` — tabelas: audit_log, estoque_posicao, lotes, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `cycle-count` — tabelas: estoque_posicao, inventario_ciclos, inventario_config, inventario_contagens, posicoes_estoque, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `dashboard-stats` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `db-alert-monitor` — tabelas: user_roles, webhook_events; chamada por 0 arquivo(s) do front, por SQL/cron
- `demand-forecast` — tabelas: rastreamento_historico; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `edi-process` — tabelas: audit_log; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `eventos-despachante` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front, por SQL/cron
- `eventos-inbox` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front, por SQL/cron
- `eventos-painel` — tabelas: evento_destinos, evento_fila_saude, evento_inbox, evento_inbox_erros, evento_publicacao_falha, outbox, outbox_entregas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `export-data` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `external-db-bridge` — tabelas: query_telemetry; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `function-slots` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `generate-pdf-report` — tabelas: estoque_posicao, eventos_triagem, receivings; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `generate-pick-list` — tabelas: estoque_posicao, orders, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `gerar-desafios-diarios` — tabelas: desafios_diarios, tenants; chamada por 0 arquivo(s) do front, por SQL/cron
- `get-permissions` — tabelas: role_permissions, user_roles; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `grant-xp` — tabelas: xp_historico; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `health` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `health-check` — tabelas: profiles; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `import-data` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `import-products` — tabelas: audit_log, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `integration-amazon` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `integration-correios` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `integration-credenciais` — tabelas: integration_configuracoes, integration_credenciais; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `integration-ifood` — tabelas: webhook_events; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `integration-mercado-livre` — tabelas: estoque_posicao, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `integration-rappi` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `integration-sap` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `integration-totvs` — tabelas: estoque_posicao, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `inventory-batch-adjust` — tabelas: ajustes_estoque, estoque_posicao, lotes, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `inventory-count` — tabelas: estoque_posicao, inventario_ciclos, inventario_config, inventario_contagens, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `inventory-reconcile` — tabelas: ajustes_estoque, inventario_ciclos, inventario_config, inventario_contagens; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `inventory-release` — tabelas: orders, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `inventory-reserve` — tabelas: estoque_posicao, orders, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `inventory-snapshot` — tabelas: estoque_posicao, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `inventory-sync` — tabelas: estoque_posicao, integration_logs, lotes; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `inventory-transfer` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `inventory-valuation` — tabelas: estoque_posicao, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `invoice-generate` — tabelas: pagamentos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `kpi-calculator` — tabelas: metas_kpi, metricas_operacionais; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `label-print` — tabelas: locations, produtos, shipments; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `location-utilization` — tabelas: inventario_config, posicoes_estoque; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `lot-tracking` — tabelas: inventory_lots, lot_movements; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `merge-pdfs` — tabelas: backups; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `mestres-sync` (verify_jwt=false) — tabelas: cadastros_contatos, cadastros_parceiros, colaboradores_espelho, mestres_sync_estado; chamada por 0 arquivo(s) do front, por SQL/cron
- `metrics` — tabelas: alertas_historico, audit_log, query_telemetry, user_roles, webhook_events; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `nfe-cancel` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `nfe-correct` — tabelas: audit_log, nfe_documents; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `nfe-distribution` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `nfe-import` (verify_jwt=false) — tabelas: nfe_documents, nfe_items, produtos; chamada por 0 arquivo(s) do front
- `nfe-manifest` — tabelas: audit_log, nfe_documents; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `nfe-process` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `nfe-validate` — tabelas: nfe_documents; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `notification-email` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `notification-push` — tabelas: integration_logs; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `notification-sms` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `notification-whatsapp` — tabelas: integration_logs; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `notifications` — tabelas: notificacoes, profiles, user_roles; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `notify-slack` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `notify-user` — tabelas: notificacoes; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `packing-cancel` — tabelas: audit_log, orders; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `packing-confirm` — tabelas: audit_log, orders; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `packing-repack` — tabelas: romaneio_itens, romaneios; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `packing-split` — tabelas: romaneio_itens, romaneios; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `packing-start` — tabelas: audit_log, order_items, orders; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `parse-excel` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `parse-pdf` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `payment-create` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `picking-assign` — tabelas: audit_log, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `picking-batch` — tabelas: ondas_separacao, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `picking-cancel` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `picking-confirm` — tabelas: eventos_picking, order_items, orders, rastreamento_historico, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `picking-optimize` — tabelas: estoque_posicao, order_items, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `picking-skip` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `picking-split` — tabelas: tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `pix-generate` — tabelas: pagamentos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `previsao-demanda` (verify_jwt=false) — tabelas: produtos, rastreamento_historico; chamada por 0 arquivo(s) do front
- `print-label` — tabelas: posicoes_estoque, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `process-queue` — tabelas: estoque_posicao, job_queue, lotes, notificacoes, webhook_events; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `process-sales-order` — tabelas: audit_log, estoque_posicao, order_items, orders, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `produtos-sync` (verify_jwt=false) — tabelas: produtos, produtos_sync_estado; chamada por 0 arquivo(s) do front, por SQL/cron
- `push-notification` — tabelas: integration_logs; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `push-subscribe` — tabelas: push_subscriptions; chamada por 1 arquivo(s) do front
- `quality-inspection` — tabelas: produtos, quality_inspections; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `queue-add` — tabelas: job_queue; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `queue-job` — tabelas: job_queue; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `queue-process` — tabelas: integration_logs, job_queue, relatorios_agendados; chamada por 0 arquivo(s) do front, por SQL/cron
- `queue-retry` — tabelas: job_queue; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `rate-limit` — tabelas: system_settings; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `rate-limiter` — tabelas: system_settings; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `receive-purchase-order` — tabelas: produtos, purchase_orders, receiving_items, receivings; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `receiving-cancel` — tabelas: receivings; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `receiving-confirm` — tabelas: audit_log, purchase_orders, receiving_items, receivings; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `receiving-create` — tabelas: audit_log, receiving_items, receivings, suppliers; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `receiving-inspect` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `receiving-putaway` — tabelas: audit_log, estoque_posicao, posicoes_estoque, rastreamento_historico, receiving_items, receivings; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `receiving-reject` — tabelas: receiving_items, receivings; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `register-serial` — tabelas: produtos, serial_numbers; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `relatorios-agendados-enviar` — tabelas: relatorios_agendados; chamada por 0 arquivo(s) do front, por SQL/cron
- `release-stock` — tabelas: estoque_posicao, posicoes_estoque; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `reorder-check` (verify_jwt=false) — tabelas: estoque_posicao, integration_logs, produtos, regras_ponto_pedido, reorder_suggestions, suppliers; chamada por 0 arquivo(s) do front, por SQL/cron
- `reorder-suggestions` — tabelas: estoque_posicao, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-custom` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-daily` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-export-excel` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-export-pdf` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-inventory` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-inventory-accuracy` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-monthly` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-picking-performance` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-receiving` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-shipping` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-supplier-performance` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-turnover` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-valuation` — tabelas: estoque_posicao, produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `report-weekly` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `reports` — tabelas: fornecedor_scores, inventario_contagens, lotes, produtos, receivings, shipments, stock_movements, tarefas; chamada por 0 arquivo(s) do front
- `reserve-stock` — tabelas: estoque_posicao, posicoes_estoque; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `return-order` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `safety-stock` (verify_jwt=false) — tabelas: estoque_posicao, produtos, regras_ponto_pedido; chamada por 0 arquivo(s) do front
- `scan-barcode` — tabelas: orders, posicoes_estoque, produtos, serial_numbers; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `scanner-ocr` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front
- `schedule-task` — tabelas: job_queue; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `scheduler-cleanup` — tabelas: alertas_historico, integration_logs, notificacoes, webhook_events; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `scheduler-daily-tasks` — tabelas: job_queue; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `scheduler-reports` — tabelas: relatorios_agendados; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `scheduler-sync` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `search-locations` — tabelas: locations, posicoes_estoque; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `search-orders` — tabelas: orders; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `search-products` — tabelas: produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `send-email` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `send-email-alert` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front
- `send-push` — tabelas: integration_logs; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `send-sms` — tabelas: integration_logs; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `send-whatsapp` — tabelas: integration_logs; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `shipping-cancel` — tabelas: audit_log, shipments; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `shipping-label` — tabelas: orders, shipments; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `shipping-manifest` — tabelas: shipments; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `shipping-pod` — tabelas: audit_log, comprovantes_entrega, romaneio_itens, romaneios; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `shipping-rate` — tabelas: integration_logs; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `shipping-track-webhook` (verify_jwt=false) — tabelas: shipments; chamada por 0 arquivo(s) do front
- `simulation-test` — tabelas: alertas_historico; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `stock-alert` (verify_jwt=false) — tabelas: alertas_config, alertas_historico, integration_logs, produtos; chamada por 0 arquivo(s) do front, por SQL/cron
- `stock-movement` — tabelas: estoque_posicao, produtos, rastreamento_historico, stock_alerts; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `stripe-webhook` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front
- `sync-external-api` — tabelas: integration_logs, system_settings; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `sync-inventory` — tabelas: estoque_posicao, integration_logs, lotes; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `tarefas-api` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front
- `tarefas-inbox` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front
- `tests` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `track-shipment` — tabelas: integration_logs; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `transfer-stock` — tabelas: estoque_posicao; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `upload-file` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `upload-image` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `upload-multiple` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `validate-data` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `validate-ean` — tabelas: produtos; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `warehouse-metrics` — tabelas: posicoes_estoque, receivings, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `wave-cancel` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `wave-merge` — tabelas: ondas_separacao, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `wave-optimize` — tabelas: ondas_separacao, order_items, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `wave-planning` — tabelas: ondas_separacao, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `wave-release` — tabelas: ondas_separacao, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `wave-split` — tabelas: ondas_separacao, tarefas; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `webauthn-auth-options` (verify_jwt=false) — tabelas: passkey_credentials, profiles, webauthn_challenges; chamada por 0 arquivo(s) do front
- `webauthn-auth-verify` (verify_jwt=false) — tabelas: passkey_credentials, webauthn_challenges; chamada por 0 arquivo(s) do front
- `webauthn-register-options` (verify_jwt=false) — tabelas: passkey_credentials, webauthn_challenges; chamada por 0 arquivo(s) do front
- `webauthn-register-verify` (verify_jwt=false) — tabelas: passkey_credentials, webauthn_challenges; chamada por 0 arquivo(s) do front
- `webhook-handler` (verify_jwt=false) — tabelas: alertas_historico; chamada por 0 arquivo(s) do front
- `webhook-receiver` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front
- `webhook-replay` (verify_jwt=false) — tabelas: webhook_events; chamada por 1 arquivo(s) do front

## Cron jobs (pg_cron / vercel)
- `alert-expiration-daily` 0 7 * * * → edge alert-expiration (20261121130000_AUTO01_alert-expiration-cron.sql)
- `alert-monitor-daily` 0 9 * * * → edge alert-monitor (20261221170000_CRON_alert_monitor_diario.sql)
- `calculate-kpis-hourly` 5 * * * * → edge calculate-kpis (20261207170000_F712_cron_calculate_kpis.sql)
- `cleanup-old-data-daily` 15 3 * * * → edge cleanup-old-data (20261221190000_CRON_cleanup_old_data_diario.sql)
- `cron-daily-diario` 0 6 * * * → edge cron-daily (20261229130000_F178_cron_daily_agendada.sql)
- `dashboard-mv-refresh` 20 7 * * * (20261126194000_OBS_refresh_mv_dashboard_cron.sql)
- `db-alert-monitor-5min` */5 * * * * → edge db-alert-monitor (20261221180000_CRON_db_alert_monitor_5min.sql)
- `db-health-check` @hourly (20261120185000_906555fff2864c878a2c604d14ac6c69.sql)
- `eventos-despachante-1min` * * * * * → edge eventos-despachante (20261221110000_INTEG_triagem_ok_publica.sql)
- `gerar-desafios-diarios-daily` 0 4 * * * → edge gerar-desafios-diarios (20261226090000_CRON_gera_desafios_diarios.sql)
- `mestres-sync-cadastros` 15 * * * * → edge mestres-sync (20261221200000_CRON_reagenda_mestres_sync.sql)
- `produtos-sync-catalogo` */30 * * * * → edge produtos-sync (20261126130000_CAT_produtos-sync.sql)
- `promo-tarefas-robos` * * * * * (20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql)
- `promo-tarefas-varrer-atrasos` 15 11 * * 1-5 (20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql)
- `queue-process-5min` */5 * * * * → edge queue-process (20261229150000_F178_queue_process_agendada.sql)
- `recalcular-giro-mensal-diario` 10 5 * * * (20270105180000_LOTE9_giro_mensal.sql)
- `relatorios-agendados-enviar-hourly` 10 * * * * → edge relatorios-agendados-enviar (20261205120000_F667_relatorios-agendados-cron.sql)
- `reorder-check-daily` 30 6 * * * → edge reorder-check (20261121110000_EST01_reorder-check-cron.sql)
- `stock-alert-daily` 45 6 * * * → edge stock-alert (20261121120000_EST01_stock-alert-cron.sql)

## Integrações externas
- SDKs: Sentry, Supabase, i18next, react-query, zod
- hosts mais citados: exemplo.test, api.resend.com, estoki.app, projeto.supabase.co, api.openai.com, x.supabase.co, banco.teste.invalid, estoki-v2.vercel.app, teste.local, api.anthropic.com, api.supabase.com, atacante.test, contrato.local, contrato.teste, edge.test
- webhooks recebidos: alert-expiration, auth-login, calculate-kpis, carrier-track, carrier-webhooks, eventos-despachante, eventos-inbox, mestres-sync, nfe-import, previsao-demanda, produtos-sync, reorder-check, safety-stock, scanner-ocr, send-email-alert, shipping-track-webhook, stock-alert, stripe-webhook, tarefas-api, tarefas-inbox, webauthn-auth-options, webauthn-auth-verify, webauthn-register-options, webauthn-register-verify, webhook-handler, webhook-receiver, webhook-replay
- env de integração (só nomes): CORREIOS_TOKEN, CRON_SECRET, EDGE_TEST_TOKEN, METRICS_TOKEN, OPENAI_API_KEY, PROMO_EVENTOS_CRON_SECRET, PROMO_EVENTOS_WEBHOOK_SECRETS, PROMO_TAREFAS_WEBHOOK_SECRETS, RESEND_API_KEY, RESEND_FROM, SLACK_WEBHOOK_URL, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, VITE_SENTRY_DSN, WEBHOOK_SECRET

## Permissões / papéis
- papéis no código: admin (32), supervisor (26), alert (24), operador (14), status (14), user (9), group (5), dialog (4), member (4), system (4), assistant (3), owner (3), toolbar (3), authenticated (2), button (2), combobox (2), list (2), listitem (2), menuitem (2), textbox (2), alertdialog (1), anon (1), checkbox (1), cliente (1), fornecedor (1), menu (1), note (1), presentation (1), progressbar (1), region (1)
- enums de papel: app_role: operador|supervisor|admin
- guards: src/components/auth/ProtectedRoute.tsx, src/components/common/LeaveGuard.tsx · rotas protegidas: 52 · públicas: /, /, /*, /ajuda, /ajustes, /armazenamento, /armazens, /armazens/:id, /assistente-ia, /auth/forgot-password, /auth/login, /auth/reset-password, /auth/verify-email, /categorias, /clientes, /clientes/:id, /dashboard, /dashboard-gerencial, /dashboard-realtime, /enderecamento, /estoque, /etiquetas, /gamificacao, /hub, /import-export, /kanban, /lotes, /modo-offline, /monitor, /movimentacao-volume, /notificacoes, /ocupacao, /pedidos, /pedidos/:id, /perfil, /picking, /picking/:taskId, /produtos, /putaway, /qualidade, /recebimento, /romaneios, /scanner, /seriais, /setor-conserto, /tarefas, /tempos-setor, /transportadoras, /triador, /triagem, /triagem/:id
- feature flags: ui.beta_badge, ENABLE_GAMIFICATION, ENABLE_OFFLINE_MODE, ENABLE_PWA, nao.existe, novo-inbox, outra.chave, ui.x

## Alertas (baseline.json → alertas)
- rotas_sem_arquivo: 0
- componentes_ambiguos: 0
- menu_sem_destino: 0
- edges_orfas: 182 — ex.: abc-analysis, adjust-inventory, agv-dispatch
- edges_chamadas_sem_pasta: 5 — ex.: alvo, contrato, pedido-brinquedo-v2
- tabelas_sem_rls: 0
- tabelas_usadas_sem_definicao: 1 — ex.: backups
- tabelas_com_drift_migration_vs_types: 20 — ex.: armazens, audit_log, categorias
- rpcs_sem_definicao: 2 — ex.: indicadores_360_chave_emitir, indicadores_360_chave_revogar
- componentes_orfaos: 92 — ex.: src/components/a11y/FocusScope.tsx, src/components/a11y/LiveRegion.tsx, src/components/a11y/VisuallyHidden.tsx
- componentes_com_nome_duplicado: 18 — ex.: BulkActionsBar, CardSkeleton, DashboardSkeleton
- scripts_orfaos: 0
- env_usadas_nao_declaradas: 3 — ex.: DEV, MODE, PROD
- ciclos_de_import: 4
- possiveis_segredos_no_codigo: 0

## Grafo de código (graphify)
- não gerado neste run. uvx --from "graphifyy[sql]" graphify update .  (ou: bun run graph:update); saída em graphify-out/ — graph.json e graph.html NÃO são versionados (dezenas de MB); use `graphify query/path/explain` localmente

## Hotspots (arquivos mais alterados, 90 dias)
- docs/estado/o-que-falta-2026-12-14-itens.csv (41)
- src/i18n/locales/pt-BR.json (38)
- src/i18n/locales/en.json (36)
- src/i18n/locales/es.json (35)
- scripts/db-audit/aplicar-pendentes.mjs (33)
- package.json (15)
- src/integrations/supabase/types.ts (14)
- package-lock.json (11)
- scripts/rls-audit.mjs (11)
- scripts/automation.config.json (10)
- src/features/quality/pages/FormularioTriagem.tsx (10)
- supabase/functions/_shared/schemas.ts (9)
- .github/workflows/qa.yml (8)
- scripts/edge-functions/decisao-edges.json (8)
- src/hooks/useInventarioCiclico/index.ts (8)

## Workflows
- `automation-local.yml` — Automação local (pull_request, push, workflow_dispatch)
- `barramento-supply-estoki.yml` — Barramento Supply -> Estoki (schedule, workflow_dispatch; cron 47 10 * * *)
- `branch-hygiene-audit.yml` — Branch Hygiene Audit (schedule, workflow_dispatch; cron 56 7 * * 1)
- `cd.yml` — CD - Deploy Vercel (push, workflow_dispatch)
- `ci.yml` — CI Pipeline (pull_request, push)
- `contexto.yml` — Contexto para agentes de IA (push, schedule, workflow_dispatch; cron 23 */6 * * *)
- `db-manifesto.yml` — Manifesto do banco (catalogo, manifesto e grants) (push, schedule, workflow_dispatch; cron 13 6 * * 1)
- `dependency-review.yml` — Dependency Review (pull_request)
- `deploy-functions.yml` — Deploy edge functions em producao (workflow_dispatch)
- `diag-producao.yml` — Diagnostico de producao (somente leitura) (workflow_dispatch)
- `e2e-real.yml` — E2E real (produção) (schedule, workflow_dispatch; cron 0 9 * * 1)
- `edges-env.yml` — Env das edge functions em producao (workflow_dispatch)
- `edges-guarda-cron.yml` — Guarda das edges de cron (workflow_dispatch)
- `edges-obsoletas.yml` — Edges obsoletas (prova de exposicao e remocao) (workflow_dispatch)
- `edges-produtos-sync.yml` — Replicacao do catalogo mestre para produtos (workflow_dispatch)
- `inventario-estado.yml` — Inventario do estado real (semanal) (schedule, workflow_dispatch; cron 23 10 * * 1)
- `migrations-producao.yml` — Migrations pendentes em producao (workflow_dispatch)
- `notifica-falha-main.yml` — Notifica falha na main (workflow_run)
- `preview.yml` — Preview (PR) (pull_request)
- `qa.yml` — QA Checklist (PR) (pull_request)
- `tipos-supabase.yml` — Tipos Supabase (workflow_dispatch)
- `vigia-vercel-pausa.yml` — Vigia de pausa na Vercel (schedule, workflow_dispatch; cron */20 * * * *)

## Scripts npm
- `dev`: `vite`
- `build`: `vite build`
- `build:dev`: `vite build --mode development`
- `lint`: `eslint . --max-warnings 1072`
- `preview`: `vite preview`
- `test`: `vitest`
- `test:ui`: `vitest --ui`
- `test:coverage`: `vitest run --coverage`
- `test:e2e`: `playwright test`
- `test:e2e:ui`: `playwright test --ui`
- `test:e2e:build`: `PW_TARGET=build PW_BASE_URL=http://localhost:4173 playwright test`
- `type-check`: `npm run typecheck`
- `format`: `prettier --write .`
- `format:check`: `prettier --check .`
- `prepare`: `echo 'skip husky'`
- `test:watch`: `vitest --watch`
- `lint:fix`: `eslint . --fix`
- `typecheck`: `tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json`
- `validate`: `npm run lint && npm run typecheck && npm run test`
- `test:edge`: `find supabase/functions -name "contract*.ts" -not -path "*/_shared/*" -print0 | xargs -0 deno test --config supabase/functions/deno.json --allow-all --node-modules-dir=none`
- `analyze`: `npx vite-bundle-visualizer`
- `analyze:stats`: `ANALYZE=true vite build`
- `size`: `size-limit`
- `qa:rls`: `node scripts/rls-audit.mjs`
- `openapi:check`: `node scripts/gen-openapi.mjs --check`
- `openapi:apply`: `node scripts/gen-openapi.mjs --apply`
- `openapi:test`: `node --test scripts/gen-openapi.test.mjs`
- `qa:edge-stub`: `node scripts/edge-stub-audit.mjs`
- `qa:migrations`: `node scripts/ci/migrations-replay.mjs --continuar --check`
- `qa:report`: `node scripts/qa-report.mjs`
- `qa:all`: `npm run lint && npm run typecheck && npm run test:coverage && npm run build && npm run size && npm run qa:rls && npm run audit:deps`
- `coverage:check`: `vitest run --coverage`
- `i18n:check`: `node scripts/i18n-check.mjs`
- `audit:zod`: `node scripts/audit-zod.mjs`
- `audit:a11y-campos`: `node scripts/audit-a11y-campos.mjs`
- `audit:queries`: `node scripts/audit-queries.mjs`
- `clean`: `rm -rf dist node_modules/.cache`
- `db:generate`: `supabase gen types typescript --project-id ookjbflsnoefnsixrspc --schema public > src/integrations/supabase/types.ts`
- `db:migrate:local`: `node scripts/db-local.mjs migrate`
- `db:seed:local`: `node scripts/db-local.mjs seed`
- `db:reset:local`: `node scripts/db-local.mjs reset`
- `release`: `semantic-release`
- `i18n:hardcoded`: `node scripts/i18n-hardcoded-check.mjs`
- `audit:deps`: `node scripts/dep-audit.mjs --level=high`
- `audit:deps:prod`: `node scripts/dep-audit.mjs --level=moderate --prod`
- `contexto:ia`: `node scripts/ai-context/gerar.mjs --out docs/contexto/codigo`
- `contexto:ia:test`: `node --test scripts/ai-context/gerar.unit.mjs`
- `contexto:regras`: `python3 scripts/regras_negocio/generate.py --repo . --out docs/contexto/regras --profile regras --schema-snapshot docs/contexto/supabase --index-path docs/contexto/00-INDEX.md --no-pointer`
- `contexto:banco`: `python3 scripts/supabase_snapshot/snapshot.py`
- `inventario:rotas`: `node scripts/inventario/gerar-rotas.mjs`
- `inventario:rotas:check`: `node scripts/inventario/gerar-rotas.mjs --check`
- `inventario:edges`: `node scripts/inventario/gerar-repo.mjs < /dev/null`
- `inventario:banco`: `node scripts/inventario/gerar-banco.mjs`
- `inventario:mudou`: `node scripts/inventario/mudou-conteudo.mjs`
- `maintenance:doctor`: `sh scripts/maintenance/run.sh doctor --root .`
- `maintenance:check`: `sh scripts/maintenance/run.sh check --root . --ref origin/main`
- `maintenance:heal`: `sh scripts/maintenance/run.sh heal --root . --ref origin/main`
- `test:maintenance`: `node --test scripts/maintenance/maintenance.unit.mjs`
- `automation:doctor`: `node scripts/automation.mjs doctor`
- `automation:test`: `node scripts/automation.mjs test`
- `automation:check`: `node scripts/automation.mjs check --ref HEAD`
- `automation:heal`: `node scripts/automation.mjs heal --ref origin/main`
- `automation:nightly`: `node scripts/automation.mjs nightly --ref origin/main`
- `automation:graph`: `node scripts/automation.mjs graph`
- `automation:status`: `node scripts/automation.mjs graph status`
- `automation:install-hooks`: `node scripts/automation.mjs install-hooks`
- `automation:uninstall-hooks`: `node scripts/automation.mjs uninstall-hooks`
- `smoke:webhooks`: `node scripts/smoke-webhooks.mjs`
- `test:scripts`: `node --test scripts/edge-functions/conferir-funcoes.unit.mjs scripts/smoke-webhooks.test.mjs scripts/gen-openapi.test.mjs scripts/audit-zod.test.mjs scripts/graphify-local.unit.mjs scripts/db-audit/aplicar-pendentes.test.mjs`

## Documentos (raiz e docs/)
- `AGENTS.md` — AGENTS.md — Estoki V2 (217 linhas)
- `CHANGELOG.md` — Changelog (27 linhas)
- `CLAUDE.md` (2 linhas)
- `CONTRIBUTING.md` — Contribuindo com o ESTOKI WMS (103 linhas)
- `ESTADO_ATUAL.md` — ESTADO ATUAL DO SISTEMA — ESTOKI V2 (539 linhas)
- `README.md` — 📦 ESTOKI — Warehouse Management System (124 linhas)
- `README_PT.md` — 📦 ESTOKI — Sistema de Gestão de Armazém (WMS) (123 linhas)
- `docs/ARCHITECTURE.md` — Arquitetura Técnica - ESTOKI (257 linhas)
- `docs/AUTOMACAO_LOCAL.md` — Automação local — Estoki_V2 (124 linhas)
- `docs/OBSERVABILIDADE.md` — 📡 Observabilidade — ESTOKI WMS (196 linhas)
- `docs/OBSERVABILITY.md` — Observabilidade & QA (60 linhas)
- `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` — Plano de melhorias e correções — 190 etapas (Front-end + contratos de Edge Functions e Webhooks) (537 linhas)
- `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md` — Plano de 200 etapas — Navegabilidade e Usabilidade (Estoki V2) (569 linhas)
- `docs/PLANO_MELHORIAS_2026.md` — 📋 Plano de Melhorias ESTOKI WMS — 2026 (85 linhas)
- `docs/PLUGIN_SDK.md` — ESTOKI Plugin SDK (v0.1 — MVP) (49 linhas)
- `docs/ROADMAP.md` — Roadmap ESTOKI WMS (44 linhas)
- `docs/SECURITY.md` — 🔒 Política de Segurança - ESTOKI (186 linhas)
- `docs/SOC2_GAP_ANALYSIS.md` — SOC 2 Type II — Gap Analysis Formal (ESTOKI WMS) (166 linhas)
- `docs/auditoria-branches-261231-parte-2.md` — Auditoria de branches, parte 2: trabalho parcial descartado (83 linhas)
- `docs/auditoria-branches-261231.md` — Auditoria de branches: 31/12/2026 (413 linhas)
- subpastas de docs/: docs/estado (187), docs/qa (54), docs/pendencias (18), docs/webhooks (8), docs/contexto (7), docs/agentes (6), docs/adr (4), docs/auditoria-design (4), docs/auditoria (2), docs/banco (2), docs/garimpo (2), docs/history (2), docs/contratos (1), docs/resgate-bd-docker (1)
- CHANGELOG topo: [Unreleased]

## Últimos commits
- 2027-01-02 `9926ae5` fix(analytics): monitor diz "Sem dado" em vez de 100% sem evento (#1709)
- 2027-01-02 `f826b3c` test(geral): prova que o destino da busca abre o registro (E415) (#1708)
- 2027-01-02 `3572927` chore(banco): cadastra as duas mudanças da E314 no aplicador de pendências (#1707)
- 2027-01-02 `892ccbe` fix(e314): acuracidade, movimentações e indicador ignoram o lote da prova; giro médio corrigido (#1704)
- 2027-01-02 `eb16aaf` fix(geral): remove números inventados e ajusta busca e retorno após login (E415) (#1706)
- 2027-01-02 `80bbe44` fix(e314): saldo, indicadores e relatórios ignoram o lote da prova diária (#1702)
- 2027-01-01 `5280314` chore(banco): cadastra a 20270113000000_E150 no aplicador de pendencias (#1695)
- 2027-01-01 `58207d2` fix(banco): aplicador fecha o ultimo comando antes do COMMIT (#1700)
- 2027-01-01 `c9a441b` feat(e150): exclusao de negocio vira arquivamento com permissao por papel (#1694)
- 2027-01-01 `3a8de6e` chore(banco): retira a migration 20270121000000, coberta pela 20270201000000 (#1696)
- 2027-01-01 `33837b8` fix(eventos): pedido formalizado nulo deixa de sumir sem erro (#1603)
- 2027-01-01 `e8d9fa9` fix(geral): tela deixa de dizer que removeu quando o banco recusou (#1692)
- 2027-01-01 `8b1f9f1` fix(i18n): tela de movimentacao de volume e presentes tambem em ingles e espanhol (#1691)
- 2027-01-01 `708f4e9` fix(etiquetas): nao atualizar estado do QR depois de desmontar a tela (#1689)
- 2027-01-01 `bdd62e4` feat(banco): reafirma a compra emitida e cadastra a 131 e a 202 em PENDENCIAS (#1687)

## Arquivos deste diretório
- `docs/contexto/codigo/rotas.json`
- `docs/contexto/codigo/modulos.json`
- `docs/contexto/codigo/componentes.json`
- `docs/contexto/codigo/hooks.json`
- `docs/contexto/codigo/edge-functions.json`
- `docs/contexto/codigo/banco.json`
- `docs/contexto/codigo/ferramentas.json`
- `docs/contexto/codigo/scripts.json`
- `docs/contexto/codigo/testes.json`
- `docs/contexto/codigo/logica.json`
- `docs/contexto/codigo/grafo.json`
- `docs/contexto/codigo/grafo-arestas.json`
- `docs/contexto/codigo/convencoes.json`
- `docs/contexto/codigo/grafo-graphify.json`
- `docs/contexto/codigo/baseline.json`
- `docs/contexto/codigo/manifest.json` (commit, data, hashes, erros — único arquivo com data/hora)
