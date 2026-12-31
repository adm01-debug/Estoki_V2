import { Suspense, lazy } from "react";
import { Navigate, Route } from "react-router-dom";
import { envConfig } from "@/config/environment";
import { RouteLoadingFallback } from "@/components/common/RouteLoadingFallback";
import { LoadingFallback } from "@/components/common/LoadingFallback";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleRoute } from "@/components/auth/RoleRoute";
import { RouteErrorBoundary } from "@/components/common/RouteErrorBoundary";

// Customers & Orders
const CustomersPage = lazy(() => import("@/pages/customers/CustomersPage"));
const CustomerDetailPage = lazy(() => import("@/pages/customers/CustomerDetailPage"));
const OrdersPage = lazy(() => import("@/pages/orders/OrdersPage"));
const OrderDetailPage = lazy(() => import("@/pages/orders/OrderDetailPage"));
const SerialsPage = lazy(() => import("@/pages/serials/SerialsPage"));
const CategoriesPage = lazy(() => import("@/pages/categories/CategoriesPage"));
const WarehousesPage = lazy(() => import("@/pages/warehouses/WarehousesPage"));
const WarehouseDetailPage = lazy(() => import("@/pages/warehouses/WarehouseDetailPage"));
const MultiWarehouseDashboardPage = lazy(
  () => import("@/features/multiWarehouse/pages/MultiWarehouseDashboardPage")
);

// User & Misc
const Configuracoes = lazy(() => import("@/pages/Configuracoes"));
const ProfilePage = lazy(() => import("@/pages/profile/ProfilePage"));
const HelpPage = lazy(() => import("@/pages/help/HelpPage"));
const NotificationsPage = lazy(() => import("@/pages/notifications/NotificationsPage"));
const Gamificacao = lazy(() => import("@/pages/Gamificacao"));
const NotFound = lazy(() => import("@/pages/NotFound"));

// New Features
const AssistenteIA = lazy(() => import("@/pages/AssistenteIA"));
const ImportExport = lazy(() => import("@/pages/ImportExport"));
const Automacoes = lazy(() => import("@/pages/Automacoes"));
const DashboardTempoReal = lazy(() => import("@/features/analytics/pages/RealtimeDashboardPage"));
const RelatoriosAgendados = lazy(() => import("@/pages/RelatoriosAgendados"));
const AprovacaoMovimentacoes = lazy(() => import("@/pages/AprovacaoMovimentacoes"));
const FornecedoresAvancado = lazy(() => import("@/pages/FornecedoresAvancado"));
const PedidosCompra = lazy(() => import("@/pages/PedidosCompra"));
const ModoOffline = lazy(() => import("@/pages/ModoOffline"));
const EndereçamentoAutomatico = lazy(() => import("@/pages/EndereçamentoAutomatico"));
const IntegracaoTransportadoras = lazy(() => import("@/pages/IntegracaoTransportadoras"));
const PrevisaoDemandaIA = lazy(() => import("@/features/analytics/pages/DemandForecastPage"));
const Etiquetas = lazy(() => import("@/pages/Etiquetas"));
const TemposSetor = lazy(() => import("@/pages/TemposSetor"));
const MovimentacaoVolume = lazy(() => import("@/pages/MovimentacaoVolume"));
const TarefasKit = lazy(() => import("@/features/tarefas/pages/TarefasPage"));

