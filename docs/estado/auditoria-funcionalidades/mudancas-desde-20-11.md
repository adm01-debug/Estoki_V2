# O que mudou desde a auditoria de 20/11/2026

[← índice](README.md)

## Resolvidos (181)

Itens que estavam parciais ou ausentes no commit `1412962` e estão implementados no HEAD. Cada um passou por um cético que tentou provar o contrário.

- 'Continuar' e 'Ver detalhes' do ciclo levam a /inventario/:id inexistente (`rota_sem_destino_ou_quebrada`) — 5088aff (#195) fix(rotas): conferencia recebimento e detalhe inventario ciclico (F013/F025/F026)
- /admin/configuracoes: página inteira é fachada — 'Salvar Alterações' só mostra toast (`ui_sem_submit_ou_botao_inerte`) — 10c0fd8 (#193)
- /admin/integracoes, /clientes/:id, /pedidos/:id e /armazens/:id são placeholders (`mock_ou_placeholder_em_producao`) — 4115013 (#230) e 3b8fbde (#161)
- /admin/roles mostra papéis e permissões hardcoded, desligados de permissions/role_permissions (`src/pages/admin/RolesPage.tsx:8-41`) — PR #179 (cf35f8e) e PR #256 (e441f93)
- /admin/roles: cargos e contagem de usuários fixos no código, botões sem ação (`mock_ou_placeholder_em_producao`) — cf35f8e (#179) — feat(rbac): RolesPage com dados reais
- /expedicao: checklist de volumes, timeline e selo de segurança com dados fixos (`mock_ou_placeholder_em_producao`) — b90ed83 fix(expedicao): substitui KPIs e paineis mockados por dados reais (F105) (#214)
- /inventario: aba de configuração com campos soltos e 'Salvar Configurações' inerte (`ui_sem_submit_ou_botao_inerte`) — 1a01222 feat: aba de configuracoes do inventario grava de verdade e aplica a tolerancia de divergencia (#354)
- /pedidos: 'Novo Pedido' e 'Gerenciar' sem ação; arrastar no Kanban não salva (`ui_sem_submit_ou_botao_inerte`) — 8e0a4d9 (#231)
- 10 wrappers de 2 linhas em src/pages re-exportam páginas de src/features e nenhuma rota os usa (`pagina_orfa`) — 50bad1a (#134)
- 47 ocorrências de Math.random em src/ (possível KPI falso) (`docs/estado/EVIDENCIAS.md:440-455`)
- 5 testes Deno verdes do AGV (`docs/PLANO_MELHORIAS_2026.md:25`) — ad723f5 (#333)
- 6 testes verdes de tsp.ts (`docs/PLANO_MELHORIAS_2026.md:24`) — ad723f5 (#333)
- 7 testes Deno em _shared, fora do Vitest e de workflows (`docs/agentes/edge-functions.md:81-84`)
- Admin Cargos: 'Ver permissões detalhadas' e 'Criar Novo Cargo' inertes (`ui_sem_submit_ou_botao_inerte`) — cf35f8e (#179) feat(rbac): RolesPage com dados reais e atribuicao de cargo em Usuarios
- Agendamento externo (GitHub Actions schedule, webhook, config.toml) não verificado (`docs/estado/EVIDENCIAS.md:236-237`)
- Alerta por delta entre medições (contadores cumulativos) (`docs/OBSERVABILIDADE.md:154-155`) — 0cf906b (PR #137)
- AlertsPage (alerts/) é stub sem rota — duplicata morta de /alertas (`pagina_orfa`) — 50bad1a (PR #134)
- Armazenamento (/armazenamento) confirma sem gravar quando aberto pelo menu (`ui_sem_submit_ou_botao_inerte`) — 5d48b74 / 3c9e400 (#198, #202) e beb469c (#235)
- Armazenamento: botão 'ATENDER AGORA' (cross-docking) navega para /shipping/orders/:id, rota inexistente (`rota_sem_destino_ou_quebrada`) — 9262315 (#199)
- Armazenamento: fila de roteirização com itens fictícios e defaults inventados (`mock_ou_placeholder_em_producao`) — beb469c fix: apaga hooks simulados, remove leitura falsa da balanca e usa a fila real de armazenagem (E-161) (#235)
- Balança simulada com Math.random (useWeightScale) sem uso; a balança viva é useBalanca (`dado_simulado_math_random`) — beb469c (PR #235)
- Biblioteca @dnd-kit/core (drag and drop) (`docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:799`) — c3a6f5b
- Biblioteca @dnd-kit/sortable (`docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:800`) — c3a6f5b
- Biblioteca @dnd-kit/utilities (`docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:801`) — c3a6f5b
- Bitrix24/Lalamove: URL de webhook com token hardcoded no bundle do frontend, cliente sem uso (`integracao_simulada_sem_modo_real`)
- Botão 'Continuar/Resolver Divergência' do recebimento leva a rota inexistente /recebimento/conferencia/:id (`rota_sem_destino_ou_quebrada`) — 5088aff fix(rotas): conferencia recebimento e detalhe inventario ciclico (F013/F025/F026) (#195)
- Botões 'Continuar' / 'Resolver Divergência' navegam para /recebimento/conferencia/:id, rota inexistente (a real é /conferencia) (`rota_sem_destino_ou_quebrada`) — 5088aff (#195)
- CI falha em regressão do baseline i18n (`docs/PLANO_MELHORIAS_2026.md:27`) — 326ffe1 (#129)
- Checklist de volumes e timeline da expedição são dados fixos (`mock_ou_placeholder_em_producao`) — b90ed83 (#214) fix(expedicao): substitui KPIs e paineis mockados por dados reais (F105)
- Clique no card de recebimento leva a /recebimento/:id, rota inexistente (`rota_sem_destino_ou_quebrada`) — 9262315 fix: registra rotas de detalhe faltantes (F053/F054/F070) (#199)
- Compra na loja de gamificação registra transação sem descontar pontos (`outro`) — 650944d (PR #294) + supabase/migrations/20261125120000_SEC_guarda_xp_pontos.sql
- Conclusão de putaway e picking usa status 'concluido'/'cancelado' fora do enum (`outro`) — ff24771 "fix(picking): usa valores corretos do enum status_tarefa (concluida/cancelada) (#181)"
- Conferência de recebimento: balança fixada como desconectada (balancaConectada={false}) (`todo_fixme_funcional`) — a285323 (#168) fix: integra balança real na conferência de recebimento
- Configuração de alertas é só leitura e manda editar a tabela (`ui_sem_submit_ou_botao_inerte`) — 0db6aec (PR #355)
- Configuração de merge do repo (`docs/agentes/github-ci.md:29-30`)
- Contagem de volumes (triagem e conferência): botão 'Log' inerte e ID 'Blockchain' aleatório (`mock_ou_placeholder_em_producao`) — 47c5129 (#269) — removido
- Contagem de volumes: 'Blockchain ID' aleatório a cada render (`dado_simulado_math_random`) — 47c5129 fix: remove ID falso e botão morto da cadeia de custódia (QUAL-01) (#269)
- Contagem de volumes: botão 'Log' (histórico) inerte (`ui_sem_submit_ou_botao_inerte`) — 47c5129 (#269) fix: remove ID falso e botão morto da cadeia de custódia (QUAL-01)
- Cotação/rastreio de transportadora com tarifas fixas (useCarrierIntegration) sem uso (`integracao_simulada_sem_modo_real`) — beb469c (PR #235)
- Cross-docking navega para /shipping/orders/:id, rota inexistente (`rota_sem_destino_ou_quebrada`) — 9262315 "fix: registra rotas de detalhe faltantes (F053/F054/F070) (#199)"
- CycleCountPage (cycle-count/) é stub sem rota — duplicata morta de /inventario (`pagina_orfa`) — 50bad1a (PR #134)
- Dashboard inicial: monitor de saúde com latência aleatória e status fixos (`dado_simulado_math_random`) — 81dfeb7 fix: status do sistema e permissoes deixam de mentir ao operador (#262)
- Dashboard inicial: ocupação de Boxes derivada como 82% da taxa global (`mock_ou_placeholder_em_producao`) — 6e7ba57 fix: remove tendencias inventadas e calcula ocupacao real por tipo (E-153) (#227)
- Deploy de edge functions é manual (sem workflow) (`docs/estado/EVIDENCIAS.md:397-398; docs/agentes/edge-functions.md:114-115`) — ed69d44 (#297), refinado em #324 e #341
- Dois manifests PWA conflitantes (`outro`) — 349d2fc chore(seo): manifest único, robots/sitemap só com rotas públicas e og:image própria (E-184) (#255)
- E2E smoke do qa.yml instala só o chromium, mas o Playwright roda 5 projetos (`outro`) — #187 (8034b03) e #189 (524a79b)
- E2E smoke tests/e2e/routes-smoke.spec.ts em job Playwright no qa.yml (`docs/PLANO_MELHORIAS_2026.md:50`)
- Edge function stock-alert (Alerta de Estoque) (`docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:600`) — 26729db (#146) e 80e5d4a (#147) corrigiram a query quebrada; 0db6aec (#355) ligou às regras de alertas_config; e4492fa/a
- Edge functions triage-start, triage-complete e quality-control NÃO existem (`docs/agentes/regras-dominio.md:34-35`)
- Enum tipo_evento_rastreamento_v2 e tabelas setores_checkpoint/recuperacao_materiais sem consumidor (`tabela_sem_consumidor`) — 7663d53 (PR #356)
- Expedição: 'Escanear' na conferência de volumes sem ação (`ui_sem_submit_ou_botao_inerte`) — b90ed83 (#214) fix(expedicao): substitui KPIs e paineis mockados por dados reais
- Expedição: banner de segurança com 0% divergências / 99.8% SLA fixos e checklist de volumes fictício (`mock_ou_placeholder_em_producao`) — b90ed83 fix(expedicao): substitui KPIs e paineis mockados por dados reais (F105) (#214)
- Externalizar prompt de IA da função scanner-ocr (`docs/PLANO_MELHORIAS_2026.md:52`) — PR #159 (citado em docs/PLANO_MELHORIAS_2026.md:52, 2026-11-21)
- Fase 2: DEFAULT current_tenant_id() nas tabelas raiz (`docs/PLANO_MELHORIAS_2026.md:20`) — ffa3b97 (#173); f97a67e (#323)
- Fase 2: backfill tenant_id para tenant default (`docs/PLANO_MELHORIAS_2026.md:20`) — ffa3b97 (#173)
- Fase 2: políticas RLS por tenant (`docs/PLANO_MELHORIAS_2026.md:20`) — ffa3b97 (#173); f97a67e (#323)
- Fase 2: tenant_id UUID nas 15 tabelas raiz (`docs/PLANO_MELHORIAS_2026.md:20`) — ffa3b97 / #173 (fase 2); migrations 20261122141000 (fase 3) e 20261127090000 (endurecer) completam o fechamento
- Fila de armazenamento e capacidade de posição são hardcoded (`mock_ou_placeholder_em_producao`) — beb469c "fix: apaga hooks simulados ... usa a fila real de armazenagem (E-161) (#235)"
- Filtros salvos (saved_filters) construídos em 3 lugares e nenhum ligado (`tabela_sem_consumidor`) — f1e385b (#359)
- Histórico de defeitos da triagem é mock hardcoded (`mock_ou_placeholder_em_producao`) — 5ca4583 (PR #164)
- Histórico de versões de entidades (entity_versions) sem consumidor vivo (`tabela_sem_consumidor`) — Migration 20261127200000_WMS_entity_versions.sql + feature de produtos (PR não identificado por git log -S nesta sessão;
- Hooks de hardware e transportadora só mockados e sem uso (useCarrierIntegration, useWeightScale, useRFID) (`integracao_simulada_sem_modo_real`) — beb469c (#235)
- Hooks de hardware simulados sem modo real (RFID, balança, impressão de código de barras) (`integracao_simulada_sem_modo_real`) — beb469c (#235)
- Hooks de logística/estoque com valores fixos (frete, estoque de segurança, ponto de pedido) (`mock_ou_placeholder_em_producao`) — beb469c (#235)
- Impressão de código de barras com barras aleatórias (useBarcodePrint) sem uso (`dado_simulado_math_random`) — beb469c (PR #235)
- Iniciar triagem navega para /triagem/:id, rota inexistente (`rota_sem_destino_ou_quebrada`) — fa53520 (PR #196, F032)
- InventarioCiclico navega para /inventario/:id (Continuar/Ver detalhes) sem rota (`rota_sem_destino_ou_quebrada`) — 5088aff (#195)
- InventoryReportPage é stub sem rota (`pagina_orfa`) — 50bad1a4ec7979420da722b4af24a647864c4671 (PR #134)
- Inventário Cíclico: aba de configuração com inputs não controlados e 'Salvar Configurações' inerte (`ui_sem_submit_ou_botao_inerte`) — 1a01222 (#354) feat: aba de configuracoes do inventario grava de verdade e aplica a tolerancia de divergencia
- Inventário de módulos do relatório Enterprise aponta para shims de 2 linhas e caminhos errados (`src/docs/REPORTE_AUDITORIA_ENTERPRISE.md:28-52,61`) — 50bad1a
- Leitor RFID simulado com Math.random (useRFID) nunca ligado à UI (`dado_simulado_math_random`) — beb469c (PR #235)
- LocationDetailPage é stub sem rota /posicoes/:id (`pagina_orfa`) — 50bad1a (PR #134)
- LocationsPage (locations/) é stub sem rota — duplicata morta de /posicoes (`pagina_orfa`) — 50bad1a (PR #134)
- LotDetailPage é stub sem rota /lotes/:id (`pagina_orfa`) — 50bad1a (PR #134)
- LotsPage (lots/) é stub sem rota — duplicata morta de /lotes (`pagina_orfa`) — 50bad1a (PR #134)
- Manifest PWA com id/scope/lang/categories (`docs/PLANO_MELHORIAS_2026.md:19`) — 349d2fc (#255)
- Migration 20251230000002_create_feature_flags_table.sql (`docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:158`) — 82528aa / PR #350 (feat: painel de funcionalidades (feature flags) com tabela, RLS e tela admin)
- Migration de feature_flags cita tabela 'roles' e coluna role_id que não existem (`edge_function_tabela_inexistente`)
- MovementReportPage é stub sem rota (`pagina_orfa`) — 50bad1a4ec7979420da722b4af24a647864c4671 (PR #134)
- Multi-tenant Fase 2 (tenant_id nas ~15 tabelas raiz + RLS por tenant) pendente (`docs/agentes/regras-dominio.md:66-67`) — ffa3b97 (#173), 642a226 (#174), f97a67e (#323)
- Multi-tenant só na Fase 1: nenhuma tabela de negócio tem tenant_id (`outro`) — PR #173 (commit ffa3b97, 2026-11-22)
- Módulo products/ órfão: ProductsPage lista produtos mas nenhuma rota a carrega (`pagina_orfa`) — 50bad1a4ec7979420da722b4af24a647864c4671 (PR #134)
- Navegação para /recebimento/:id (lista de recebimentos e Scanner) sem rota correspondente (`rota_sem_destino_ou_quebrada`) — 9262315 (#199)
- Navegação para /triagem/:id em 4 pontos, mas não existe rota com parâmetro — cai no 404 (`rota_sem_destino_ou_quebrada`) — fa53520 (#196)
- Nenhuma migration habilita pg_cron/pg_net nem agenda job (zero cron.schedule) (`automacao_sem_agendamento`)
- Não existe diretório github/ (sem ponto); workflows legados não encontrados (`outro`)
- OpenAPI aponta servidor para projeto Supabase diferente do oficial (`outro`) — 2281188 (PR #144)
- POD/registro de entrega é placeholder: registrarEntrega só mostra toast (`mock_ou_placeholder_em_producao`) — 9e239dd (#192) fix(expedicao): romaneio sai de rascunho - confirmar + registrar entrega real (F008/F009/F011)
- Pedidos: 'Novo Pedido' e 'Gerenciar' sem ação (`ui_sem_submit_ou_botao_inerte`) — 8e0a4d9 (#231) feat: kanban de pedidos com arraste, transicoes validadas e criacao com Zod (E-157)
- Picking: confirmação aceita qualquer código e não baixa estoque (`mock_ou_placeholder_em_producao`) — 2c4d782 "fix(picking): valida o codigo escaneado contra o produto da tarefa (#185)" e eae0208 "fix(picking): RPC transac
- Policy INSERT WITH CHECK (true) sem TO em audit_log continua ativa: anon pode gravar na trilha de auditoria (`tabela_sem_rls_ou_policy`) — 20261126180000_SEC_revoke_anon_dml.sql (commit b3c1d49, PR #320 — 'fix: anon perde INSERT/UPDATE/DELETE em todas as tabe
- Ponto de pedido e estoque de segurança com demanda fixa 10 (useReorderPoint, useSafetyStock, useLeadTime) sem uso (`mock_ou_placeholder_em_producao`) — beb469c (PR #235)
- Previsão de demanda 'IA': giro aleatório quando falta dado e projeção com ruído (`dado_simulado_math_random`) — 5ca4583 fix(qualidade): charts e historico de triagem com dados reais em vez de mock (#164)
- ProductDetailPage é stub gerado ('Conteúdo da página ProductDetailPage') sem rota /produtos/:id (`pagina_orfa`) — 50bad1a4ec7979420da722b4af24a647864c4671 (PR #134)
- Produtividade: gráfico de evolução com valores aleatórios (`dado_simulado_math_random`) — 5ca4583 (#164)
- Produtos: sem editar/excluir na UI (updateProduto/deleteProduto sem uso) (`hook_ou_service_sem_uso`) — 1a29e22 (#233)
- Página de Triagem (`docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:304`) — fa53520
- Página órfã src/pages/Error.tsx (`docs/estado/EVIDENCIAS.md:270`) — 50bad1a docs: FRONT-01 executado - 34 paginas orfas removidas com prova byte-a-byte (#134)
- Página órfã src/pages/Maintenance.tsx (`docs/estado/EVIDENCIAS.md:271`) — 50bad1a docs: FRONT-01 executado - 34 paginas orfas removidas com prova byte-a-byte (#134)
- Página órfã src/pages/admin/AuditLogs.tsx (`docs/estado/EVIDENCIAS.md:286`) — 50bad1a (#134)
- Página órfã src/pages/alerts/AlertsPage.tsx (`docs/estado/EVIDENCIAS.md:284`) — 50bad1a
- Página órfã src/pages/cycle-count/CycleCountPage.tsx (`docs/estado/EVIDENCIAS.md:285`) — 50bad1a (#134)
- Página órfã src/pages/receiving/ReceivingPage.tsx (`docs/estado/EVIDENCIAS.md:283`) — 50bad1a (#134)
- Páginas placeholder e wrappers mortos duplicando telas do domínio (`pagina_orfa`) — 50bad1a4ec7979420da722b4af24a647864c4671 (#134) — 'docs: FRONT-01 executado - 34 paginas orfas removidas com prova byte-
- Páginas roteadas placeholder: /admin/integracoes, /pedidos/:id, /clientes/:id, /armazens/:id (`src/pages/admin/IntegrationsPage.tsx:4-15; src/pages/orders/OrderDetailPage.tsx:`) — PR #161 (3b8fbde) e PR #230 (4115013)
- Páginas órfãs com botões inertes: ProductsPage ('Novo Produto') e AuditLogs ('Ver JSON') (`pagina_orfa`) — 50bad1a (#134)
- Páginas órfãs src/pages/auth/ (Profile, Settings) (`docs/estado/EVIDENCIAS.md:287`) — 50bad1a (#134)
- Páginas órfãs src/pages/error/ (NotFoundPage, ForbiddenPage) (`docs/estado/EVIDENCIAS.md:282`) — 50bad1a (#134)
- Páginas órfãs src/pages/locations/ (LocationsPage, LocationDetailPage) (`docs/estado/EVIDENCIAS.md:281`) — 50bad1a (PR #134) 'docs: FRONT-01 executado - 34 paginas orfas removidas com prova byte-a-byte'
- Páginas órfãs src/pages/lots/ (LotsPage, LotDetailPage) (`docs/estado/EVIDENCIAS.md:280`) — 50bad1a (PR #134)
- Páginas órfãs src/pages/products/ (ProductsPage, ProductDetailPage) (`docs/estado/EVIDENCIAS.md:277`) — 50bad1a (PR #134)
- Páginas órfãs src/pages/reports/ (ReportsPage, InventoryReportPage, MovementReportPage, TurnoverReportPage, ValuationReportPage) (`docs/estado/EVIDENCIAS.md:278`) — 50bad1a (#134)
- Páginas órfãs src/pages/suppliers/ (SuppliersPage, SupplierDetailPage) (`docs/estado/EVIDENCIAS.md:279`) — 50bad1a
- ReceivingPage (receiving/) é stub sem rota — duplicata morta de /recebimento (`pagina_orfa`) — 50bad1a (PR #134)
- Regra rollback_ratio (crítico, piso de 100 transações) (`docs/PLANO_MELHORIAS_2026.md:41`)
- Regra: segredos só por Deno.env.get; sem SQL cru do cliente (`docs/agentes/edge-functions.md:90`) — e8f9298 (fix(seguranca): remove edge function migrate-helper (expunha service_role), #182)
- ReportsPage (reports/) é stub sem rota — módulo reports/ inteiro sem acesso (`pagina_orfa`) — 50bad1a4ec7979420da722b4af24a647864c4671 (PR #134)
- Romaneio nasce 'rascunho' e não há ação para 'confirmado' (`outro`) — 9e239dd (#192) fix(expedicao): romaneio sai de rascunho - confirmar + registrar entrega real (F008/F009/F011)
- Romaneio é criado sem itens (romaneio_itens nunca inserido) (`outro`) — b88ceba (#215) feat(romaneios): cria itens da entrega no romaneio e exige itens para confirmar
- Script npm i18n:hardcoded + job no qa.yml (`docs/PLANO_MELHORIAS_2026.md:27`)
- Script typecheck com projetos explícitos (`README.md:59 \| README_PT.md:59`) — ffabe15 — fix(ci): typecheck compila de verdade e corrige 21 erros herdados (#183)
- Serviço remoto src/lib/featureFlags.ts nunca é importado (`hook_ou_service_sem_uso`) — 82528aa feat: painel de funcionalidades (feature flags) com tabela, RLS e tela admin (#350) — 26/11/2026, ancestral conf
- Solicitação de ajuste envia '' em lote_id/posicao_id (UUID) e pede ID de produto digitado (`outro`) — 5555aa6 (PR #349)
- Status de entrega entregue (`docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:441`) — ce7924f (#216) feat(romaneios): registra entrega real e reflete o progresso no romaneio
- Status de romaneio `confirmado` (`docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:429`)
- Status de romaneio `em_transito` (`docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:430`)
- SupplierDetailPage é stub sem rota (`pagina_orfa`) — 50bad1a (PR #134)
- SuppliersPage (suppliers/) é stub sem rota — módulo suppliers/ sem acesso (`pagina_orfa`) — 50bad1a4ec7979420da722b4af24a647864c4671 (PR #134)
- Sync Mercado Livre e TOTVS dependem de colunas ml_item_id/totvs_product_id inexistentes em products (`edge_function_tabela_inexistente`) — 3b8fbde (#161)
- Tabela inventario_config (Configurações de inventário) (`docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:983`) — 1a01222 feat: aba de configuracoes do inventario grava de verdade e aplica a tolerancia de divergencia (#354)
- Tabela sem consumidor: inventario_config (`docs/estado/EVIDENCIAS.md:65`) — 1a01222 (#354)
- Tabela sem consumidor: recuperacao_materiais (`docs/estado/EVIDENCIAS.md:66`) — 7663d53 feat: setor de conserto passa a gravar de verdade (#356)
- Tabela sem consumidor: setores_checkpoint (`docs/estado/EVIDENCIAS.md:67`)
- Tela /conferencia roteada sem :id nunca carrega um recebimento (`rota_sem_destino_ou_quebrada`) — 5088aff fix(rotas): conferencia recebimento e detalhe inventario ciclico (F013/F025/F026) (#195)
- Tela /transportadoras simula rastreio com Math.random e não chama nenhuma edge function (`dado_simulado_math_random`) — 5cdd8ec (fix(qual01): rastreio real via carrier-track + codigo de onda sem colisao, #167)
- Testes Deno _shared/prometheus_test.ts (5 testes) (`docs/OBSERVABILIDADE.md:137-142`) — ad723f5 (#333) — ci: roda os 49 testes Deno das edge functions no Quality Gate
- Todas as integrações de marketplace/ERP gravam log em integration_logs, tabela inexistente (`edge_function_tabela_inexistente`) — 3b8fbde (#161)
- Transportadoras: rastreio 100% simulado no front, sem chamar a edge real (`integracao_simulada_sem_modo_real`) — 5cdd8ec fix(qual01): rastreio real via carrier-track + codigo de onda sem colisao (#167)
- Triagem: 'Pareto de Defeitos' com contagens fixas (`mock_ou_placeholder_em_producao`) — 5ca4583 (#164) fix(qualidade): charts e historico de triagem com dados reais em vez de mock
- Triagem: 'Índice de Fornecedores' com fornecedores e scores inventados (`mock_ou_placeholder_em_producao`) — 5ca4583 (#164) fix(qualidade): charts e historico de triagem com dados reais em vez de mock
- Triagem: gráfico 'Tendência de Qualidade x Volume' gerado com Math.random (`dado_simulado_math_random`) — 5ca4583 (#164) fix(qualidade): charts e historico de triagem com dados reais em vez de mock
- TurnoverReportPage é stub sem rota (`pagina_orfa`) — 50bad1a4ec7979420da722b4af24a647864c4671 (PR #134)
- Typecheck sem erros (`docs/PLANO_MELHORIAS_2026.md:13`)
- ValuationReportPage é stub sem rota (`pagina_orfa`) — 50bad1a4ec7979420da722b4af24a647864c4671 (PR #134)
- Varredura de marcadores: 0 TODO/FIXME/XXX/HACK/WIP em src/ e supabase/functions (`outro`)
- Workflows agendados do GitHub não disparam nenhuma edge function nem RPC de manutenção (`automacao_sem_agendamento`)
- Zod coverage: 212 functions com body (`.qa-report/zod-coverage.md:4`)
- Zod coverage: 244 edge functions no total (`.qa-report/zod-coverage.md:3`) — commit 602f804 (#366, 'envelope de erro 422 unico + 20 stubs') alterou scripts/audit-zod.mjs/edge functions antes do reg
- alert-expiration lê location_stock e grava alerts, ambas inexistentes (`edge_function_tabela_inexistente`) — b6fac32 (#149) 'fix: alert-expiration no schema PT real (lotes) + cron diario'; credenciais do cron endurecidas em a5a25
- alert-expiration sem agendamento e sobre tabelas inexistentes (`edge_function_tabela_inexistente`) — b6fac32
- check-expiration lê lots inexistente (`edge_function_tabela_inexistente`) — 1637f78 (#362) 'chore: remove check-expiration, fonte morta que consultava lots'
- check-expiration sem agendamento e sobre tabela 'lots' inexistente (`edge_function_tabela_inexistente`) — 1637f78 (remove check-expiration, #362); b6fac32 (fix: alert-expiration no schema PT real + cron diário, #149)
- check-expiration usa lots inexistente (`docs/estado/EVIDENCIAS.md:145`) — 1637f78 (#362)
- current_tenant_id() existe, mas nenhuma policy, DEFAULT ou função o usa (`hook_ou_service_sem_uso`) — PR #173 (commit ffa3b97, 2026-11-22)
- db-alert-monitor (alerta WAL/rollback/deadlock) sem nenhum agendador (`automacao_sem_agendamento`)
- entity_versions: SELECT e INSERT (true) para PUBLIC, inclusive anon, sobre o snapshot completo de qualquer entidade (`tabela_sem_rls_ou_policy`) — b907903 (#330) + f308fcf (#331) — 'feat: entrega o historico de versoes (entity_versions)'
- error/NotFoundPage duplica src/pages/NotFound.tsx e nunca é carregada (`pagina_orfa`) — 50bad1a (PR #134)
- feature_flags ausente dos tipos gerados e sem GRANT explícito (`tabela_sem_rls_ou_policy`)
- get_dashboard_metrics (leitor das MVs) sem consumidor na UI (`hook_ou_service_sem_uso`)
- integration-amazon grava em integration_logs inexistente (`edge_function_tabela_inexistente`) — 20261121161500_ERP01_integration_backbone.sql (#161) + 8874e2a (#296)
- integration-ifood grava em integration_logs inexistente (`edge_function_tabela_inexistente`) — 20261121161500_ERP01_integration_backbone.sql (#161) + 8874e2a (#296)
- integration-mercado-livre grava em integration_logs inexistente (`edge_function_tabela_inexistente`) — 20261121161500_ERP01_integration_backbone.sql (#161) + 8874e2a (#296)
- integration-rappi grava em integration_logs inexistente (`edge_function_tabela_inexistente`) — 3b8fbde (#161) — fix: destrava integracoes ERP/marketplace (typecheck + backbone migration)
- integration-sap grava em integration_logs inexistente (`edge_function_tabela_inexistente`) — 3b8fbde (#161)
- integration-totvs grava em integration_logs inexistente (`edge_function_tabela_inexistente`) — 3b8fbde (#161)
- inventario/estado/banco.json (`docs/estado/scripts-autonomos.md:29; inventario/estado/README.md:9,39`) — PR #357 (chore(estado): atualiza inventario do estado real) e anteriores (#311,#293,#292,#290)
- pg_cron/pg_net indisponíveis — sem agendamento interno do monitor de saúde (`docs/PLANO_MELHORIAS_2026.md:41`) — 0cf906b (#137) chore: AUTO-01 agenda monitor de saude do banco (db-health-check) via pg_cron
- refresh_dashboard_materialized_views sem agendamento e inexecutável por cron (`automacao_sem_agendamento`)
- reorder-check grava em reorder_suggestions inexistente (`edge_function_tabela_inexistente`) — 79577c0 (#138) cria as tabelas; 7b250a1 (#139) cria o cron.schedule
- reports usa lot_tracking, receiving_documents, shipments, stock_balances e RPC get_inventory_summary inexistentes (`docs/estado/EVIDENCIAS.md:175; docs/estado/EVIDENCIAS.md:203`) — 52fe7d7
- src/pages/ com Dashboard.tsx e Estoque.tsx (`docs/ARCHITECTURE.md:184`) — 50bad1a
- src/pages/DashboardPage.tsx (dashboard legado com dados simulados) morto; rota / usa features/dashboard (`pagina_orfa`) — 50bad1a (PR #134)
- src/pages/Error.tsx (tela 'Erro Inesperado') sem rota e sem importador (`pagina_orfa`) — 50bad1a (PR #134)
- src/pages/Maintenance.tsx ('Em Manutenção', 'Previsão: 30 minutos' fixo) sem rota (`pagina_orfa`) — 50bad1a (PR #134)
- src/pages/admin/AuditLogs.tsx (195 linhas, tabela + export CSV) morto; /admin/auditoria usa AuditLogPage (`pagina_orfa`) — 50bad1a (#134)
- src/pages/auth/Profile.tsx tem 0 bytes (`pagina_orfa`) — 50bad1a (#134)
- src/pages/auth/Settings.tsx tem 0 bytes (`pagina_orfa`) — 50bad1a (#134)
- stock-alert (chamado pelo cron-daily) usa RPC e tabela inexistentes (`edge_function_rpc_inexistente`) — 26729db
- stock-alert chama RPC get_min_stock_threshold e grava stock_alerts, ambos inexistentes (`edge_function_rpc_inexistente`) — 26729db (#146) e 0db6aec (#355)
- tabelas_orfas (`inventario/estado/README.md:21-23`) — 5a77f89 (#357)
- typecheck/type-check verificam tsconfig.app.json e tsconfig.node.json (`docs/AUTOMACAO_LOCAL.md:41`) — ffabe15 (#183) — fix(ci): typecheck compila de verdade e corrige 21 erros herdados

## Regrediram (40)

Itens que estavam implementados em 20/11 e deixaram de estar no HEAD.

### Arquivo de configuração tailwind.config.ts

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:1083` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - O artefato tailwind.config.ts citado por documentação legada não existe mais; a função equivalente foi preservada em src/index.css (@theme), então não houve perda de funcionalidade, só do arquivo específico
- **Evidência no HEAD:**
  - `ls tailwind.config.ts` falha: arquivo não existe mais no HEAD
  - `git log --oneline -- tailwind.config.ts` mostra o último commit que o tocou como 16c31ba, que migrou o projeto para Tailwind 4 (package.json:217 "tailwindcss": "^4.3.5")
  - src/index.css:1 @import "tailwindcss"; :30 @theme { ... } e :95-129/:574-594 @keyframes — a configuração (tokens, keyframes, animation) foi movida para dentro do CSS, modelo CSS-first do Tailwind v4

### Radix Toast

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:81` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - @radix-ui/react-toast permanece como dependência morta em package.json:102
- **Evidência no HEAD:**
  - git log --follow -- src/components/ui/toast.tsx mostra remoção em c81721e 'refactor: uma unica regiao de toast via sonner (E-177) (#244)'
  - git show c81721e --stat: deleted src/components/ui/toast.tsx (122 linhas) e src/components/ui/toaster.tsx (31 linhas); AppProviders.tsx perde o <Toaster/> do Radix
  - grep -rln '@radix-ui/react-toast' src supabase → nenhum resultado: a dependência ainda está em package.json:102 ("@radix-ui/react-toast": "^1.3.1") mas não é mais importada por nenhum arquivo

### Sem nightly.file nem callback shell no repo

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:31` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Confirma-se a ausência declarada (item já era 'ausente' por design, sem file/callback no repo); timer systemd fica fora do repo, não verificável
- **Evidência no HEAD:**
  - scripts/automation.config.json: bloco 'nightly' aparece só em automation:nightly alias e em 'triggers': [...,"nightly"] no registration 'core'; não há bloco nightly com chave 'file'
  - scripts/automation.mjs:268 onlyKeys(c.nightly, ["command","file"], ...); :270-273 valida command obrigatório, file opcional; :555-558 só verifica encadeamento se c.nightly.file existir
  - grep 'nightly' no repo: só scripts/automation.config.json, automation.mjs, automation.unit.mjs, ai-context/gerar.unit.mjs, inventario/ia/*.json, package.json, docs/AUTOMACAO_LOCAL.md — nenhum script shell de callback

### Senha de produção hardcoded em apply_rls_helper.cjs:18

- **Fonte:** `docs/agentes/banco.md:102-106` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - AGENTS.md:27 continua com a afirmação desatualizada sobre senha hardcoded em scripts/apply_rls_helper.cjs:18; precisa ser corrigida/removida
- **Evidência no HEAD:**
  - scripts/apply_rls_helper.cjs (21 linhas) linha 6: const dbUrl = process.env.DATABASE_URL — NÃO HÁ MAIS connection string hardcoded; linha 18 hoje é só '});' de fechamento do spawnSync
  - git log mostra commit 4df3f7b 'fix(seguranca): remove senha DB exposta + bloqueia webauthn sem JWT (F072/F007/F042) (#191)' como única alteração relevante do arquivo desde 52b02f6

### 4 testes verdes em src/plugins/**tests**/registry.test.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:28` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - 'Verde' continua NÃO VERIFICADO (sem node_modules instalado para rodar vitest)
  - Registry continua sem nenhum consumidor fora dos próprios testes — parece código não usado pelo app em produção
- **Evidência no HEAD:**
  - src/plugins/**tests**/registry.test.ts:22,29,44,56 — 4 casos it() continuam presentes (semver, registra/ativa/desativa, host desatualizado, dispatch com isolamento)
  - grep -rln 'plugins/registry' em src/ fora de **tests** — vazio: nenhum arquivo do app importa o registry testado

### App mobile PWA (instalável, service worker, modo offline)

- **Fonte:** `docs/ROADMAP.md:12` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - offline.html é precacheado mas nunca usado como fallback de navegação (navigateFallback aponta para /index.html)
  - Instalabilidade e funcionamento do SW em produção seguem não verificáveis estaticamente (dependem do host de deploy, que AGENTS.md marca como NÃO VERIFICADO)
- **Evidência no HEAD:**
  - vite.config.ts:73-126 — VitePWA ativo só em production, registerType autoUpdate, filename sw.js
  - vite.config.ts:80-82 — manifest:false com comentário explícito 'Manifest único: public/manifest.json ... Desligado aqui para não gerar /manifest.webmanifest divergente' (commit 349d2fc 'chore(seo): manifest único...')
  - index.html:60 — único <link rel="manifest" href="/manifest.json">, sem referência a manifest.webmanifest

### Baseline: 245 Edge Functions totais

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:65` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Baseline de 245 em docs/PLANO_MELHORIAS_2026.md:65 continua desatualizado (hoje 247, não 245 nem 248); não é funcionalidade, é número de referência em doc histórico
- **Evidência no HEAD:**
  - `ls supabase/functions/*/index.ts \| wc -l` = 247 no HEAD atual (era 248 no commit 1412962 segundo lacuna antiga; baseline documentado continua 245)
  - base_fatos_head.md:164 confirma 'total 247' funções no índice regerado

### Cardinalidade capada em 20 séries na função metrics

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:40` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Função metrics ainda sem chamador no repo: grep por scrape config/invoke em src, .github e migrations não achou nada
- **Evidência no HEAD:**
  - supabase/functions/metrics/index.ts:111 topOps = [...perOp.entries()].sort(...).slice(0, 20)

### Command Palette CMD+K consolidada

- **Fonte:** `.lovable/plan.md:20` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - 'Ações de sistema' continuam sendo apenas navegação para rotas, mesma limitação antiga
- **Evidência no HEAD:**
  - src/components/common/GlobalSearch.tsx:29 if (e.key === "k" && (e.metaKey \|\| e.ctrlKey))
  - src/components/common/GlobalSearch.tsx:8 lazy import de GlobalSearchDialog
  - src/components/common/GlobalSearchDialog.tsx: busca no banco em produtos/lotes/posicoes_estoque, todas com .limit(3)

### Component Library Base Radix UI (shadcn/ui)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:57` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - components.json aponta para tailwind.config.ts, que não existe mais desde o commit 16c31ba (25/11/2026) — regressão introduzida pela migração do Tailwind v4, ainda não corrigida em components.json no HEAD
  - 5 componentes base do radix/shadcn (input-otp, resizable, drawer, aspect-ratio, context-menu) continuam sem uso real em src/ — lacuna antiga, inalterada
- **Evidência no HEAD:**
  - src/components/ui/ continua com os componentes Radix em uso (dialog, avatar, checkbox, alert-dialog, accordion etc. todos com múltiplos importadores)
  - components.json:7 ainda declara "config": "tailwind.config.ts", mas esse arquivo NÃO existe mais no HEAD (removido no commit 16c31ba 'migra tailwind 3.4.17 para 4.3.5 via codemod oficial #298') — `find . -maxdepth 1 -iname tailwind.config*` não retorna nada; a config agora é CSS-first em src/index.css (@theme, @import "tailwindcss")
  - input-otp, resizable, drawer, aspect-ratio, context-menu continuam sem importador em src/ (grep -rl não retornou nada), mesma lacuna antiga

### Componente Centro de Notificações (NotificationCenter.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:580` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Componente continua >150 linhas (204) e com texto hardcoded fora de t() — mesmas lacunas antigas, levemente piores em linhas
- **Evidência no HEAD:**
  - src/components/notifications/NotificationCenter.tsx agora tem 204 linhas (era 198; segue acima do limite de 150 da convenção estoki-v2)
  - linha 174: texto 'Nenhuma notificação' continua hardcoded em PT fora de t()
  - Cadeia de chamada inalterada: Header.tsx renderiza <NotificationCenter/>, AppLayout usa Header, App.tsx:27 rota '/' carrega AppLayout

### Curva ABC: A 80% / B 15% / C 5%

- **Fonte:** `docs/agentes/regras-dominio.md:47` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Classificação por valor de estoque, não por 'movimento' como diz a regra de domínio
  - Hook duplicado e morto em src/hooks/useABCAnalysis.ts continua
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useCurvaABC.ts:128,130,132 percentual_acumulado <= 80 → A; <= 95 → B; senão C
  - Hook usado por src/features/analytics/pages/ABCAnalysisPage.tsx
  - src/hooks/useABCAnalysis.ts ainda existe com a mesma regra, mas sem importador fora de si mesmo (continua código morto)

### Enum onda de picking: pendente\|em_andamento\|concluida\|cancelada

- **Fonte:** `docs/agentes/regras-dominio.md:23` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Tabela ainda é ondas_separacao, não ondas_picking
  - UI ainda só dispara transição para em_andamento
- **Evidência no HEAD:**
  - supabase/migrations/20251216160741_32595229-5a1f-47ac-b397-6f6efefc149e.sql:2 CREATE TYPE public.status_onda AS ENUM ('pendente','em_andamento','concluida','cancelada')
  - mesma migration :20 ondas_separacao.status status_onda DEFAULT 'pendente'
  - src/pages/Ondas.tsx:43-54 statusConfig com os 4 status; Ondas.tsx:135 só transiciona para em_andamento (sem ação para concluida/cancelada)

### Enum troca/devolução: aberto\|em_analise\|aprovado\|recusado\|em_transito\|recebido\|finalizado

- **Fonte:** `docs/agentes/regras-dominio.md:27` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Status 'recebido' continua inalcançável pela UI: mapUIStatusToDB só gera em_transito para 'enviado' (RegistroCard.tsx:35-37); mapStatusToUI também colapsa 'recebido' em 'enviado' (linha 26) — defeito de QA ainda presente, não corrigido
- **Evidência no HEAD:**
  - supabase/migrations/20251220131534_db6fc727-...sql:5 CREATE TYPE public.status_registro_td AS ENUM ('aberto','em_analise','aprovado','recusado','em_transito','recebido','finalizado')
  - src/components/trocas/RegistroCard.tsx:19-30 mapStatusToUI mapeia os 7 valores; :32-40 mapUIStatusToDB mapeia 'enviado'->'em_transito' e nunca produz 'recebido'
  - src/hooks/useTrocasDevolucoes.ts:136-153 atualizarStatus grava status e datas de análise/resolução

### Enums de tarefa: status e tipo

- **Fonte:** `docs/agentes/regras-dominio.md:21-22` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Divergência front x banco em state-machines.ts continua
  - Sem GRANT explícito para tarefas nas migrations (não re-conferido linha a linha, mas não encontrado)
- **Evidência no HEAD:**
  - supabase/migrations/20251216160741_32595229-5a1f-47ac-b397-6f6efefc149e.sql:5 CREATE TYPE status_tarefa ('pendente','atribuida','em_andamento','concluida','bloqueada'); :8 CREATE TYPE tipo_tarefa; :33 CREATE TABLE tarefas; :75 ENABLE RLS; :86,89 POLICY
  - src/lib/state-machines.ts:31,33-35,39-42 ainda usa 'cancelada' e 'atrasada', que não existem no enum status_tarefa (divergência front x banco persiste)
  - src/hooks/useTarefas.ts:15,18,28,41 .from("tarefas"); src/config/menu.ts:32 entrada /tarefas

### Fluxo de trocas e devoluções em 5 etapas

- **Fonte:** `README.md:23 \| README_PT.md:23 \| docs/agentes/regras-dominio.md:13` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Etapa 'enviado' continua agrupando em_transito e recebido; status 'recebido' inalcançável pela UI (mesmo defeito de #542, ainda não corrigido)
  - GRANT explícito para trocas_devolucoes não verificado nesta sessão
- **Evidência no HEAD:**
  - src/pages/TrocasDevolucoes.tsx usa useTrocasDevolucoes; rotas /trocas e /trocas-dashboard protegidas e no menu (sidebarNavData.ts: itens 'Trocas/Devoluções' e 'Dashboard Trocas')
  - src/components/trocas/WorkflowProgress.tsx:5-10 statusWorkflow com 5 etapas: pendente, em_analise, autorizado, enviado, concluido
  - src/components/trocas-page/DetalheRegistroDialog.tsx: calcula nextUIStatus e avança via onStatusChange(mapUIStatusToDB(nextUIStatus))

### Função SQL has_role

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:163` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - O risco de 'permission denied for function has_role' para authenticated, apontado na verificação anterior, não foi corrigido por nenhuma migration até o HEAD; estado real dos GRANTs em produção continua NÃO VERIFICADO (sem ledger, sem acesso ao banco)
- **Evidência no HEAD:**
  - supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql:48 — has_role foi redefinida de novo (Fase 3 RBAC por tenant), assinatura mantida
  - grep -c 'has_role(auth.uid()' em supabase/migrations = 313 usos (era 296)
  - supabase/migrations/20260619201509_d5557536...sql:1,6 — REVOKE EXECUTE de authenticated/anon/PUBLIC em has_role, GRANT só a service_role; nenhuma migration posterior (inclusive a nova 20261122141000) devolve GRANT EXECUTE a authenticated

### Função definePlugin exportada de @/plugins/sdk

- **Fonte:** `docs/PLUGIN_SDK.md:7-23` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Função identidade (só tipagem); nenhum plugin real a usa fora do exemplo e do teste
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:77 export function definePlugin(p: EstokiPlugin): EstokiPlugin
  - tsconfig.app.json:16 "@/_": ["./src/_"]
  - src/plugins/example-plugin.ts:4,6 usa definePlugin; src/plugins/**tests**/registry.test.ts:3,30,45,58,69 importa e usa definePlugin

### Gate manual de produção via workflow_dispatch

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:12` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - O dispatch manual não controla a produção de fato: a integração Git nativa da Vercel já publica production em todo push em main (docs/agentes/deploy.md), fora do alcance do gate workflow_dispatch
  - deploy_production pode terminar verde sem deploy real quando VERCEL_TOKEN está ausente/inválido (cd.yml, step de deploy com ::warning::/exit 0) — regressão frente ao comportamento em 1412962, que falhava nesse caso
  - Qual hospedagem é a produção viva (Vercel vs Lovable) continua NÃO VERIFICADO nesta sessão (sem acesso de rede para testar as URLs)
- **Evidência no HEAD:**
  - .github/workflows/cd.yml:3-13 push em main + workflow_dispatch com input environment [staging, production]
  - .github/workflows/cd.yml:81-90 job deploy_production só com inputs.environment=='production', environment: production
  - .github/workflows/cd.yml:99-111 sai 0 com ::warning:: se VERCEL_TOKEN ausente ou inválido — o job fica verde sem publicar

### Hook useNetworkStatus (status de rede)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:786` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Hook com o nome useNetworkStatus continua não existindo; equivalente é useOnlineStatus
  - useOffline.ts continua código morto, sem nenhum importador
- **Evidência no HEAD:**
  - grep 'useNetworkStatus' em src/: zero ocorrências — nome citado na doc continua não existindo
  - src/hooks/useOnlineStatus.ts existe (equivalente real)
  - src/components/layout/header/Header.tsx:12,41 — usa useOnlineStatus

### Item #2: Zod nas 20 Edge Functions críticas, depois expandir (habilita #19)

- **Fonte:** `.qa-report/simulacao-preventiva.md:28` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - 78 funções usam GenericPayloadSchema, que aceita qualquer objeto e não valida nenhum campo — não é cobertura real, é um stub que ecoa validação
  - 1 função continua sem Zod algum
  - audit-zod.mjs continua informativo (continue-on-error no step id: zod) e fora do bloco final de gate — regressão de cobertura real não barra a PR
- **Evidência no HEAD:**
  - scripts/audit-zod.mjs agora separa 'GenericPayloadSchema' (contrato vazio, z.record(z.unknown())) de Zod real: linha ~40 'usaGenerico' e condição '(!usaGenerico \|\| /.safeParse(/.test(src))'
  - Rodando node scripts/audit-zod.mjs no HEAD: .qa-report/zod-coverage.md → 'Total de functions: 247', 'Com body: 182', 'Com Zod: 103', 'Schema genérico (GenericPayloadSchema — não valida campo): 78', 'Faltando Zod: 1'
  - supabase/functions/_shared/schemas.ts:4 ainda em zod@v3.22.4 (deno.land), front em zod ^4.6.6 (package.json:175) — divergência de versão mantida

### Logger estruturado _shared/logger.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:40` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Adoção ainda mínima (2 de ~247 funções), apesar de AGENTS.md exigir em todas
  - Ainda não existe logger_test.ts em supabase/functions/_shared/
- **Evidência no HEAD:**
  - supabase/functions/_shared/logger.ts: redact(), request.end/request.failed com duration_ms
  - grep -rl withLogging supabase/functions --include=index.ts: ainda só 2 arquivos (metrics, db-alert-monitor)

### Métrica Taxa de Ocupação

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:201` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - supabase/functions/calculate-kpis/index.ts:29 continua filtrando status === 'ocupada' (não 'ocupado'), divergindo do valor real da coluna — bug não corrigido
- **Evidência no HEAD:**
  - src/features/dashboard/hooks/useDashboard.ts: filtra posicoes_estoque por status 'ocupado' (coerente com o enum real das migrations) e calcula taxaOcupacao=posicoesOcupadas/totalPosicoes*100, consumido por Dashboard.tsx:14,src/components/dashboard/DashboardKPIs.tsx:51-54
  - supabase/migrations/20260512213303_...sql:48 e 20260619152035_...sql:183 usam 'ocupado' como valor real do status

### Prioridade de tarefa 'urgente'

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:366` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Tarefa com prioridade 'urgente' não recebe destaque visual diferenciado em /picking: Badge compara com 'critica', valor inexistente no enum prioridade_tarefa
- **Evidência no HEAD:**
  - supabase/migrations/20251216160741_...sql:11 — enum inclui 'urgente' (não existe valor 'critica' no enum)
  - src/types/tarefas.ts:37,44 — label 'Urgente' e cor vermelha
  - src/features/picking/services/pickingService.ts:17 — .order('prioridade', {ascending:false})

### Rate limiter compartilhado aplicado em boleto-generate, create-payment-intent e pix-generate

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:11` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Sem chamador no repo (src/, migrations, outras edges, CI, e2e) — rate limit protege função que não é invocada
  - Bug do fallback 'anon' não corrigido: trim() sempre string, nunca cai no ?? "anon"
  - Nenhuma das três usa withLogging
  - Deploy efetivo em produção NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/functions/boleto-generate/index.ts:6,38-39 importa rateLimit/rateLimitResponse/RateLimitPresets e chama antes do try, com key 'boleto-generate'
  - supabase/functions/create-payment-intent/index.ts:4,7-8 mesmo padrão, key 'create-payment-intent'
  - supabase/functions/pix-generate/index.ts:5 importa o mesmo rate limiter

### SEO na página `OperationalMonitorPage`

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:31` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - path do SEO continua "/operacional" mas a rota real é "/monitor" (src/App.tsx:49; src/features/analytics/pages/OperationalMonitorPage.tsx:370) — canonical e og:url apontam para URL inexistente; bug pré-existente ao commit 1412962, não corrigido no período avaliado
  - VITE_PUBLIC_SITE_URL não encontrado em .env*/CI neste checkout — fallback https://estoki.app é o que está em produção (NÃO VERIFICADO em runtime)
- **Evidência no HEAD:**
  - src/features/analytics/pages/OperationalMonitorPage.tsx:2 importa SEO
  - src/features/analytics/pages/OperationalMonitorPage.tsx:368-371 <SEO title="Dashboard Operacional" path="/operacional" ...>
  - src/pages/DashboardOperacional.tsx:1-2 reexporta OperationalMonitorPage
- **Contestação adversarial mudou o status:** Confirmado: SEO.tsx (src/components/common/SEO.tsx:12-14) teve o BASE_URL corrigido de um domínio lovable hardcoded para VITE_PUBLIC_SITE_URL com fallback https://estoki.app (git diff 1412962→HEAD em src/components/common/SEO.tsx). Isso é melhoria real e compartilhada por todas as páginas que usam <SEO>. Mas o bug específico desta página não mudou: src/features/analytics/pages/OperationalMonitorPa

### Schema Zod específico para NF-e

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - nfe-process continua lendo action/nfe_data do payload bruto (__raw) após validar com NfeActionSchema, então a validação não protege de fato o uso dos campos — mesma lacuna de antes
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:63-76 — NfeImportSchema (xml_content ou access_key 44 dígitos, com refine)
  - supabase/functions/nfe-import/index.ts:5,23 — importa e aplica validateInput(NfeImportSchema, body)
  - supabase/functions/_shared/schemas.ts:754 — NfeActionSchema, usado em danfe-generate, nfe-cancel, nfe-correct, nfe-distribution, nfe-manifest, nfe-process, nfe-validate (grep -rl confirma os 7 arquivos)

### Schema Zod específico para auth-session

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - auth-session-list e auth-session-revoke continuam sem chamador em src/
  - auth-logout/index.ts ainda sem schema Zod e sem rate limit (grep por schema/Schema/rateLimit/RateLimit vazio)
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:739,743 AuthSessionListSchema e AuthSessionRevokeSchema
  - supabase/functions/auth-session-list/index.ts:4,11 e auth-session-revoke/index.ts:4,11 usam validateInput com esses schemas

### Severidades de alerta aviso, critico e info

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:621-623` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - avisosCount hardcoded em 0 continua sem ser corrigido (src/pages/AlertasInteligentes.tsx:166)
- **Evidência no HEAD:**
  - supabase/migrations/20251216161138_95eefea7-eb4a-44b6-bb2d-4cba5d09e1bb.sql:14 CREATE TYPE public.severidade_alerta AS ENUM ('info','aviso','critico','urgente') — inalterado
  - supabase/functions/alerta-divergencia-fornecedor/index.ts:120 grava severidade 'critico' ou 'aviso' conforme taxaDivergencia
  - src/pages/AlertasInteligentes.tsx:166 continua com avisosCount={0} hardcoded — contagem de 'aviso' não aparece no resumo, mesma linha/comportamento do achado antigo

### Size-limit com 7/7 budgets abaixo do limite

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:13` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Se os 7 budgets estão de fato abaixo do limite hoje continua NÃO VERIFICADO (sem node_modules/dist local para rodar)
  - No qa.yml o size-limit continua não bloqueante (continue-on-error: true, fora do gate)
- **Evidência no HEAD:**
  - .size-limit.json — 7 budgets confirmados: index 240KB, vendor-recharts 170KB, vendor-motion 50KB, lazy exceljs 270KB, lazy jspdf 140KB, lazy html2canvas 55KB, CSS total 80KB
  - package.json script "size": "size-limit"
  - .github/workflows/qa.yml:72-75 — roda npx size-limit com continue-on-error: true (fora do gate que barra)

### Status de TD: em_analise, aprovado, recusado, em_transito, finalizado

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:707-712` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - UI continua mapeando o enum de 7 valores do banco para rótulos de 6 estados (RegistroCard.tsx:19-42), igual ao achado antigo
  - Ainda sem teste unitário do hook/fluxo de status
- **Evidência no HEAD:**
  - supabase/migrations/20251220120926_create_trocas_devolucoes.sql:4-12 ENUM status_registro_td inalterado: 'aberto','em_analise','aprovado','recusado','em_transito','recebido','finalizado'
  - src/integrations/supabase/types.ts:5213,5240,5267,5687,5936 tipo gerado status_registro_td presente
  - src/hooks/useTrocasDevolucoes.ts:7-15 StatusRegistro com os 7 valores; :136-138 atualizarStatus(status: StatusRegistro) grava via supabase.update

### Supabase Realtime

- **Fonte:** `README.md:32 \| README_PT.md:32` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - Algumas tabelas escutadas no front não aparecem confirmadas em ALTER PUBLICATION nesta checagem
  - Entrega de eventos em produção NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/migrations/20251216164246...sql:2-6 e 20260317202521...sql:99-101 ALTER PUBLICATION supabase_realtime ADD TABLE (várias tabelas)
  - src/features/analytics/hooks/useRealtimeKPIs.ts:71,81,90,95,110 .on('postgres_changes',...); usado em DashboardPage.tsx:12,44 e KPIsPage.tsx:17,81
  - src/hooks/useNotificationRealtime.ts:13,16 ainda escuta tabela 'notificacoes' via channel

### Tabela gamificacao_usuarios (XP e níveis)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:563 / :1000` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - Nenhum GRANT explícito para gamificacao_usuarios nas migrations (depende de default privileges do Supabase)
  - src/services/gamificacaoService.ts continua código morto (sem chamador em src/ fora do próprio re-export)
- **Evidência no HEAD:**
  - supabase/migrations/20251220110629_...sql:2 CREATE TABLE gamificacao_usuarios; :105 ENABLE RLS
  - src/components/gamificacao/GamificacaoLoja.tsx:91-94: fallback de UPDATE direto foi REMOVIDO, com comentário explicando que ele bypassava a guarda do banco; agora só lança erro se o RPC descontar_pontos falhar
  - src/services/index.ts:11 ainda reexporta gamificacaoService, mas grep por chamadores fora do próprio service continua vazio

### Tabela xp_historico (histórico de XP ganho)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:570 / :1007` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Ainda nenhum GRANT explícito na tabela
  - Tela /gamificacao ainda não exibe o histórico de XP ao usuário
- **Evidência no HEAD:**
  - supabase/migrations/20251220110629_...sql:94 CREATE TABLE xp_historico
  - mesma migration:217 adicionar_xp insere em xp_historico; :325 chamada por registrar_checkin_diario

### Tipo de alerta divergencia_inventario

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:614` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - Disparo continua manual pela tela de divergências, não automático a partir do inventário (mesma lacuna antiga); não verifiquei se o threshold de alertas_config (5) passou a ser consumido pelo produtor
- **Evidência no HEAD:**
  - supabase/migrations/20251216161138_95eefea7-eb4a-44b6-bb2d-4cba5d09e1bb.sql:9 valor 'divergencia_inventario' no enum tipo_alerta; :119 seed em alertas_config com threshold 5 e severidade 'critico'
  - supabase/functions/alerta-divergencia-fornecedor/index.ts:110,119-120 continua filtrando/inserindo tipo='divergencia_inventario' em alertas_historico
  - src/hooks/useDivergencias.ts:174 continua invocando a edge 'alerta-divergencia-fornecedor'

### Triggers gravando em audit_log (auditabilidade)

- **Fonte:** `docs/ARCHITECTURE.md:238` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Cobertura de triggers limitada a 3 tabelas na migration principal; afirmação de '100% coberto' não se sustenta para todas as tabelas sensíveis
  - Aplicação em produção NÃO VERIFICADA
- **Evidência no HEAD:**
  - supabase/migrations/20260715174907_1610e522-0ec7-43d5-93ed-38c625a19cb0.sql:2 audit_sensitive_row_change(); :67-79 CREATE TRIGGER em ajustes_estoque, orders, gamificacao_transacoes
  - supabase/migrations/20260715174925_f05c7df1-16ec-4eb2-bede-01d6dd3fb627.sql:1 REVOKE EXECUTE ... FROM PUBLIC, anon, authenticated
  - Outras migrations também inserem em audit_log: 20260513140135, 20260619152035, 20260619152232, 20260712221346 (confirmadas por grep -l)

### _shared/tsp.ts otimização de rota

- **Fonte:** `docs/agentes/edge-functions.md:78` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Sem chamador em src/ (picking-optimize, wave-optimize não chegam à UI)
  - Teste duplicado em supabase/functions/tests/tsp_test.ts foi removido (módulo de teste encolheu, mas tsp_test.ts em _shared permanece)
- **Evidência no HEAD:**
  - supabase/functions/_shared/tsp.ts:23 routeLength, :29 nearestNeighbor, :45 twoOpt, :66 optimizeRoute, :92 locationToPoint
  - supabase/functions/picking-optimize/index.ts:6 e wave-optimize/index.ts:6 importam de ../_shared/tsp.ts
  - supabase/functions/_shared/tsp_test.ts existe; supabase/functions/tests/tsp_test.ts NÃO existe mais (removido)

### config.toml declara só project_id e migrate-helper verify_jwt=false

- **Fonte:** `docs/agentes/edge-functions.md:21-30` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - A recontagem direta do config.toml no HEAD dá 14 blocos [functions.*] com verify_jwt=false, não 13 como a evidência do item e o comentário do próprio config.toml (linha 6) afirmam — pequena imprecisão a conferir antes de usar o número em outro lugar
  - docs/agentes/edge-functions.md:21-30 ainda cita só 2 exceções (reorder-check, stock-alert) e a afirmação de 'config.toml declara só project_id e migrate-helper' está definitivamente desatualizada
- **Evidência no HEAD:**
  - supabase/config.toml (HEAD) NÃO tem mais [functions.migrate-helper]; supabase/functions/migrate-helper/index.ts foi deletado (git diff --diff-filter=D 1412962 HEAD)
  - Commit e8f9298 'fix(seguranca): remove edge function migrate-helper (expunha service_role)' confirma remoção por motivo de segurança
  - config.toml agora declara 13 funções com verify_jwt=false (alert-expiration, carrier-track, nfe-import, previsao-demanda, produtos-sync, reorder-check, safety-stock, scanner-ocr, send-email-alert, stock-alert, webauthn-auth-options, webauthn-auth-verify, webauthn-register-options, webauthn-register-verify), cada uma comentada como exigindo guarda em _shared/auth.ts

### src/hooks com 288 arquivos

- **Fonte:** `docs/agentes/mapa-repo.md:26` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Contagem real da doc (288→274) e o barrel index.ts citado foram removidos — claim factual da doc está hoje incorreta.
- **Evidência no HEAD:**
  - find src/hooks -maxdepth 1 -type f = 268 arquivos (todos começam com 'use', nenhum 'index.ts')
  - find src/hooks -mindepth 2 -type f = 6: 3 em useInventarioCiclico/ (index.ts, types.ts, utils.ts) + 3 em **tests**/ (useApplyDefaultSavedFilter.test.tsx, useDocumentTitle.test.tsx, useKeyboardShortcuts.test.tsx) — total real 274, não 288
  - de 268 na raiz: 263 useXxx + 5 kebab (use-mobile.ts, use-toast.ts, use-keyboard-shortcuts.ts, use-data-table.ts, use-export.ts); barrel index.ts citado na doc não existe mais em src/hooks/

### Avaliação RLS: JWT inválido → 401

- **Fonte:** `docs/ARCHITECTURE.md:158-159` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Nenhuma evidência estática no repo (migration, policy ou código) comprova o comportamento de RLS para JWT inválido — depende do comportamento da plataforma Supabase/PostgREST em produção
- **Evidência no HEAD:**
  - supabase/config.toml agora tem comentário explicando o contrato de verify_jwt e 13 funções com verify_jwt=false, cada uma com guarda no código (_shared/auth.ts)
  - supabase/functions/metrics/index.ts:192 ainda devolve status 401 explicitamente no código para falha de auth
- **Contestação adversarial mudou o status:** A evidência citada não sustenta o título ('Avaliação RLS: JWT inválido → 401'). supabase/functions/metrics/index.ts:192 de fato devolve status 401 (confirmado), mas é autorização própria da função (checa Bearer METRICS_TOKEN ou JWT admin), não avaliação de RLS por JWT inválido. supabase/config.toml:3-16 (confirmado) documenta o contrato verify_jwt e lista 13 funções com verify_jwt=false, mas isso
