import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const iniciar = vi.fn();
const atualizarStatus = vi.fn();
vi.mock("@/hooks/useGestaoTarefasPage", () => ({
  useGestaoTarefasPage: () => ({
    tarefas: [],
    tarefasFiltradas: tarefas,
    isLoading: false,
    error: null,
    refetch: vi.fn(),
    searchTerm: "",
    setSearchTerm: vi.fn(),
    filtroStatus: "todos",
    setFiltroStatus: vi.fn(),
    filtroTipo: "todos",
    setFiltroTipo: vi.fn(),
    filtroOperador: "todos",
    setFiltroOperador: vi.fn(),
    stats: { total: 2, pendentes: 1, emAndamento: 1, concluidas: 0 },
    dadosStatus: [],
    dadosTipo: [],
    showDistribuir: false,
    setShowDistribuir: vi.fn(),
    showNovaTarefa: false,
    setShowNovaTarefa: vi.fn(),
    submitting: false,
    novaTarefa: { tipo: "separacao", descricao: "", prioridade: "media", quantidade: 0 },
    setNovaTarefa: vi.fn(),
    handleCriarTarefa: vi.fn(),
    handleIniciar: iniciar,
    handleConcluir: vi.fn(),
    handleMover: vi.fn(),
    handleAplicarFiltros: vi.fn(),
    filtrosAtuais: {},
    opcoesResponsavel: [],
    semOperadorPendentes: [],
    propsDistribuicao: () => ({}),
    distribuicao: { podeDistribuir: false },
    nomeOperador: () => undefined,
    atualizarStatus,
    completarTarefa: { mutateAsync: vi.fn() },
  }),
}));
vi.mock("@/hooks/useAcoesLote", async () => {
  const real = await vi.importActual<typeof import("@/hooks/useAcoesLote")>("@/hooks/useAcoesLote");
  return real;
});

const tarefas = [
  {
    id: "t1",
    status: "pendente",
    prioridade: "media",
    tipo: "separacao",
    quantidade: 3,
    instrucoes: "Separar lote A",
    descricao: "lote A",
  },
  {
    id: "t2",
    status: "pendente",
    prioridade: "media",
    tipo: "separacao",
    quantidade: 2,
    instrucoes: "Separar lote B",
    descricao: "lote B",
  },
];

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/tarefas/TarefaCard", () => ({
  TarefaCard: ({ tarefa, selecionada, onSelecionar }: any) => (
    <div>
      <span>{tarefa.instrucoes}</span>
      <button
        aria-label={`Selecionar ${tarefa.instrucoes}`}
        onClick={() => onSelecionar?.(tarefa.id)}
      >
        {selecionada ? "a" : "b"}
      </button>
    </div>
  ),
}));
vi.mock("@/components/tarefas/TarefaStats", () => ({ TarefaStats: () => null }));
vi.mock("@/components/tarefas/TarefaCharts", () => ({ TarefaCharts: () => null }));
vi.mock("@/components/tarefas/NovaTarefaDialog", () => ({ NovaTarefaDialog: () => null }));
vi.mock("@/components/tarefas/DistribuirAutomaticoDialog", () => ({
  DistribuirAutomaticoDialog: () => null,
}));
vi.mock("@/components/SavedFiltersDropdown", () => ({ SavedFiltersDropdown: () => null }));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (k: string) => k }) }));

import GestaoTarefas from "../GestaoTarefas";

describe("GestaoTarefas — ações em lote so separar e etiquetar", () => {
  beforeEach(() => vi.clearAllMocks());

  it("mostra a barra de lote ao selecionar tarefas, sem excluir nem cancelar", async () => {
    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <MemoryRouter>
          <GestaoTarefas />
        </MemoryRouter>
      </QueryClientProvider>
    );
    expect(screen.queryByText(/selecionad/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Selecionar Separar lote A"));
    fireEvent.click(screen.getByLabelText("Selecionar Separar lote B"));
    await waitFor(() => expect(screen.getByText(/2 selecionad/)).toBeInTheDocument());
    expect(screen.getByText("Separar em lote")).toBeInTheDocument();
    expect(screen.getByText("Etiquetar em lote")).toBeInTheDocument();
    expect(screen.queryByText(/Excluir/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Cancelar/)).not.toBeInTheDocument();
  });
});
