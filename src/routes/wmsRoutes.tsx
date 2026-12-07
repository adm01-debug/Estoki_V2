import { Suspense, lazy } from "react";
import { Navigate, Route } from "react-router-dom";
import { RouteLoadingFallback } from "@/components/common/RouteLoadingFallback";
import { LoadingFallback } from "@/components/common/LoadingFallback";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleRoute } from "@/components/auth/RoleRoute";
import { RouteErrorBoundary } from "@/components/common/RouteErrorBoundary";

// WMS Operations
const Estoque = lazy(() => import("@/features/inventory/pages/EstoquePage"));
const Triagem = lazy(() => import("@/features/quality/pages/TriagemPage"));
const QualityPage = lazy(() => import("@/pages/quality/QualityPage"));
const Recebimento = lazy(() => import("@/features/receiving/pages/RecebimentoPage"));
const Armazenamento = lazy(() => import("@/pages/Armazenamento"));
const ConferenciaRecebimento = lazy(
  () => import("@/features/receiving/pages/ConferenciaRecebimento")
);
const Scanner = lazy(() => import("@/pages/Scanner"));

// Products & Inventory
const Produtos = lazy(() => import("@/pages/Produtos"));
const Lotes = lazy(() => import("@/pages/Lotes"));
const Posicoes = lazy(() => import("@/pages/Posicoes"));
const InventarioCicloDetalhe = lazy(() => import("@/pages/InventarioCicloDetalhe"));
const CurvaABC = lazy(() => import("@/features/analytics/pages/ABCAnalysisPage"));
const OcupacaoVisual = lazy(() => import("@/pages/OcupacaoVisual"));

// Picking & Waves
const PickingPage = lazy(() => import("@/features/picking/pages/PickingPage"));
const PutawayPage = lazy(() => import("@/pages/putaway/PutawayPage"));
const Ondas = lazy(() => import("@/pages/Ondas"));
const GestaoTarefas = lazy(() => import("@/pages/GestaoTarefas"));
const AjustesEstoque = lazy(() => import("@/pages/AjustesEstoque"));

// Shipping
const Romaneios = lazy(() => import("@/pages/Romaneios"));
const KanbanPipeline = lazy(() => import("@/pages/KanbanPipeline"));

// Triagem Detail
const DashboardTriador = lazy(() => import("@/features/quality/pages/DashboardTriador"));
const FormularioTriagem = lazy(() => import("@/features/quality/pages/FormularioTriagem"));
const SetorConserto = lazy(() => import("@/pages/SetorConserto"));
const InventoryPage = lazy(() => import("@/features/inventory/pages/InventoryPage"));
const InventarioCiclico = lazy(() => import("@/features/inventory/pages/InventarioCiclico"));
const StockMovementsPage = lazy(() => import("@/pages/inventory/StockMovementsPage"));
const EstoqueSegurancaPage = lazy(() => import("@/features/inventory/pages/EstoqueSegurancaPage"));

