import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import i18n from "@/i18n";
import GestaoTarefas from "@/pages/GestaoTarefas";

const OP = "11111111-1111-4111-8111-111111111111";

const { estado, atribuirMock, distribuirMock } = vi.hoisted(() => ({
  estado: { podeDistribuir: true },
  atribuirMock: vi.fn().mockResolvedValue(true),
  distribuirMock: vi.fn().mockResolvedValue(true),
}));

const tarefas = [
  {
    id: "t-livre",
    tipo: "separacao",
    status: "pendente",
    prioridade: "media",
    descricao: "Tarefa livre",
    operador_id: null,
    quantidade: 2,
  },
  {
    id: "t-da-ana",
    tipo: "separacao",
    status: "atribuida",
    prioridade: "media",
    descricao: "Tarefa da Ana",
    operador_id: OP,
    quantidade: 1,
  },
  {
    id: "t-concluida",
    tipo: "separacao",
    status: "concluida",
    prioridade: "media",
    descricao: "Tarefa pronta",
    operador_id: OP,
    quantidade: 1,
  },
];

vi.mock("@/hooks/useTarefas", () => ({
  useTarefas: () => ({
    tarefas,
    isLoading: false,
    error: null,
    refetch: vi.fn(),
    createTarefa: { mutateAsync: vi.fn() },
    completarTarefa: { mutateAsync: vi.fn() },
  }),
}));
vi.mock("@/hooks/useDistribuicaoTarefas", () => ({
  useDistribuicaoTarefas: () => ({
    podeDistribuir: estado.podeDistribuir,
    operadores: [{ id: OP, nome: "Ana", carga: 2 }],
    operadoresLoading: false,
    operadoresErro: false,
    recarregarOperadores: vi.fn(),
    atribuir: atribuirMock,
    atribuindoId: undefined,
    distribuir: distribuirMock,
    distribuindo: false,
  }),
}));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/filters/SavedFiltersDropdown", () => ({ SavedFiltersDropdown: () => null }));
vi.mock("@/hooks/useSavedFilters", () => ({ useApplyDefaultSavedFilter: () => undefined }));
vi.mock("@/components/tarefas/TarefaCharts", () => ({ TarefaCharts: () => null }));
vi.mock("@/components/ui/kanban/KanbanBoard", () => ({
  KanbanBoard: ({
    columns,
    items,
    renderItem,
  }: {
    columns: { id: string; title: string }[];
    items: { id: string; columnId: string }[];
    renderItem: (item: { id: string }) => React.ReactNode;
  }) => (
    <div data-testid="kanban">
      {columns.map((c) => (
        <section key={c.id} aria-label={c.title}>
          {items.filter((i) => i.columnId === c.id).map((i) => renderItem(i))}
        </section>
      ))}
    </div>
  ),
}));

if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.setPointerCapture = () => {};
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

describe("GestaoTarefas - distribuição aos operadores", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });
  beforeEach(() => {
    estado.podeDistribuir = true;
    vi.clearAllMocks();
  });

  it("supervisor vê o operador de cada tarefa, a coluna Atribuída e o botão de distribuir", () => {
    render(<GestaoTarefas />);
    expect(screen.getByRole("button", { name: /Distribuir automaticamente/ })).toBeInTheDocument();
    const atribuidas = screen.getByRole("region", { name: "Atribuída" });
    expect(within(atribuidas).getByText("Tarefa da Ana")).toBeInTheDocument();
    expect(within(atribuidas).getByText("Ana")).toBeInTheDocument();
    const pendentes = screen.getByRole("region", { name: "Pendentes" });
    expect(within(pendentes).getByText("Sem operador")).toBeInTheDocument();
  });

  it("abre o diálogo com a contagem de pendentes sem operador e envia o limite", async () => {
    render(<GestaoTarefas />);
    await userEvent.click(screen.getByRole("button", { name: /Distribuir automaticamente/ }));
    expect(
      await screen.findByText("1 tarefa pendente sem operador na lista atual.")
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Distribuir" }));
    await waitFor(() => expect(distribuirMock).toHaveBeenCalledWith(1));
  });

  it("operador comum não vê botão nem seletor de atribuição", () => {
    estado.podeDistribuir = false;
    render(<GestaoTarefas />);
    expect(screen.queryByRole("button", { name: /Distribuir automaticamente/ })).toBeNull();
    expect(screen.queryByRole("combobox", { name: "Atribuir tarefa a um operador" })).toBeNull();
  });

  it("escolher outro operador no seletor da tarefa chama atribuir", async () => {
    render(<GestaoTarefas />);
    const pendentes = screen.getByRole("region", { name: "Pendentes" });
    await userEvent.click(
      within(pendentes).getByRole("combobox", { name: "Atribuir tarefa a um operador" })
    );
    await userEvent.click(await screen.findByRole("option", { name: "Ana (2 em aberto)" }));
    expect(atribuirMock).toHaveBeenCalledWith("t-livre", OP);
  });
});
