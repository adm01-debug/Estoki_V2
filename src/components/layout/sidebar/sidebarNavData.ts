import {
  LayoutDashboard,
  Package,
  Search,
  Warehouse,
  Box,
  QrCode,
  ArrowLeftRight,
  Truck,
  Undo2,
  Wrench,
  Settings,
  BarChart3,
  Shield,
  Users,
  ClipboardList,
  Layers,
  ListTodo,
  BellRing,
  Activity,
  KeyRound,
  Workflow,
  Route,
  Building2,
  FileText,
  AlertTriangle,
  UserCircle,
  HelpCircle,
  Bell,
  FolderTree,
  Scan,
  Sparkles,
  Radio,
  CalendarClock,
  Clock,
  ShieldCheck,
  WifiOff,
  MapPin,
  Brain,
  Tag,
  Zap,
  Flag,
  LayoutGrid,
  HeartPulse,
  DatabaseBackup,
  Gauge,
  CircuitBoard,
  Code2,
  FileSearch,
  SlidersHorizontal,
  ClipboardCheck,
  ShoppingCart,
  Receipt,
  Webhook,
  type LucideIcon,
} from "lucide-react";
import type { AppRole } from "@/services/authService";
import { envConfig } from "@/config/environment";

export interface NavItem {
  path: string;
  icon: LucideIcon;
  label: string;
  tour?: string;
  badge?: number;
  /**
   * Papeis que alcancam a rota. Ausente = todo papel autenticado.
   * Preenchido para as rotas que a etapa 112 fechou por papel, senao o item do menu
   * levaria o operador a "Acesso Negado" (beco sem saida).
   */
  allowedRoles?: AppRole[];
  /**
   * Flag de ambiente que precisa estar ligada. Ausente = sempre aparece.
   * Sem isso o item levava a uma tela que o ambiente desligou.
   */
  feature?: FeatureDeAmbiente;
}

/** Chaves de `envConfig.features` que podem esconder item de menu. */
export type FeatureDeAmbiente = "gamification" | "offlineMode";

export interface SidebarGroup {
  label: string;
  icon: LucideIcon;
  items: NavItem[];
}

export const mobileNavItems: NavItem[] = [
  { path: "/", icon: LayoutDashboard, label: "Início", tour: "inicio" },
  { path: "/dashboard", icon: BarChart3, label: "Dashboard", tour: "dashboard" },
  { path: "/recebimento", icon: Package, label: "Receber", tour: "recebimento" },
  { path: "/estoque", icon: Warehouse, label: "Estoque", tour: "estoque" },
];

/**
 * Bottom nav por papel. A lista fixa dava "Dashboard" ao operador, que nao e a
 * tela dele: quem tria passava o dia abrindo a Triagem pelo FAB, dois toques,
 * enquanto um slot do nav ia para um painel que ele quase nao usa. Sempre 4
 * itens — `MobileNavigation` fatia 0-2 e 2-4 em volta do FAB.
 */
const MOBILE_POR_PAPEL: Record<AppRole, NavItem[]> = {
  operador: [
    { path: "/", icon: LayoutDashboard, label: "Início", tour: "inicio" },
    { path: "/triagem", icon: Search, label: "Triagem", tour: "triagem" },
    { path: "/recebimento", icon: Package, label: "Receber", tour: "recebimento" },
    { path: "/estoque", icon: Warehouse, label: "Estoque", tour: "estoque" },
  ],
  supervisor: mobileNavItems,
  admin: mobileNavItems,
};

/**
 * Itens do bottom nav para o papel atual. Papel desconhecido (ainda
 * carregando) cai na lista padrao, para o nav nao piscar vazio.
 */
export function mobileNavItemsParaPapel(papel: string | null): NavItem[] {
  if (!papel) return mobileNavItems;
  return MOBILE_POR_PAPEL[papel as AppRole] ?? mobileNavItems;
}