export const wmsRoutes = (
  <>
    {/* WMS Operations */}
    {/* Operacao de armazem: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["operador", "supervisor", "admin"]} />}>
      <Route
        path="estoque"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <Estoque />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="triagem"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <Triagem />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="triagem/:id"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="form" />}>
              <FormularioTriagem />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="recebimento"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <Recebimento />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      {/* F376: /movimentacao e /inventory/movements mostravam o mesmo dado com
          numeros diferentes (200 fixos vs paginacao real). A oficial e
          /inventory/movements; esta rota vira redirect para nao quebrar link. */}
      <Route path="movimentacao" element={<Navigate to="/inventory/movements" replace />} />
      <Route
        path="armazenamento"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <Armazenamento />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      {/* As duas rotas carregam ConferenciaRecebimento, cuja unica acao e o UPDATE em lotes
          (ConferenciaRecebimento.tsx:177-178), restrito a admin/supervisor pela RLS
          (supabase/migrations/20260516140930_06010ed1-5d32-4d8d-9c17-6c2c9a3a68b6.sql:38-46):
          sem o guard o operador abria a tela, contava e so era barrado ao salvar. */}
      <Route
        path="recebimento/:id"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="form" />}>
              <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
                <ConferenciaRecebimento />
              </ProtectedRoute>
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="recebimento/conferencia/:id"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="form" />}>
              <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
                <ConferenciaRecebimento />
              </ProtectedRoute>
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="scanner"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<LoadingFallback />}>
              <Scanner />
            </Suspense>
          </RouteErrorBoundary>
        }
      />

      {/* Products & Inventory */}
      <Route
        path="produtos"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <Produtos />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="lotes"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <Lotes />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>
    <Route
      path="posicoes"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <Posicoes />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    {/* F376: /inventory e o Centro de Inventario (contagem avulsa); /inventario
        e a lista de ciclos ciclicos, onde o ciclo e criado e iniciado. O item
        "Inventario Ciclico" do menu abria um redirect para /inventory e a tela
        de ciclos ficava inacessivel por link. */}
    <Route
      path="inventario"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <InventarioCiclico />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="inventario/:id"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="form" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <InventarioCicloDetalhe />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="curva-abc"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <CurvaABC />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    {/* Operacao de armazem: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["operador", "supervisor", "admin"]} />}>
      <Route
        path="ocupacao"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
              <OcupacaoVisual />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>

    {/* Picking & Waves */}
    {/* Operacao de armazem: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["operador", "supervisor", "admin"]} />}>
      <Route
        path="picking"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <PickingPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      {/* U-014: a execucao da coleta tem URL propria, para recarregar e voltar sem perder a tarefa. */}
      <Route
        path="picking/:taskId"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <PickingPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="putaway"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <PutawayPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>
    <Route
      path="ondas"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <Ondas />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    {/* Operacao de armazem: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["operador", "supervisor", "admin"]} />}>
      <Route
        path="tarefas"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <GestaoTarefas />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>
    {/* Sem papel de proposito: /ajustes e a unica tela onde o operador SOLICITA ajuste
        (dialogo em src/pages/AjustesEstoque.tsx). Fechar para admin/supervisor tiraria
        esse pedido do operador — decisao do dono (etapa 074). */}
    <Route
      path="ajustes"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <AjustesEstoque />
          </Suspense>
        </RouteErrorBoundary>
      }
    />

    {/* Shipping */}
    {/* Operacao de armazem: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["operador", "supervisor", "admin"]} />}>
      <Route
        path="romaneios"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <Romaneios />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route
        path="kanban"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
              <KanbanPipeline />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>

    {/* Triagem Detail */}
    {/* Operacao de armazem: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["operador", "supervisor", "admin"]} />}>
      <Route
        path="triador"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
              <DashboardTriador />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      {/* U-146: laudo sem :id nao tem o que mostrar — volta para a lista em vez
          de abrir uma tela vazia que suja o historico. A entrada real e triagem/:id. */}
      <Route path="formulario-triagem" element={<Navigate to="/triagem" replace />} />
    </Route>
    {/* Etapa 112: /setor-conserto ficou fora do primeiro lote ate a policy de
        recuperacao_materiais ser apurada. Apurada em 20261130130000_UI_setor_conserto.sql
        (SELECT livre; escrita so para admin via has_role). O conserto e etapa da triagem:
        o operador abre o lote e o supervisor/admin libera. */}
    <Route element={<RoleRoute allowedRoles={["operador", "supervisor", "admin"]} />}>
      <Route
        path="setor-conserto"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <SetorConserto />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
    </Route>
    {/* Operacao de armazem: exige papel (etapa 112) */}
    <Route element={<RoleRoute allowedRoles={["operador", "supervisor", "admin"]} />}>
      {/* F376 mandava /qualidade para /triagem, mas a triagem so grava em
          eventos_triagem: inspecoes_qualidade ficava sem caminho de escrita na UI
          (25 registros gravados). O menu (sidebarNavData:206) aponta para /qualidade,
          que passa a entregar a tela de inspecoes; /inspecoes-qualidade (item
          secundario do mesmo menu) vira redirect para nao manter duas rotas da
          mesma tela. */}
      <Route
        path="qualidade"
        element={
          <RouteErrorBoundary>
            <Suspense fallback={<RouteLoadingFallback type="table" />}>
              <QualityPage />
            </Suspense>
          </RouteErrorBoundary>
        }
      />
      <Route path="inspecoes-qualidade" element={<Navigate to="/qualidade" replace />} />
    </Route>
    <Route
      path="inventory"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="dashboard" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <InventoryPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="inventory/movements"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <StockMovementsPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
    <Route
      path="estoque/seguranca"
      element={
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoadingFallback type="table" />}>
            <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
              <EstoqueSegurancaPage />
            </ProtectedRoute>
          </Suspense>
        </RouteErrorBoundary>
      }
    />
  </>
);
