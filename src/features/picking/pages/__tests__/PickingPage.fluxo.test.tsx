import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import "@testing-library/jest-dom";
import i18n from "@/i18n";

const { estado, navigateMock, startTaskMock, finishTaskMock, cancelTaskMock, skipTaskMock } =
  vi.hoisted(() => ({
    estado: { taskId: undefined as string | undefined },
    navigateMock: vi.fn(),
    startTaskMock: vi.fn(),
    finishTaskMock: vi.fn(),
    cancelTaskMock: vi.fn(),
    skipTaskMock: vi.fn(),
  }));

vi.mock("react-router-dom", async () => {
  const real = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...real,
    useNavigate: () => navigateMock,
    useParams: () => ({ taskId: estado.taskId }),
  };
});

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/layout/PageTransition", () => ({
  PageTransition: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/common/LeaveGuard", () => ({ LeaveGuard: () => null }));
vi.mock("@/components/scanner/BarcodeScanner", () => ({ BarcodeScanner: () => null }));
vi.mock("@/hooks/useSpeechRecognition", () => ({
  useSpeechRecognition: () => ({
    transcript: "",
    isListening: false,
    start: vi.fn(),
    stop: vi.fn(),
    isSupported: false,
  }),
}));

const tarefas = [
  {
    id: "t-corredor-10",
    tipo: "picking",
    status: "pendente",
    prioridade: "media",
    produto_id: "p-1",
    produto_nome: "Camiseta",
    produto_sku: "SKU-1",
    posicao_origem_id: "pos-1",
    posicao_origem_codigo: "A-10-01",
    quantidade: 5,
    quantidade_executada: 0,
    zona: "A",
  },
  {
    id: "t-corredor-2",
    tipo: "picking",
    status: "pendente",
    prioridade: "media",
    produto_id: "p-2",
    produto_nome: "Caneca",
    produto_sku: "SKU-2",
    posicao_origem_id: "pos-2",
    posicao_origem_codigo: "A-02-01",
    quantidade: 3,
    quantidade_executada: 0,
    zona: "A",
  },
  {
    id: "t-urgente",
    tipo: "picking",
    status: "pendente",
    prioridade: "urgente",
    produto_id: "p-3",
    produto_nome: "Boné",
    produto_sku: "SKU-3",
    posicao_origem_id: "pos-3",
    posicao_origem_codigo: "Z-99-01",
    quantidade: 1,
    quantidade_executada: 0,
    zona: "Z",
  },
];

// F410: tarefas que ja sairam da fila nao podem aparecer como pendentes.
const tarefasForaDaFila = [
  { ...tarefas[0], id: "t-cancelada", status: "cancelada", produto_nome: "Cancelada" },
  { ...tarefas[0], id: "t-bloqueada", status: "bloqueada", produto_nome: "Bloqueada" },
  { ...tarefas[0], id: "t-concluida", status: "concluida", produto_nome: "Concluida" },
  { ...tarefas[0], id: "t-atrasada", status: "atrasada", produto_nome: "Atrasada" },
];

let filaAtual = tarefas;

vi.mock("../../hooks/usePicking", () => ({
  usePicking: () => ({
    tasks: filaAtual,
    isLoading: false,
    error: null,
    refetch: vi.fn(),
    startTask: startTaskMock,
    finishTask: finishTaskMock,
    cancelTask: cancelTaskMock,
    skipTask: skipTaskMock,
    isExcecao: false,
  }),
}));

const PickingPage = (await import("../PickingPage")).default;

function renderizar() {
  return render(
    <MemoryRouter>
      <PickingPage />
    </MemoryRouter>
  );
}

