import { Suspense, lazy } from "react";
import { Navigate, Route } from "react-router-dom";
import { RouteLoadingFallback } from "@/components/common/RouteLoadingFallback";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RouteErrorBoundary } from "@/components/common/RouteErrorBoundary";

const UsersPage = lazy(() => import("@/pages/admin/UsersPage"));
const RolesPage = lazy(() => import("@/pages/admin/RolesPage"));
const AdminSettingsPage = lazy(() => import("@/pages/admin/SettingsPage"));
const AuditLogPage = lazy(() => import("@/pages/admin/AuditLogPage"));
const WebhookEventsPage = lazy(() => import("@/pages/admin/WebhookEventsPage"));
const IntegrationsPage = lazy(() => import("@/pages/admin/IntegrationsPage"));
const AutomacoesPage = lazy(() => import("@/pages/admin/AutomacoesPage"));
const AdminTelemetriaPage = lazy(() => import("@/pages/admin/AdminTelemetriaPage"));
const Seguranca = lazy(() => import("@/pages/Seguranca"));
const Governanca = lazy(() => import("@/pages/Governanca"));
const SimulationPage = lazy(() => import("@/pages/admin/SimulationPage"));
const BackendHealthPage = lazy(() => import("@/pages/admin/BackendHealthPage"));
const BackupsPage = lazy(() => import("@/pages/admin/BackupsPage"));
const AuditoriaCriticaPage = lazy(() => import("@/pages/admin/AuditoriaCriticaPage"));
const CircuitBreakersPage = lazy(() => import("@/pages/admin/CircuitBreakersPage"));
const ApiPortalPage = lazy(() => import("@/pages/admin/ApiPortalPage"));
const ObservabilidadePage = lazy(() => import("@/pages/admin/ObservabilidadePage"));
const FeatureFlagsPage = lazy(() => import("@/pages/admin/FeatureFlagsPage"));
const CobrancasPage = lazy(() => import("@/pages/admin/CobrancasPage"));
const AcessoIpPage = lazy(() => import("@/pages/admin/AcessoIpPage"));
const MalhaEventosPage = lazy(() => import("@/pages/admin/MalhaEventosPage"));
const ChavesIndicadores360 = lazy(() => import("@/pages/ChavesIndicadores360"));

export const adminRoutes = (
  <>
    {/* /admin nao tinha rota e o breadcrumb "Administracao" apontava para ele (404). */}
    <Route path="admin" element={<Navigate to="/admin/usuarios" replace />} />
    <Route
      path="admin/saude-backend"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <BackendHealthPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/backups"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <BackupsPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/circuit-breakers"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <CircuitBreakersPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/api"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <ApiPortalPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/simulacao"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <SimulationPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/usuarios"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <UsersPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/roles"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <RolesPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/configuracoes"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="form" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminSettingsPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/auditoria"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <AuditLogPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/eventos"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <MalhaEventosPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/webhook-events"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <WebhookEventsPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/auditoria-critica"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <AuditoriaCriticaPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/integracoes"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <IntegrationsPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/chaves-360"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <ChavesIndicadores360 />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/observabilidade"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <ObservabilidadePage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/funcionalidades"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <FeatureFlagsPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/cobrancas"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <CobrancasPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/acesso-ip"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <AcessoIpPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/automacoes"
      element={
        <RouteErrorBoundary>
          {/* U-063: a pagina abre com grade de KPIs e usa DashboardSkeleton no
              proprio loading (AutomacoesPage.tsx:255); o fallback "table"
              mostrava uma tabela antes e trocava por um dashboard depois. */}
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <AutomacoesPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="admin/telemetria"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminTelemetriaPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="seguranca"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="form" />}>
            <ProtectedRoute>
              <Seguranca />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="governanca"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <Governanca />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
  </>
);