export const fabActions: NavItem[] = [
  { path: "/scanner", icon: QrCode, label: "Scanner" },
  { path: "/triagem", icon: Search, label: "Triagem" },
  { path: "/picking", icon: ListTodo, label: "Picking" },
  { path: "/inventory/movements", icon: ArrowLeftRight, label: "Movimentar" },
];

export const sidebarMainItems: NavItem[] = [
  { path: "/", icon: LayoutDashboard, label: "Início", tour: "inicio" },
  { path: "/hub", icon: LayoutGrid, label: "Hub de Operações", tour: "hub" },
  { path: "/dashboard", icon: BarChart3, label: "Dashboard", tour: "dashboard" },
  {
    path: "/dashboard-realtime",
    icon: Radio,
    label: "Tempo Real",
    tour: "realtime",
    allowedRoles: ["admin", "supervisor"],
  },
  { path: "/monitor", icon: Activity, label: "Monitor Live", tour: "monitor" },
  { path: "/assistente-ia", icon: Sparkles, label: "Assistente IA", tour: "assistente-ia" },
  { path: "/recebimento", icon: Package, label: "Receber", tour: "recebimento" },
  { path: "/triagem", icon: Search, label: "Triagem", tour: "triagem" },
  { path: "/estoque", icon: Warehouse, label: "Estoque", tour: "estoque" },
  { path: "/governanca", icon: Shield, label: "Governança", tour: "governanca" },
  { path: "/scanner", icon: QrCode, label: "Scanner", tour: "scanner" },
  { path: "/romaneios", icon: Truck, label: "Romaneios", tour: "romaneios" },
  { path: "/kanban", icon: Layers, label: "Logística Kanban", tour: "kanban" },
];

