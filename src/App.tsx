import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GlobalLoadingBar } from "@/components/common/GlobalLoadingBar";
import { RestauradorDeScroll } from "@/components/common/RestauradorDeScroll";
import { PageViewTracker } from "@/components/common/PageViewTracker";
import { AppProviders } from "@/components/common/AppProviders";
import { RouteLoadingFallback } from "@/components/common/RouteLoadingFallback";
import AppLayout from "./components/layout/AppLayout";
import { RouteErrorBoundary } from "@/components/common/RouteErrorBoundary";

import { publicRoutes } from "@/routes/publicRoutes";
import { adminRoutes } from "@/routes/adminRoutes";
import { wmsRoutes } from "@/routes/wmsRoutes";
import { analyticsRoutes } from "@/routes/analyticsRoutes";
import { featureRoutes } from "@/routes/featureRoutes";
import { PluginContextProvider } from "@/plugins/host/PluginContextProvider";
import { PluginHost } from "@/plugins/host/PluginHost";
import { PluginHostPage } from "@/plugins/host/PluginHostPage";
import { PREFIXO_ROTAS_PLUGIN } from "@/plugins/host/rotas";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const DashboardOperacional = lazy(() => import("./pages/DashboardOperacional"));
const Index = lazy(() => import("./features/dashboard/pages/DashboardPage"));
const Hub = lazy(() => import("./pages/Hub"));

const App = () => (
  <AppProviders>
    <BrowserRouter>
      <PluginContextProvider>
        <PluginHost />
        <GlobalLoadingBar />
        <RestauradorDeScroll />
        <PageViewTracker />
        <Routes>
          {publicRoutes}

          <Route path="/" element={<AppLayout />}>
            {/* Sem papel de proposito (etapa 112): index, dashboard, monitor e hub sao
              as telas de entrada de todo papel — barra-las deixaria o usuario sem
              porta de entrada depois do login. */}
            <Route
              index
              element={
                <RouteErrorBoundary>
                  <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
                    <Index />
                  </Suspense>
                </RouteErrorBoundary>
              }
            />
            <Route
              path="dashboard"
              element={
                <RouteErrorBoundary>
                  <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
                    <Dashboard />
                  </Suspense>
                </RouteErrorBoundary>
              }
            />
            <Route
              path="monitor"
              element={
                <RouteErrorBoundary>
                  <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
                    <DashboardOperacional />
                  </Suspense>
                </RouteErrorBoundary>
              }
            />

            {wmsRoutes}
            {analyticsRoutes}
            <Route
              path="hub"
              element={
                <RouteErrorBoundary>
                  {/* U-063: o Hub nao e um dashboard de KPIs — e um cabecalho + 3 cards
                    (src/pages/Hub.tsx:143). O skeleton "hub" existe desde
                    RouteLoadingFallback.tsx:34 e e o que corresponde ao layout real. */}
                  <Suspense fallback={<RouteLoadingFallback type="hub" />}>
                    <Hub />
                  </Suspense>
                </RouteErrorBoundary>
              }
            />
            {adminRoutes}
            {featureRoutes}
            {/* Rotas de plugin: /plugins/<id>/<rota declarada> (Plugin SDK). */}
            <Route path={`${PREFIXO_ROTAS_PLUGIN}/:pluginId/*`} element={<PluginHostPage />} />
          </Route>
        </Routes>
      </PluginContextProvider>
    </BrowserRouter>
  </AppProviders>
);

export default App;
