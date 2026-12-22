import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { Suspense, lazy } from "react";
import { mutationCache } from "@/lib/mutationCache";
import { registrarQueryClient } from "@/lib/queryCache";
import { HelmetProvider } from "react-helmet-async";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { TenantProvider } from "@/contexts/TenantContext";
import { AppProvider } from "@/contexts/AppContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { TransitionProvider } from "@/contexts/TransitionContext";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { Toaster as Sonner } from "@/components/ui/sonner";
// F355: este arquivo foi apagado no U-041 (a lista de atalhos virou dado em
// useNavigationShortcuts) e o import ficou apontando para o vazio — o `?` e o
// Alt+/ nunca abriam nada. O painel e renderizado pelo AppLayout (lazy), entao
// aqui so sobra o import morto.

// Widgets não críticos para o primeiro paint — carregados sob demanda para
// tirar o peso do bundle inicial (PWA prompts, telemetria).
const PerformanceMonitor = lazy(() =>
  import("@/features/analytics/components/PerformanceMonitor").then((m) => ({
    default: m.PerformanceMonitor,
  }))
);
const InstallPrompt = lazy(() =>
  import("@/components/pwa/InstallPrompt").then((m) => ({ default: m.InstallPrompt }))
);
const UpdatePrompt = lazy(() =>
  import("@/components/pwa/UpdatePrompt").then((m) => ({ default: m.UpdatePrompt }))
);

const queryClient = new QueryClient({
  mutationCache,
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: "always",
      networkMode: "offlineFirst",
    },
    mutations: {
      retry: 0,
      networkMode: "online",
    },
  },
});

registrarQueryClient(queryClient);

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <HelmetProvider>
      <ErrorBoundary>
        <MotionConfig reducedMotion="user">
          <QueryClientProvider client={queryClient}>
            <ThemeProvider>
              <AuthProvider>
                <TenantProvider>
                  <AppProvider>
                    <NotificationProvider>
                      <Sonner />
                      <Suspense fallback={null}>
                        <InstallPrompt />
                        <UpdatePrompt />
                        <PerformanceMonitor />
                      </Suspense>
                      <TransitionProvider>{children}</TransitionProvider>
                    </NotificationProvider>
                  </AppProvider>
                </TenantProvider>
              </AuthProvider>
            </ThemeProvider>
          </QueryClientProvider>
        </MotionConfig>
      </ErrorBoundary>
    </HelmetProvider>
  );
}