export const sidebarGroups: SidebarGroup[] = [
  {
    label: "Cadastros",
    icon: FolderTree,
    items: [
      { path: "/produtos", icon: Package, label: "Produtos" },
      { path: "/lotes", icon: Layers, label: "Lotes" },
      { path: "/posicoes", icon: Warehouse, label: "Posições" },
      {
        path: "/categorias",
        icon: FolderTree,
        label: "Categorias",
        allowedRoles: ["admin", "supervisor"],
      },
      {
        path: "/armazens",
        icon: Building2,
        label: "Armazéns",
        allowedRoles: ["admin", "supervisor"],
      },
      {
        path: "/dashboard-gerencial",
        icon: Building2,
        label: "Dashboard Multi-Filial",
        allowedRoles: ["admin", "supervisor"],
      },
      {
        path: "/clientes",
        icon: Users,
        label: "Clientes",
        allowedRoles: ["admin", "supervisor"],
      },
      { path: "/seriais", icon: QrCode, label: "Seriais" },
      { path: "/etiquetas", icon: Tag, label: "Etiquetas QR" },
      {
        path: "/tempos-setor",
        icon: Clock,
        label: "Tempos por setor",
        allowedRoles: ["admin", "supervisor"],
      },
    ],
  },
  {
    label: "Movimentação",
    icon: ArrowLeftRight,
    items: [
      {
        path: "/inventory/movements",
        icon: ArrowLeftRight,
        label: "Movimentação",
        allowedRoles: ["admin", "supervisor"],
      },
      { path: "/armazenamento", icon: Building2, label: "Armazenamento" },
      { path: "/picking", icon: ListTodo, label: "Picking" },
      { path: "/putaway", icon: Package, label: "Putaway" },
      { path: "/ondas", icon: Route, label: "Ondas" },
      { path: "/recebimento", icon: Scan, label: "Recebimento e Conferência" },
      {
        path: "/transportadoras",
        icon: Truck,
        label: "Transportadoras",
        allowedRoles: ["admin", "supervisor"],
      },
      { path: "/enderecamento", icon: MapPin, label: "Endereçamento Auto" },
      { path: "/ajustes", icon: SlidersHorizontal, label: "Ajustes de Estoque" },
      {
        path: "/estoque/seguranca",
        icon: ShieldCheck,
        label: "Estoque de Segurança",
        allowedRoles: ["admin", "supervisor"],
      },
    ],
  },
  {
    label: "Qualidade",
    icon: ClipboardList,
    items: [
      { path: "/qualidade", icon: ClipboardList, label: "Qualidade" },
      {
        path: "/inspecoes-qualidade",
        icon: ClipboardCheck,
        label: "Inspeções de Qualidade",
        allowedRoles: ["operador", "supervisor", "admin"],
      },
      { path: "/divergencias", icon: AlertTriangle, label: "Divergências" },
      { path: "/triador", icon: ClipboardList, label: "Painel do Triador" },
      {
        path: "/formulario-triagem",
        icon: ClipboardCheck,
        label: "Formulário de Triagem",
        allowedRoles: ["operador", "supervisor", "admin"],
      },
      { path: "/fornecedores", icon: Building2, label: "Qualidade Fornec." },
      { path: "/fornecedores-avancado", icon: Building2, label: "Fornecedores Score" },
      {
        path: "/pedidos-compra",
        icon: ShoppingCart,
        label: "Pedidos de Compra",
        allowedRoles: ["admin", "supervisor"],
      },
      // F378: /setor-conserto (etapa 112, migration 20261130130000_UI_setor_conserto.sql)
      // tinha rota, pagina, servico e RLS, mas nenhum link na UI. O conserto e etapa
      // da triagem: quem reprova o lote com destino "conserto" precisa chegar aqui.
      {
        path: "/setor-conserto",
        icon: Wrench,
        label: "Setor de Conserto",
        allowedRoles: ["operador", "supervisor", "admin"],
      },
      { path: "/trocas", icon: Undo2, label: "Trocas/Devoluções" },
      { path: "/trocas-dashboard", icon: BarChart3, label: "Dashboard Trocas" },
      { path: "/aprovacoes", icon: ShieldCheck, label: "Aprovações" },
    ],
  },
  {
    label: "Analytics",
    icon: BarChart3,
    items: [
      { path: "/kpis-operacionais", icon: Activity, label: "KPIs" },
      { path: "/curva-abc", icon: Layers, label: "Curva ABC" },
      { path: "/produtividade", icon: Users, label: "Produtividade" },
      { path: "/rastreabilidade", icon: Route, label: "Rastreabilidade" },
      { path: "/relatorios", icon: FileText, label: "Relatórios" },
      { path: "/relatorios-agendados", icon: CalendarClock, label: "Relat. Agendados" },
      { path: "/previsao-demanda", icon: Brain, label: "Previsão Demanda" },
      { path: "/ocupacao", icon: Warehouse, label: "Ocupação Visual" },
    ],
  },
  {
    label: "Gestão",
    icon: Settings,
    items: [
      {
        path: "/inventory",
        icon: ClipboardList,
        label: "Inventário Geral",
        allowedRoles: ["admin", "supervisor"],
      },
      {
        path: "/inventario",
        icon: Zap,
        label: "Inventário Cíclico",
        allowedRoles: ["admin", "supervisor"],
      },
      {
        path: "/inventory/movements",
        icon: ArrowLeftRight,
        label: "Movimentações de Estoque",
        allowedRoles: ["admin", "supervisor"],
      },
      { path: "/tarefas", icon: ListTodo, label: "Gestão Tarefas" },
      { path: "/alertas", icon: BellRing, label: "Alertas" },
      { path: "/gamificacao", icon: Activity, label: "Gamificação", feature: "gamification" },
      {
        path: "/pedidos",
        icon: FileText,
        label: "Pedidos",
        allowedRoles: ["admin", "supervisor"],
      },
      {
        path: "/import-export",
        icon: FileText,
        label: "Import/Export",
        allowedRoles: ["admin", "supervisor"],
      },
      { path: "/automacoes", icon: Sparkles, label: "Automações" },
      { path: "/seguranca", icon: Shield, label: "Segurança" },
      { path: "/modo-offline", icon: WifiOff, label: "Modo Offline", feature: "offlineMode" },
    ],
  },
];

