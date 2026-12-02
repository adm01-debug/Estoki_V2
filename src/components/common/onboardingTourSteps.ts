/**
 * Passos do tour de boas-vindas.
 * U-117: extraidos de OnboardingTour.tsx para o componente caber no limite de
 * 150 linhas depois de ganhar role=dialog e armadilha de foco.
 */
export interface TourStep {
  title: string;
  content: string;
  target?: string;
  route?: string;
}

export const tourSteps: TourStep[] = [
  {
    title: "🚀 Bem-vindo ao PROMO BRINDES!",
    content:
      "Este é seu sistema de gestão de estoque. Vamos fazer um tour rápido pelos módulos principais.",
  },
  {
    title: "📊 Dashboard",
    content: "Aqui você acompanha métricas em tempo real: ocupação, recebimentos, picking e mais.",
    target: '[data-tour="dashboard"]',
    route: "/dashboard",
  },
  {
    title: "📦 Recebimento",
    content: "Registre a entrada de mercadorias, confira lotes e identifique divergências.",
    target: '[data-tour="recebimento"]',
    route: "/recebimento",
  },
  {
    title: "🔍 Triagem",
    content: "Inspecione produtos recebidos, aprove ou reprove com fotos e observações.",
    target: '[data-tour="triagem"]',
    route: "/triagem",
  },
  {
    title: "🏭 Estoque",
    content: "Visualize posições, movimente produtos e gerencie o armazenamento completo.",
    target: '[data-tour="estoque"]',
    route: "/estoque",
  },
  {
    title: "📱 Scanner",
    content: "Use a câmera para ler códigos de barras e QR codes diretamente pelo navegador.",
    target: '[data-tour="scanner"]',
    route: "/scanner",
  },
  {
    title: "⌨️ Busca Global",
    content: "Pressione Ctrl+K a qualquer momento para buscar produtos, lotes ou posições.",
  },
  {
    title: "✅ Tour Concluído!",
    content: "Agora você conhece os módulos principais. Explore e bom trabalho!",
  },
];
