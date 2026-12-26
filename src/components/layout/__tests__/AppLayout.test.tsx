import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

// U-091: role="application" bloqueava landmarks para leitor de tela (NVDA/VoiceOver).
// Este teste trava a regressão: o container raiz não pode mais declarar esse role,
// mas o aria-label que estava no mesmo elemento precisa continuar ali.

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "u1", email: "op@teste.com" },
    profile: { nome: "Operador Teste", email: "op@teste.com", avatar_url: null },
    role: "operador",
    loading: false,
  }),
}));

vi.mock("@/hooks/useAppLayoutState", () => ({
  useAppLayoutState: () => ({
    location: { pathname: "/dashboard", search: "" },
    sidebarCollapsed: false,
    setSidebarCollapsed: vi.fn(),
    mobileMenuOpen: false,
    setMobileMenuOpen: vi.fn(),
    fabOpen: false,
    setFabOpen: vi.fn(),
    isHome: false,
    handleBack: vi.fn(),
    handleLogout: vi.fn(),
    handleNavigate: vi.fn(),
  }),
}));

vi.mock("@/hooks/useRouteSideEffects", () => ({
  useRouteSideEffects: () => "Dashboard",
}));
vi.mock("@/hooks/useSwipeBack", () => ({ useSwipeBack: () => undefined }));
vi.mock("@/hooks/useReenvioFilaOffline", () => ({ useReenvioFilaOffline: () => undefined }));
vi.mock("@/hooks/useDocumentTitle", () => ({ useDocumentTitle: () => undefined }));
vi.mock("@/hooks/useBreakpoint", () => ({ usePonteiroGrosso: () => false }));

vi.mock("@/components/organisms/layout/Header", () => ({
  Header: () => <div data-testid="header-stub" />,
}));
vi.mock("@/components/organisms/layout/Sidebar", () => ({
  Sidebar: () => <div data-testid="sidebar-stub" />,
}));
vi.mock("@/components/organisms/layout/MobileNavigation", () => ({
  MobileNavigation: () => <div data-testid="mobile-nav-stub" />,
}));
vi.mock("@/components/layout/MobileMenuDrawer", () => ({
  MobileMenuDrawer: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/components/common/Breadcrumbs", () => ({
  Breadcrumbs: () => <div data-testid="breadcrumbs-stub" />,
}));
vi.mock("@/components/a11y/SkipLinks", () => ({ SkipLinks: () => null }));
vi.mock("@/components/a11y/Announce", () => ({ Announce: () => null }));
vi.mock("@/components/common/OnboardingTour", () => ({ OnboardingTour: () => null }));
vi.mock("@/components/common/ShortcutsHUD", () => ({ ShortcutsHUD: () => null }));
vi.mock("@/components/telemetry/PerformanceHUD", () => ({ PerformanceHUD: () => null }));

import { AppLayout } from "../AppLayout";

describe("AppLayout", () => {
  it("não declara role=application, mas preserva o aria-label do container raiz", () => {
    render(
      <MemoryRouter>
        <AppLayout>
          <div>conteudo</div>
        </AppLayout>
      </MemoryRouter>
    );

    const raiz = screen.getByLabelText("Promo Brindes Intel WMS");
    expect(raiz.getAttribute("role")).not.toBe("application");
    expect(screen.queryByRole("application")).toBeNull();
  });
});
