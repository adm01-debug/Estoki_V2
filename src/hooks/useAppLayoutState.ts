import { useState, useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { prefetchCriticalRoutes } from "@/lib/prefetch";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useBackNavigation } from "@/hooks/useBackNavigation";

/** Retorno visual quando o usuário clica no item da rota em que já está (U-049). */
function destacarTituloDaPagina(): void {
  const titulo = document.querySelector<HTMLElement>("#main-content h1");
  if (!titulo) return;
  titulo.classList.add("animate-pulse");
  window.setTimeout(() => titulo.classList.remove("animate-pulse"), 600);
}

export function useAppLayoutState() {
  const location = useLocation();
  const navigate = useNavigate();
  const { voltar } = useBackNavigation();
  const { signOut } = useAuth();
  const { permission, isSupported, requestPermission } = usePushNotifications();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebar_collapsed");
    return saved === "true";
  });
  useEffect(() => {
    localStorage.setItem("sidebar_collapsed", String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);

  const isHome = location.pathname === "/";

  const handleBack = useCallback(() => {
    // Decisão de voltar centralizada em useBackNavigation (U-020), que já
    // dispara o padrão háptico do Voltar (`haptics.back()`, do lote B). O
    // `navigator.vibrate([5, 10, 5])` que vivia aqui saiu por ser o mesmo
    // padrão: mantidos os dois, cada clique vibrava duas vezes.
    voltar();
  }, [voltar]);

  const handleLogout = useCallback(async () => {
    const { error } = await signOut();
    if (!error) {
      // U-010: sem `replace` o Voltar reentrava na área autenticada já deslogado.
      navigate("/auth", { replace: true });
    }
  }, [signOut, navigate]);

  const handleNavigate = useCallback(
    (path: string, isMobile = false) => {
      if (location.pathname === path) {
        if (isMobile) setMobileMenuOpen(false);
        // U-049: clicar na rota atual precisa de algum retorno visual.
        window.scrollTo({ top: 0, behavior: "smooth" });
        destacarTituloDaPagina();
        return;
      }
      navigate(path);
      if (isMobile) setMobileMenuOpen(false);
    },
    [navigate, location.pathname]
  );

  useEffect(() => {
    prefetchCriticalRoutes();
  }, []);

  useEffect(() => {
    // Notifications request permission should ideally be triggered by a user action
    // or after some time, not immediately on every mount of the layout.
    // Moved to a more appropriate place or handled via settings.
  }, [isSupported, permission]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.altKey && e.key === "ArrowLeft" && !isHome) {
        e.preventDefault();
        handleBack();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleBack, isHome]);

  return {
    location,
    navigate,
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
  };
}
