import {
  CSSProperties,
  ReactNode,
  Suspense,
  createContext,
  lazy,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Outlet, Navigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/constants/app";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { SkipLinks } from "@/components/a11y/SkipLinks";
import { Announce } from "@/components/a11y/Announce";
// Tour interativo — não crítico para o primeiro render.
const OnboardingTour = lazy(() =>
  import("@/components/common/OnboardingTour").then((m) => ({ default: m.OnboardingTour }))
);
import { useAuth } from "@/contexts/AuthContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useSwipeBack } from "@/hooks/useSwipeBack";
import { useAppLayoutState } from "@/hooks/useAppLayoutState";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useRouteSideEffects } from "@/hooks/useRouteSideEffects";
import { useReenvioFilaOffline } from "@/hooks/useReenvioFilaOffline";
import { usePonteiroGrosso } from "@/hooks/useBreakpoint";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcuts";
import { AuthLoading } from "./AuthLoading";
// F424: motion (~142 KB) sai do caminho critico. Sem ele a rota aparece direto,
// so sem a animacao de saida — nenhuma logica depende do import.
const PageTransitionAnimada = lazy(() =>
  import("./PageTransitionAnimada").then((m) => ({ default: m.PageTransitionAnimada }))
);
import { Header } from "@/components/organisms/layout/Header";
import { Sidebar } from "@/components/organisms/layout/Sidebar";
// F424: os dois consomem framer-motion (44,6 KB gzip) e só aparecem em tela pequena.
// Em desktop continuam fora do carregamento inicial.
const MobileNavigation = lazy(() =>
  import("@/components/organisms/layout/MobileNavigation").then((m) => ({
    default: m.MobileNavigation,
  }))
);
const MobileMenuDrawer = lazy(() =>
  import("./MobileMenuDrawer").then((m) => ({ default: m.MobileMenuDrawer }))
);
// Overlays de desenvolvimento/atalhos: nao sao necessarios no primeiro render
// (o OnboardingTour abaixo segue o mesmo padrao). Tirá-los do chunk de entrada
// libera espaco no orcamento de bundle do `size-limit`.
const ShortcutsHUD = lazy(() =>
  import("@/components/common/ShortcutsHUD").then((m) => ({ default: m.ShortcutsHUD }))
);
const PerformanceHUD = lazy(() =>
  import("../telemetry/PerformanceHUD").then((m) => ({ default: m.PerformanceHUD }))
);
// F355: o painel de ajuda dos atalhos (? ) ficou orfao desde o U-041 — o #640
// removeu o import morto do AppProviders, mas nada o renderizava de volta.
const KeyboardShortcutsHelp = lazy(() =>
  import("@/components/ui/keyboard-shortcuts-help").then((m) => ({
    default: m.KeyboardShortcutsHelp,
  }))
);

interface AppLayoutContextValue {
  /** `true` dentro do layout externo: a instância aninhada só repassa children. */
  isNested: boolean;
  /** A instância aninhada publica o título da página na externa (U-097). */
  registrarTitulo: (titulo?: string) => void;
}

const AppLayoutContext = createContext<AppLayoutContextValue>({
  isNested: false,
  registrarTitulo: () => {},
});

interface AppLayoutProps {
  children?: ReactNode;
  title?: string;
  showBack?: boolean;
  rightAction?: ReactNode;
}

