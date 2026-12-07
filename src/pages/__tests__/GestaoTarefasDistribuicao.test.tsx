import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import i18n from "@/i18n";
import GestaoTarefas from "@/pages/GestaoTarefas";

const OP = "11111111-1111-4111-8111-111111111111";
const ADMIN = "44444444-4444-4444-8444-444444444444";
const SEM_NOME = "55555555-5555-4555-8555-555555555555";

const { estado, atribuirMock, distribuirMock, iniciarMock } = vi.hoisted(() => ({
  estado: { podeDistribuir: true },
  atribuirMock: vi.fn().mockResolvedValue(true),
  distribuirMock: vi.fn().mockResolvedValue(true),
  iniciarMock: vi.fn().mockResolvedValue({}),
}));

const tarefas = [
  {
    id: "t-livre",
    tipo: "separacao",
    status: "pendente",
    prioridade: "media",
    instrucoes: "Tarefa livre",
    operador_id: null,
    quantidade: 2,
  },
  {
    id: "t-da-ana",
    tipo: "separacao",
    status: "atribuida",
    prioridade: "media",
    instrucoes: "Tarefa da Ana",
    operador_id: OP,
    quantidade: 1,
  },
  {
    id: "t-do-admin",
    tipo: "separacao",
    status: "atribuida",
    prioridade: "media",
    instrucoes: "Tarefa do admin",
    operador_id: ADMIN,
    quantidade: 1,
  },
  {
    id: "t-sem-nome",
    tipo: "separacao",
    status: "atribuida",
    prioridade: "media",
    instrucoes: "Tarefa sem nome",
    operador_id: SEM_NOME,
    quantidade: 1,
  },
  {
    id: "t-concluida",
    tipo: "separacao",
    status: "concluida",
    prioridade: "media",
    instrucoes: "Tarefa pronta",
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
    iniciarTarefa: { mutateAsync: iniciarMock },
    completarTarefa: { mutateAsync: vi.fn() },
  }),
}));
vi.mock("@/hooks/useDistribuicaoTarefas", () => ({
  useDistribuicaoTarefas: () => ({
    podeDistribuir: estado.podeDistribuir,
    operadores: [{ id: OP, nome: "Ana", carga: 2 }],
    responsaveis: { [OP]: "Ana", [ADMIN]: "Administrador Geral", [SEM_NOME]: null },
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

  it("mostra o nome de responsável admin/supervisor (fora do rodízio) e rótulo neutro sem nome, nunca UUID", () => {
    render(<GestaoTarefas />);
    const atribuidas = screen.getByRole("region", { name: "Atribuída" });
    expect(within(atribuidas).getAllByText("Administrador Geral").length).toBeGreaterThan(0);
    expect(within(atribuidas).getAllByText("Responsável").length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toContain(ADMIN.slice(0, 8));
    expect(document.body.textContent).not.toContain(SEM_NOME.slice(0, 8));
  });

  it("o seletor de uma tarefa de admin mostra o nome dele em vez de ficar vazio", () => {
    render(<GestaoTarefas />);
    const atribuidas = screen.getByRole("region", { name: "Atribuída" });
    const seletores = within(atribuidas).getAllByRole("combobox", {
      name: "Atribuir tarefa a um operador",
    });
    expect(seletores.some((el) => el.textContent?.includes("Administrador Geral"))).toBe(true);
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

  it("o botão de iniciar aparece em tarefa atribuída e grava o início", async () => {
    render(<GestaoTarefas />);
    const atribuidas = screen.getByRole("region", { name: "Atribuída" });
    const iniciar = atribuidas.querySelector("svg.lucide-play")?.closest("button");
    expect(iniciar).not.toBeNull();
    await userEvent.click(iniciar as HTMLElement);
    await waitFor(() => expect(iniciarMock).toHaveBeenCalledWith("t-da-ana"));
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