export const sidebarAdminItems: NavItem[] = [
  { path: "/admin/usuarios", icon: Users, label: "Usuários" },
  { path: "/admin/roles", icon: Shield, label: "Papéis" },
  { path: "/admin/configuracoes", icon: Settings, label: "Config Admin" },
  { path: "/admin/auditoria", icon: ClipboardList, label: "Auditoria" },
  { path: "/admin/integracoes", icon: Activity, label: "Integrações" },
  { path: "/admin/chaves-360", icon: KeyRound, label: "Chaves 360" },
  { path: "/admin/automacoes", icon: Workflow, label: "Automações" },
  { path: "/admin/simulacao", icon: Zap, label: "Simulador de Stress" },
  { path: "/admin/observabilidade", icon: BarChart3, label: "Observabilidade" },
  { path: "/admin/funcionalidades", icon: Flag, label: "Funcionalidades" },
  { path: "/admin/saude-backend", icon: HeartPulse, label: "Saúde do Backend" },
  { path: "/admin/backups", icon: DatabaseBackup, label: "Backups" },
  { path: "/admin/telemetria", icon: Gauge, label: "Telemetria" },
  { path: "/admin/circuit-breakers", icon: CircuitBoard, label: "Circuit Breakers" },
  { path: "/admin/api", icon: Code2, label: "Portal de APIs" },
  { path: "/admin/auditoria-critica", icon: FileSearch, label: "Auditoria Crítica" },
  { path: "/admin/cobrancas", icon: Receipt, label: "Cobranças" },
  { path: "/admin/acesso-ip", icon: ShieldCheck, label: "Acesso por IP" },
  { path: "/admin/webhook-events", icon: Webhook, label: "Eventos de Webhook" },
  { path: "/admin/eventos", icon: Radio, label: "Malha de Eventos" },
];

export const sidebarUtilityItems: NavItem[] = [
  { path: "/configuracoes", icon: Settings, label: "Configurações" },
  { path: "/perfil", icon: UserCircle, label: "Meu Perfil" },
  { path: "/notificacoes", icon: Bell, label: "Notificações" },
  { path: "/ajuda", icon: HelpCircle, label: "Ajuda" },
];

/**
 * Esconde do menu o item cuja rota o papel atual nao alcanca. Item sem
 * `allowedRoles` aparece para qualquer papel; papel ainda desconhecido (null)
 * nao esconde nada, para nao sumir com o menu durante o carregamento.
 */
export function filtrarPorPapel<T extends NavItem>(itens: T[], papel: string | null): T[] {
  if (!papel) return itens;
  return itens.filter((item) => !item.allowedRoles || item.allowedRoles.includes(papel as AppRole));
}

/** Mesmo filtro nos grupos do acordeao; grupo que fica vazio desaparece. */
export function filtrarGruposPorPapel(
  grupos: SidebarGroup[],
  papel: string | null
): SidebarGroup[] {
  if (!papel) return grupos;
  return grupos
    .map((grupo) => ({ ...grupo, items: filtrarPorPapel(grupo.items, papel) }))
    .filter((grupo) => grupo.items.length > 0);
}

/**
 * Esconde o item cuja flag de ambiente esta desligada — a tela dele tambem
 * redireciona (ver `featureRoutes`), mas o menu nao deve oferecer o caminho.
 */
export function filtrarPorFeature<T extends NavItem>(itens: T[]): T[] {
  return itens.filter((item) => !item.feature || envConfig.features[item.feature]);
}

export function getAllNavItems(): NavItem[] {
  return [
    ...sidebarMainItems,
    ...sidebarGroups.flatMap((g) => g.items),
    ...sidebarAdminItems,
    ...sidebarUtilityItems,
  ];
}

export const getRoleBadgeColor = (role: string) => {
  switch (role) {
    case "admin":
      return "bg-primary/20 text-primary border-primary/30";
    case "supervisor":
      return "bg-info/20 text-info border-info/30";
    default:
      return "bg-success/20 text-success border-success/30";
  }
};

export const getRoleLabel = (role: string) => {
  switch (role) {
    case "admin":
      return "Administrador";
    case "supervisor":
      return "Supervisor";
    default:
      return "Operador";
  }
};
