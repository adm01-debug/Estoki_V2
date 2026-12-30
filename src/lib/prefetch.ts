/**
 * Route prefetching utility — preloads lazy chunks on hover/visibility
 * to eliminate loading spinners on navigation.
 */

// Map route paths to their dynamic import functions
/**
 * Updated Route Map for Prefetching
 * Points to the actual feature-first paths to ensure cache hits.
 */
const routeImports: Record<string, () => Promise<unknown>> = {
  "/": () => import("../features/dashboard/pages/DashboardPage"),
  "/dashboard": () => import("../pages/Dashboard"),
  "/dashboard-realtime": () => import("../features/analytics/pages/RealtimeDashboardPage"),
  "/monitor": () => import("../pages/DashboardOperacional"),
  "/estoque": () => import("../features/inventory/pages/EstoquePage"),
  "/triagem": () => import("../features/quality/pages/TriagemPage"),
  "/recebimento": () => import("../features/receiving/pages/RecebimentoPage"),
  "/produtos": () => import("../pages/Produtos"),
  "/lotes": () => import("../pages/Lotes"),
  "/posicoes": () => import("../pages/Posicoes"),
  "/picking": () => import("../features/picking/pages/PickingPage"),
  "/romaneios": () => import("../pages/Romaneios"),
  "/scanner": () => import("../pages/Scanner"),
  "/tarefas": () => import("../pages/GestaoTarefas"),
  "/relatorios": () => import("../pages/Relatorios"),
  "/kpis-operacionais": () => import("../features/analytics/pages/KPIsPage"),
  "/curva-abc": () => import("../features/analytics/pages/ABCAnalysisPage"),

  // Rotas que o hover da sidebar alcanca e que nao tinham loader: o
  // `onMouseEnter` disparava e `prefetchRoute` saia cedo por falta de entrada
  // no mapa, entao 59 das 77 rotas do menu continuavam mostrando spinner no
  // clique. Agora as 77 estao cobertas.
  "/ajuda": () => import("../pages/help/HelpPage"),
  "/dashboard-gerencial": () =>
    import("../features/multiWarehouse/pages/MultiWarehouseDashboardPage"),
  "/admin/api": () => import("../pages/admin/ApiPortalPage"),
  "/admin/auditoria": () => import("../pages/admin/AuditLogPage"),
  "/admin/auditoria-critica": () => import("../pages/admin/AuditoriaCriticaPage"),
  "/admin/automacoes": () => import("../pages/admin/AutomacoesPage"),
  "/admin/backups": () => import("../pages/admin/BackupsPage"),
  "/admin/circuit-breakers": () => import("../pages/admin/CircuitBreakersPage"),
  "/admin/configuracoes": () => import("../pages/admin/SettingsPage"),
  "/admin/funcionalidades": () => import("../pages/admin/FeatureFlagsPage"),
  "/admin/integracoes": () => import("../pages/admin/IntegrationsPage"),
  "/admin/chaves-360": () => import("../pages/ChavesIndicadores360"),
  "/admin/observabilidade": () => import("../pages/admin/ObservabilidadePage"),
  "/admin/roles": () => import("../pages/admin/RolesPage"),
  "/admin/saude-backend": () => import("../pages/admin/BackendHealthPage"),
  "/admin/simulacao": () => import("../pages/admin/SimulationPage"),
  "/admin/telemetria": () => import("../pages/admin/AdminTelemetriaPage"),
  "/admin/usuarios": () => import("../pages/admin/UsersPage"),
  "/ajustes": () => import("../pages/AjustesEstoque"),
  "/alertas": () => import("../pages/AlertasInteligentes"),
  "/aprovacoes": () => import("../pages/AprovacaoMovimentacoes"),
  "/armazenamento": () => import("../pages/Armazenamento"),
  "/armazens": () => import("../pages/warehouses/WarehousesPage"),
  "/assistente-ia": () => import("../pages/AssistenteIA"),
  "/automacoes": () => import("../pages/Automacoes"),
  "/categorias": () => import("../pages/categories/CategoriesPage"),
  "/clientes": () => import("../pages/customers/CustomersPage"),
  "/configuracoes": () => import("../pages/Configuracoes"),
  "/divergencias": () => import("../pages/RelatorioDivergencias"),
  "/enderecamento": () => import("../pages/EndereçamentoAutomatico"),
  "/etiquetas": () => import("../pages/Etiquetas"),
  "/tempos-setor": () => import("../pages/TemposSetor"),
  "/formulario-triagem": () => import("../features/quality/pages/FormularioTriagem"),
  "/fornecedores": () => import("../pages/RelatorioFornecedores"),
  "/fornecedores-avancado": () => import("../pages/FornecedoresAvancado"),
  "/gamificacao": () => import("../pages/Gamificacao"),
  "/governanca": () => import("../pages/Governanca"),
  "/hub": () => import("../pages/Hub"),
  "/import-export": () => import("../pages/ImportExport"),
  "/inventory": () => import("../features/inventory/pages/InventoryPage"),
  "/inventory/movements": () => import("../pages/inventory/StockMovementsPage"),
  "/kanban": () => import("../pages/KanbanPipeline"),
  "/modo-offline": () => import("../pages/ModoOffline"),
  "/notificacoes": () => import("../pages/notifications/NotificationsPage"),
  "/ocupacao": () => import("../pages/OcupacaoVisual"),
  "/ondas": () => import("../pages/Ondas"),
  "/pedidos": () => import("../pages/orders/OrdersPage"),
  "/perfil": () => import("../pages/profile/ProfilePage"),
  "/previsao-demanda": () => import("../features/analytics/pages/DemandForecastPage"),
  "/produtividade": () => import("../pages/Produtividade"),
  "/putaway": () => import("../pages/putaway/PutawayPage"),
  "/rastreabilidade": () => import("../pages/Rastreabilidade"),
  "/relatorios-agendados": () => import("../pages/RelatoriosAgendados"),
  "/seguranca": () => import("../pages/Seguranca"),
  "/seriais": () => import("../pages/serials/SerialsPage"),
  "/transportadoras": () => import("../pages/IntegracaoTransportadoras"),
  "/triador": () => import("../features/quality/pages/DashboardTriador"),
  "/trocas": () => import("../pages/TrocasDevolucoes"),
  "/trocas-dashboard": () => import("../pages/DashboardTrocas"),
  // F428: destinos do menu que ainda abriam com spinner. `/inventario`, `/qualidade` e `/inspecoes-qualidade` NAO
  // entram: sao redirect (wmsRoutes.tsx:179 e :350) e o proprio redirect dispara o prefetch
  // do destino. `/estoque/seguranca` tem rota propria (wmsRoutes.tsx:411), nao e o `/seguranca`
  // de admin (adminRoutes.tsx:265) — as duas estavam confundidas no mapa antigo.
  "/admin/acesso-ip": () => import("../pages/admin/AcessoIpPage"),
  "/admin/cobrancas": () => import("../pages/admin/CobrancasPage"),
  "/admin/eventos": () => import("../pages/admin/MalhaEventosPage"),
  "/admin/webhook-events": () => import("../pages/admin/WebhookEventsPage"),
  "/estoque/seguranca": () => import("../features/inventory/pages/EstoqueSegurancaPage"),
  "/pedidos-compra": () => import("../pages/PedidosCompra"),
  "/setor-conserto": () => import("../pages/SetorConserto"),

  // F428: rotas de wmsRoutes que ficaram sem loader. Quem chegava por hover na
  // sidebar pagava o download inteiro do chunk; agora sai no idle.
  // /movimentacao e /inspecoes-qualidade sao redirects (Navigate), mas o chunk
  // do alvo tambem e pre-aquecido para o redirect nao virar espera.
  "/inventario": () => import("../features/inventory/pages/InventarioCiclico"),
  "/qualidade": () => import("../pages/quality/QualityPage"),
  "/inspecoes-qualidade": () => import("../pages/quality/QualityPage"),
  "/movimentacao": () => import("../pages/inventory/StockMovementsPage"),
};

const prefetched = new Set<string>();

/**
 * Prefetch a route's chunk. Safe to call multiple times — deduplicates.
 */
export function prefetchRoute(path: string): void {
  if (prefetched.has(path)) return;
  const loader = routeImports[path];
  if (!loader) return;
  prefetched.add(path);
  // Use requestIdleCallback to avoid blocking main thread
  const schedule = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 50));
  schedule(() => {
    loader().catch(() => {
      // If prefetch fails, allow retry
      prefetched.delete(path);
    });
  });
}

/**
 * Prefetch critical routes after initial load.
 * Called once after the app mounts.
 */
export function prefetchCriticalRoutes(): void {
  const critical = ["/", "/dashboard", "/estoque", "/recebimento", "/triagem"];
  critical.forEach((route) => prefetchRoute(route));
}