describe("PickingPage — fluxo de coleta", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  beforeEach(() => {
    vi.clearAllMocks();
    estado.taskId = undefined;
    filaAtual = tarefas;
  });

  it("U-148: ordena a fila por prioridade e depois pela rota (corredor numerico)", () => {
    renderizar();
    const nomes = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(nomes).toEqual(["Boné", "Caneca", "Camiseta"]);
  });

  it("U-148: mostra a proxima posicao da rota no card", () => {
    renderizar();
    expect(screen.getByText("Próxima posição da rota: A-02-01")).toBeInTheDocument();
    expect(screen.getByText("Próxima posição da rota: A-10-01")).toBeInTheDocument();
  });

  it("U-014: iniciar a tarefa navega para a URL da execucao", async () => {
    startTaskMock.mockResolvedValue(undefined);
    renderizar();

    await userEvent.click(screen.getAllByRole("button", { name: /Iniciar/ })[0]);

    await waitFor(() => expect(startTaskMock).toHaveBeenCalledWith("t-urgente"));
    expect(navigateMock).toHaveBeenCalledWith("/picking/t-urgente");
  });

  it("U-014: a execucao vem do :taskId da rota, nao de estado local", () => {
    estado.taskId = "t-corredor-2";
    renderizar();
    expect(screen.getByText("TAREFA EM ANDAMENTO")).toBeInTheDocument();
    expect(screen.getByText("Caneca")).toBeInTheDocument();
  });

  it("U-007: a execucao nao repete o botao Voltar para lista", () => {
    estado.taskId = "t-corredor-2";
    renderizar();
    expect(screen.queryByRole("button", { name: /Voltar para lista/i })).not.toBeInTheDocument();
  });

  it("U-135: quantidade diferente da pedida pede confirmacao de divergencia", async () => {
    estado.taskId = "t-corredor-2";
    finishTaskMock.mockResolvedValue(undefined);
    renderizar();

    await userEvent.type(screen.getByLabelText("Validar Produto (Scan)"), "SKU-2");
    await userEvent.type(screen.getByLabelText("Quantidade Coletada"), "2");

    expect(screen.getByText(/Diferente da quantidade pedida \(3\)/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Confirmar Coleta/ }));

    // Nao grava direto: abre o dialogo de divergencia.
    expect(finishTaskMock).not.toHaveBeenCalled();
    expect(await screen.findByText(/Registrar divergência de quantidade\?/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Registrar divergência" }));
    await waitFor(() => expect(finishTaskMock).toHaveBeenCalledWith("t-corredor-2", 2));
  });

  it("U-135: quantidade igual a pedida grava sem dialogo", async () => {
    estado.taskId = "t-corredor-2";
    finishTaskMock.mockResolvedValue(undefined);
    renderizar();

    await userEvent.type(screen.getByLabelText("Validar Produto (Scan)"), "SKU-2");
    await userEvent.type(screen.getByLabelText("Quantidade Coletada"), "3");
    await userEvent.click(screen.getByRole("button", { name: /Confirmar Coleta/ }));

    await waitFor(() => expect(finishTaskMock).toHaveBeenCalledWith("t-corredor-2", 3));
    expect(screen.queryByText(/Registrar divergência de quantidade\?/)).not.toBeInTheDocument();
  });

  it("F118: coleta maior que o pedido e recusada antes de chamar a RPC", async () => {
    estado.taskId = "t-corredor-2";
    finishTaskMock.mockResolvedValue(undefined);
    renderizar();

    await userEvent.type(screen.getByLabelText("Validar Produto (Scan)"), "SKU-2");
    await userEvent.type(screen.getByLabelText("Quantidade Coletada"), "9");
    await userEvent.click(screen.getByRole("button", { name: /Confirmar Coleta/ }));

    expect(finishTaskMock).not.toHaveBeenCalled();
    expect(screen.queryByText(/Registrar divergência de quantidade\?/)).not.toBeInTheDocument();
  });

  it("F282: codigo da posicao nao valida a coleta como se fosse o produto", async () => {
    estado.taskId = "t-corredor-2";
    renderizar();

    await userEvent.type(screen.getByLabelText("Validar Produto (Scan)"), "A-02-01");
    await userEvent.type(screen.getByLabelText("Quantidade Coletada"), "3");

    expect(screen.getByText(/Código não confere\. Esperado: SKU-2/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Confirmar Coleta/ })).toBeDisabled();
  });

  it("F282: SKU do produto valida a coleta", async () => {
    estado.taskId = "t-corredor-2";
    renderizar();

    await userEvent.type(screen.getByLabelText("Validar Produto (Scan)"), "SKU-2");
    await userEvent.type(screen.getByLabelText("Quantidade Coletada"), "3");

    expect(screen.getByText("Código confere com o produto da tarefa")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Confirmar Coleta/ })).toBeEnabled();
  });

  it("F124: clique repetido nao conclui a tarefa duas vezes", async () => {
    estado.taskId = "t-corredor-2";
    let resolver: () => void = () => {};
    finishTaskMock.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolver = resolve;
        })
    );
    renderizar();

    await userEvent.type(screen.getByLabelText("Validar Produto (Scan)"), "SKU-2");
    await userEvent.type(screen.getByLabelText("Quantidade Coletada"), "3");
    const confirmar = screen.getByRole("button", { name: /Confirmar Coleta/ });

    // Dois cliques antes da RPC responder: o segundo nao pode abrir outra conclusao.
    await userEvent.click(confirmar);
    await userEvent.click(confirmar);
    expect(finishTaskMock).toHaveBeenCalledTimes(1);

    resolver();
    await waitFor(() => expect(screen.queryByText(/Concluir picking/)).not.toBeInTheDocument());
    expect(finishTaskMock).toHaveBeenCalledTimes(1);
  });

  it("F283: quantidade fracionada nao chega ao banco", async () => {
    estado.taskId = "t-corredor-2";
    renderizar();

    await userEvent.type(screen.getByLabelText("Validar Produto (Scan)"), "SKU-2");
    const campo = screen.getByLabelText("Quantidade Coletada");
    // "2.5" digitado no campo: `tarefas.quantidade` e INTEGER, entao a tela reduz para inteiro.
    await userEvent.type(campo, "2.5");
    expect(campo).toHaveValue(2);
    expect(screen.getByRole("button", { name: /Confirmar Coleta/ })).toBeEnabled();
  });

  it("U-138: ao concluir, oferece o proximo item da fila", async () => {
    estado.taskId = "t-corredor-2";
    finishTaskMock.mockResolvedValue(undefined);
    renderizar();

    await userEvent.type(screen.getByLabelText("Validar Produto (Scan)"), "SKU-2");
    await userEvent.type(screen.getByLabelText("Quantidade Coletada"), "3");
    await userEvent.click(screen.getByRole("button", { name: /Confirmar Coleta/ }));

    const proximo = await screen.findByRole("button", { name: /Próximo item:/ });
    await userEvent.click(proximo);
    expect(navigateMock).toHaveBeenCalledWith("/picking/t-urgente", { replace: true });
  });

  it("F410: tarefa cancelada, bloqueada ou concluida sai da fila do separador", () => {
    filaAtual = tarefasForaDaFila;
    renderizar();

    expect(screen.queryByText("Cancelada")).not.toBeInTheDocument();
    expect(screen.queryByText("Bloqueada")).not.toBeInTheDocument();
    expect(screen.queryByText("Concluida")).not.toBeInTheDocument();
    // atrasada ainda precisa ser coletada
    expect(screen.getAllByText("Atrasada").length).toBeGreaterThan(0);
  });

  it("F410: o badge mostra o status real da tarefa", () => {
    filaAtual = tarefasForaDaFila;
    renderizar();

    expect(screen.getAllByText("Atrasada", { selector: "span" }).length).toBeGreaterThan(0);
  });

  it("F410: prioridade urgente ganha o destaque de risco", () => {
    renderizar();
    const badgeUrgente = screen.getByText("URGENTE");
    expect(badgeUrgente.className).toContain("bg-destructive");
    expect(screen.getAllByText("MEDIA")[0]).not.toHaveClass("bg-destructive");
  });

  it("pular item: motivo curto bloqueia o botao e o motivo valido chama a RPC e volta a fila", async () => {
    estado.taskId = "t-corredor-2";
    skipTaskMock.mockResolvedValue(undefined);
    renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Pular item" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    const botoes = screen.getAllByRole("button", { name: "Pular item" });
    const botaoDialogo = botoes[botoes.length - 1];
    expect(botaoDialogo).toBeDisabled();

    await userEvent.type(screen.getByLabelText("Motivo (obrigatório)"), "ab");
    expect(screen.getByRole("alert")).toHaveTextContent("pelo menos 3 caracteres");
    expect(botaoDialogo).toBeDisabled();

    await userEvent.type(screen.getByLabelText("Motivo (obrigatório)"), "c");
    await userEvent.click(botaoDialogo);

    await waitFor(() => expect(skipTaskMock).toHaveBeenCalledWith("t-corredor-2", "abc"));
    expect(navigateMock).toHaveBeenCalledWith("/picking", { replace: true });
  });

  it("cancelar tarefa: motivo opcional, chama a RPC e volta a fila", async () => {
    estado.taskId = "t-corredor-2";
    cancelTaskMock.mockResolvedValue(undefined);
    renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Cancelar tarefa" }));
    const botoes = screen.getAllByRole("button", { name: "Cancelar tarefa" });
    const botaoDialogo = botoes[botoes.length - 1];
    expect(botaoDialogo).toBeEnabled();
    await userEvent.click(botaoDialogo);

    await waitFor(() => expect(cancelTaskMock).toHaveBeenCalledWith("t-corredor-2", ""));
    expect(navigateMock).toHaveBeenCalledWith("/picking", { replace: true });
  });

  it("pular item: erro da RPC mantem o dialogo aberto e nao navega", async () => {
    estado.taskId = "t-corredor-2";
    skipTaskMock.mockRejectedValue(new Error("sem permissao"));
    renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Pular item" }));
    await userEvent.type(screen.getByLabelText("Motivo (obrigatório)"), "avaria");
    const botoes = screen.getAllByRole("button", { name: "Pular item" });
    await userEvent.click(botoes[botoes.length - 1]);

    await waitFor(() => expect(skipTaskMock).toHaveBeenCalled());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