export const featureRoutes = (
  <>
    {/* Customers & Orders */}
    {/* Cadastro e gestao: categorias (etapa 074), clientes e pedidos (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["admin", "supervisor"]} />}>
      <Route
        path="categorias"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <CategoriesPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="clientes"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <CustomersPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="clientes/:id"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="form" />}>
              <CustomerDetailPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="pedidos"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <OrdersPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="pedidos/:id"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="form" />}>
              <OrderDetailPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>
    {/* Operacao de armazem: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["operador", "supervisor", "admin"]} />}>
      <Route
        path="seriais"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <SerialsPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>
    {/* Armazens (etapa 074) e painel gerencial (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["admin", "supervisor"]} />}>
      <Route
        path="armazens"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <WarehousesPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="dashboard-gerencial"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
              <MultiWarehouseDashboardPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="armazens/:id"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="form" />}>
              <WarehouseDetailPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>

    {/* User */}
    {/* Sem papel de proposito (etapa 112): /perfil, /ajuda e /notificacoes sao telas que todo
        papel precisa; exigir papel aqui tranca o usuario fora do proprio cadastro. */}
    {/* E-188: /configuracoes lia e gravava parâmetros do sistema sem guarda de papel —
        qualquer operador logado abria a tela. A RLS já barrava a escrita, mas a leitura
        de configuração ficava aberta. Por isso só esta rota exige admin/supervisor abaixo. */}
    <Route
      path="configuracoes"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="form" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <Configuracoes />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="perfil"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="form" />}>
            <ProfilePage />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="ajuda"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            <HelpPage />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="notificacoes"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <NotificationsPage />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    {/* Sem papel de proposito (etapa 112): /gamificacao e /assistente-ia ficam abertas a
        qualquer autenticado. Gamificacao so existe onde a flag de ambiente esta ligada. */}
    <Route
      path="gamificacao"
      element={
        envConfig.features.gamification ? (
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
              <Gamificacao />
            </Suspense>
          </RouteErrorBoundary>
        ) : (
          <Navigate to="/dashboard" replace />
        )
      }
    />
    <Route
      path="assistente-ia"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <AssistenteIA />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    {/* Importacao/exportacao em massa: escrita (etapa 074) */}
    <Route element={<RoleRoute allowedRoles={["admin", "supervisor"]} />}>
      <Route
        path="import-export"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <ImportExport />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>
    <Route
      path="automacoes"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <Automacoes />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    {/* Painel gerencial: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["admin", "supervisor"]} />}>
      <Route
        path="dashboard-realtime"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
              <DashboardTempoReal />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>
    <Route
      path="relatorios-agendados"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <RelatoriosAgendados />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="pedidos-compra"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <PedidosCompra />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="aprovacoes"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <AprovacaoMovimentacoes />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="fornecedores-avancado"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <FornecedoresAvancado />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    {/* Sem papel de proposito (etapa 112): /modo-offline fica aberta a qualquer autenticado. */}
    <Route
      path="modo-offline"
      element={
        envConfig.features.offlineMode ? (
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
              <ModoOffline />
            </Suspense>
          </RouteErrorBoundary>
        ) : (
          <Navigate to="/dashboard" replace />
        )
      }
    />
    {/* Operacao de armazem: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["operador", "supervisor", "admin"]} />}>
      <Route
        path="enderecamento"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
              <EndereçamentoAutomatico />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>
    {/* Cadastro e gestao: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["admin", "supervisor"]} />}>
      <Route
        path="transportadoras"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <IntegracaoTransportadoras />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>
    <Route
      path="previsao-demanda"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <PrevisaoDemandaIA />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    {/* Operacao de armazem: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["operador", "supervisor", "admin"]} />}>
      <Route
        path="etiquetas"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="form" />}>
              <Etiquetas />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="tempos-setor"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="form" />}>
              <TemposSetor />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      {/* E400/R153: o movimento do volume exige o bipe do proprio codigo; a tela so envia
          depois da leitura e o banco recusa sem ela. */}
      <Route
        path="movimentacao-volume"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="form" />}>
              <MovimentacaoVolume />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>

    {/* E077: tarefas do kit (promo-tarefas sobre `tarefas_kit`). Convive com a
        tela antiga — nenhum papel novo é exigido porque quem vê o próprio
        trabalho é todo mundo; a permissão real é a RLS de `tarefas_kit`. */}
    <Route
      path="tarefas-kit"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute>
              <TarefasKit />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />

    {/* Sem papel de proposito (etapa 112): o catch-all nunca entra em grupo de papel. */}
    <Route
      path="*"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            <NotFound />
          </Suspense>
        </RouteErrorBoundary>
      }
    />
  </>
);