export function AppLayout({ children, title, showBack = false, rightAction }: AppLayoutProps) {
  const { isNested, registrarTitulo } = useContext(AppLayoutContext);
  const { t } = useTranslation();
  const { user, profile, role, loading } = useAuth();
  const mainRef = useRef<HTMLElement>(null);
  const [tituloPagina, setTituloPagina] = useState<string | undefined>(undefined);
  const [ajudaAtalhosAberta, setAjudaAtalhosAberta] = useState(false);
  const ponteiroGrosso = usePonteiroGrosso();

  // "?" abre a lista completa de atalhos; o ShortcutsHUD usa Alt+/.
  useKeyboardShortcut("?", () => setAjudaAtalhosAberta(true), ["shift"], {
    enabled: Boolean(user),
  });

  const {
    location,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    fabOpen,
    setFabOpen,
    isHome,
    handleBack,
    handleLogout,
    handleNavigate,
  } = useAppLayoutState();

  // U-005: /dashboard também é destino de navegação (Ctrl+D), logo precisa de Voltar.
  const shouldShowBack = showBack || !isHome;
  // U-013: bloqueia o swipe-back enquanto o foco está em campo de formulário.
  useSwipeBack(
    !isNested && !isHome,
    () => !!document.activeElement?.matches?.("input, textarea, select")
  );
  const rotuloRota = useRouteSideEffects(mainRef, tituloPagina ?? title, !isNested);
  // U-097: o título vem do rótulo da rota (publicado pela instância aninhada), não de uma
  // prop que a instância externa nunca recebe — era por isso que a aba ficava só em APP_NAME.
  const tituloDocumento = rotuloRota ? `${rotuloRota} · ${APP_NAME}` : APP_NAME;
  useDocumentTitle(isNested ? undefined : tituloDocumento);
  useReenvioFilaOffline(isNested ? undefined : user?.id);

  useEffect(() => {
    if (!isNested) return;
    registrarTitulo(title);
    return () => registrarTitulo(undefined);
  }, [isNested, registrarTitulo, title]);

  const contexto = useMemo<AppLayoutContextValue>(
    () => ({ isNested: true, registrarTitulo: setTituloPagina }),
    []
  );

  if (isNested) {
    return (
      <>
        {rightAction && (
          <div className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4 md:px-6 md:pt-6">
            {rightAction}
          </div>
        )}
        {children}
      </>
    );
  }
  if (loading) return <AuthLoading />;
  if (!user) {
    // U-036: guarda o destino para o login devolver o usuário à tela pedida.
    const destino = encodeURIComponent(`${location.pathname}${location.search}${location.hash}`);
    return <Navigate to={`/auth?redirectTo=${destino}`} replace />;
  }

  const userName = profile?.nome || user?.email?.split("@")[0] || "Usuário";
  const userEmail = profile?.email || user?.email || "";
  const currentRole = role || "operador";

  // U-113: em ponteiro grosso o tooltip do item colapsado nunca aparece — mantém expandida.
  const colapsada = sidebarCollapsed && !ponteiroGrosso;
  // U-075: largura via token (src/index.css), não literal solto.
  const sidebarWidth = colapsada ? "w-[var(--sidebar-w-collapsed)]" : "w-[var(--sidebar-w)]";
  const mainPadding = colapsada ? "lg:pl-[var(--sidebar-w-collapsed)]" : "lg:pl-[var(--sidebar-w)]";

  const sidebar = (isMobile: boolean) => (
    <Sidebar
      isMobile={isMobile}
      sidebarCollapsed={isMobile ? false : colapsada}
      userName={userName}
      userRole={currentRole}
      pathname={location.pathname}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
      onCloseMobile={() => setMobileMenuOpen(false)}
    />
  );

  return (
    <AppLayoutContext.Provider value={contexto}>
      <TooltipProvider>
        <div
          className="flex min-h-dvh flex-col bg-background"
          aria-label="Promo Brindes Intel WMS"
          style={
            {
              "--largura-menu": colapsada ? "var(--sidebar-w-collapsed)" : "var(--sidebar-w)",
            } as CSSProperties
          }
        >
          <SkipLinks />
          <Announce
            message={rotuloRota ? t("layout.anuncioNavegacao", { pagina: rotuloRota }) : ""}
          />

          <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
            <div className="absolute top-[-40%] right-[-20%] h-[60%] w-[60%] bg-[radial-gradient(ellipse,hsl(var(--primary)/0.04)_0%,transparent_70%)]" />
            <div className="absolute bottom-[-30%] left-[-10%] h-[40%] w-[40%] bg-[radial-gradient(ellipse,hsl(var(--primary)/0.03)_0%,transparent_70%)]" />
          </div>

          <Header
            mainPadding={mainPadding}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            shouldShowBack={shouldShowBack}
            title={title}
            rightAction={rightAction}
            userName={userName}
            userEmail={userEmail}
            currentRole={currentRole}
            onLogout={handleLogout}
            isHome={isHome}
            avatarUrl={profile?.avatar_url}
          />

          {/* U-099: navegação antes do conteúdo na ordem do DOM — o posicionamento é por CSS fixo. */}
          <aside
            className={cn(
              "fixed top-0 left-0 z-40 hidden h-full flex-col border-r border-sidebar-border/30 bg-sidebar transition-all duration-300 ease-in-out lg:flex",
              sidebarWidth
            )}
          >
            {sidebar(false)}
            {!ponteiroGrosso && (
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                aria-label={colapsada ? t("layout.expandirSidebar") : t("layout.recolherSidebar")}
                className="absolute top-20 -right-4 flex h-8 w-8 items-center justify-center rounded-full border border-sidebar-border/50 bg-sidebar text-sidebar-foreground/70 shadow-xs transition-all after:absolute after:-inset-2 after:content-[''] hover:bg-sidebar-accent hover:text-sidebar-foreground"
              >
                <ChevronLeft className={cn("h-3 w-3", colapsada && "rotate-180")} />
              </button>
            )}
          </aside>

          <main
            id="main-content"
            ref={mainRef}
            tabIndex={-1}
            className={cn(
              "relative flex-1 scroll-mt-28 overflow-x-clip transition-all duration-300 ease-in-out focus:outline-hidden",
              mainPadding
            )}
            aria-label="Conteúdo principal"
          >
            <div className="mx-auto flex min-h-full max-w-[1600px] flex-col pb-28 lg:pb-6">
              <Breadcrumbs className="pt-4 pb-2 lg:px-8" />
              {/* U-051: o exit dos presets de transição só roda dentro de AnimatePresence. */}
              <Suspense fallback={children || <Outlet />}>
                <PageTransitionAnimada rota={location.pathname}>
                  {children || <Outlet />}
                </PageTransitionAnimada>
              </Suspense>
            </div>
          </main>

          <Suspense fallback={null}>
            <MobileNavigation
              fabOpen={fabOpen}
              setFabOpen={setFabOpen}
              pathname={location.pathname}
              onNavigate={handleNavigate}
              onBack={handleBack}
            />
          </Suspense>

          <Suspense fallback={null}>
            <MobileMenuDrawer aberto={mobileMenuOpen} onFechar={() => setMobileMenuOpen(false)}>
              {sidebar(true)}
            </MobileMenuDrawer>
          </Suspense>

          <Suspense fallback={null}>
            <OnboardingTour />
          </Suspense>
          <Suspense fallback={null}>
            <ShortcutsHUD />
            <KeyboardShortcutsHelp
              open={ajudaAtalhosAberta}
              onOpenChange={setAjudaAtalhosAberta}
              withTrigger={false}
            />
            <PerformanceHUD />
          </Suspense>
        </div>
      </TooltipProvider>
    </AppLayoutContext.Provider>
  );
}

export default AppLayout;
