/**
 * Rotulos e montagem da trilha do breadcrumb.
 *
 * Saiu de `components/common/Breadcrumbs.tsx` para o componente ficar so com a
 * apresentacao: o mapa de rotas e a montagem da trilha sao dado + funcao pura,
 * conferiveis sem renderizar nada.
 */

export interface Crumb {
  label: string;
  /** Ausente no ultimo crumb: a tela atual nao e link. */
  href?: string;
}

export const routeLabels: Record<string, string> = {
  "/": "Início",
  "/dashboard": "Dashboard",
  "/dashboard-realtime": "Tempo Real",
  "/monitor": "Monitor Live",
  "/assistente-ia": "Assistente IA",
  "/recebimento": "Recebimento",
  "/triagem": "Triagem",
  "/inspecoes-qualidade": "Inspeções de Qualidade",
  "/estoque": "Estoque",
  "/scanner": "Scanner",
  "/romaneios": "Romaneios",
  "/kanban": "Kanban Pipeline",
  "/governanca": "Governança",
  "/produtos": "Produtos",
  "/lotes": "Lotes",
  "/posicoes": "Posições",
  "/categorias": "Categorias",
  "/movimentacao": "Movimentação",
  "/armazenamento": "Armazenamento",
  "/picking": "Picking",
  "/putaway": "Putaway",
  "/ondas": "Ondas",
  "/qualidade": "Qualidade",
  "/conferencia": "Conferência",
  "/inventario": "Inventário Cíclico",
  "/curva-abc": "Curva ABC",
  "/tarefas": "Gestão Tarefas",
  "/alertas": "Alertas",
  "/kpis-operacionais": "KPIs Operacionais",
  "/produtividade": "Produtividade",
  "/gamificacao": "Gamificação",
  "/rastreabilidade": "Rastreabilidade",
  "/seriais": "Seriais",
  "/etiquetas": "Etiquetas QR",
  "/tempos-setor": "Tempos por setor",
  "/pedidos": "Pedidos",
  "/clientes": "Clientes",
  "/armazens": "Armazéns",
  "/fornecedores": "Qualidade Fornec.",
  "/fornecedores-avancado": "Fornecedores Score",
  "/pedidos-compra": "Pedidos de Compra",
  "/trocas": "Trocas/Devoluções",
  "/trocas-dashboard": "Dashboard Trocas",
  "/divergencias": "Divergências",
  "/import-export": "Import/Export",
  "/automacoes": "Automações",
  "/aprovacoes": "Aprovações",
  "/relatorios-agendados": "Relatórios Agendados",
  "/enderecamento": "Endereçamento Auto",
  "/transportadoras": "Transportadoras",
  "/previsao-demanda": "Previsão Demanda",
  "/modo-offline": "Modo Offline",
  "/relatorios": "Relatórios",
  "/seguranca": "Segurança",
  "/ocupacao": "Ocupação Visual",
  "/configuracoes": "Configurações",
  "/perfil": "Meu Perfil",
  "/notificacoes": "Notificações",
  "/ajuda": "Ajuda",
  "/admin/usuarios": "Usuários",
  "/admin/roles": "Papéis",
  "/admin/configuracoes": "Config Admin",
  "/admin/auditoria": "Auditoria",
  "/admin/integracoes": "Integrações",
  "/admin/chaves-360": "Chaves 360",
  "/admin/observabilidade": "Observabilidade",
  "/admin/automacoes": "Automações",
  "/admin/cobrancas": "Cobranças",
  "/admin/acesso-ip": "Acesso por IP",
};

export const sectionLabels: Record<string, string> = {
  admin: "Administração",
};

export interface OpcoesMontarCrumbs {
  /** Titulo publicado pela tela, por caminho (ver `BreadcrumbTitleContext`). */
  titulosPublicados?: Readonly<Record<string, string>>;
  /** Rotulo de fallback do segmento que e identificador. Vem traduzido. */
  rotuloDetalhes: string;
  /** Rotulo do primeiro crumb. Vem traduzido. */
  rotuloInicio: string;
}

/**
 * Monta a trilha do caminho atual. Ordem de resolucao do rotulo de cada
 * segmento: titulo publicado pela tela, mapa de rotas, mapa de secao, o proprio
 * segmento — e, se o segmento for identificador (> 20 caracteres), `rotuloDetalhes`.
 */
export function montarCrumbs(pathname: string, opcoes: OpcoesMontarCrumbs): Crumb[] {
  const { titulosPublicados = {}, rotuloDetalhes, rotuloInicio } = opcoes;
  const segments = pathname.split("/").filter(Boolean);
  const items: Crumb[] = [{ label: rotuloInicio, href: "/" }];
  let accumulatedPath = "";

  segments.forEach((segment, i) => {
    accumulatedPath += `/${segment}`;
    const isLast = i === segments.length - 1;

    let label = titulosPublicados[accumulatedPath] ?? routeLabels[accumulatedPath];

    if (!label) {
      label = segment.length > 20 ? rotuloDetalhes : (sectionLabels[segment] ?? decodeURI(segment));
    }

    items.push({ label, href: isLast ? undefined : accumulatedPath });
  });

  return items;
}

/**
 * Divide a trilha para exibicao: com mais de 4 crumbs, so o primeiro e os dois
 * ultimos ficam visiveis e o meio vai para um menu — numa tela estreita a
 * trilha inteira rolava para fora e o operador perdia a tela atual de vista.
 */
export function dividirCrumbs(crumbs: Crumb[]): { visiveis: Crumb[]; ocultos: Crumb[] } {
  if (crumbs.length <= 4) return { visiveis: crumbs, ocultos: [] };
  return { visiveis: [crumbs[0], ...crumbs.slice(-2)], ocultos: crumbs.slice(1, -2) };
}
