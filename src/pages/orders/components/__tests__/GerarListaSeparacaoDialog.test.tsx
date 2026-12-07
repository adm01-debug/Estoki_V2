import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import "@testing-library/jest-dom";
import i18n from "@/i18n";
import { invokeFn } from "@/lib/edge/invoke";
import { GerarListaSeparacaoDialog } from "../GerarListaSeparacaoDialog";

vi.mock("@/lib/edge/invoke", async () => {
  const real = await vi.importActual<typeof import("@/lib/edge/invoke")>("@/lib/edge/invoke");
  return { ...real, invokeFn: vi.fn() };
});

const ITENS = [
  {
    quantidade: 10,
    quantidade_atendida: 0,
    produto_id: "prod-1",
    produto: { nome: "Caneca Azul" },
  },
  {
    quantidade: 4,
    quantidade_atendida: 0,
    produto_id: "prod-2",
    produto: { nome: "Squeeze Preto" },
  },
];

const RESPOSTA = {
  success: true,
  pedido: { id: "ped-1", codigo: "PED-1", status: "pendente" },
  estrategia: "FIFO",
  itens: [
    {
      produto_id: "prod-1",
      posicao_id: "pos-1",
      posicao_codigo: "PP1-E-1",
      zona: "ZONA-A",
      nivel: "1",
      box: null,
      secao: "E",
      lote_id: "l-1",
      lote_numero: "LOTE-9",
      validade: null,
      quantidade_separar: 10,
      estoque_posicao_id: "ep-1",
    },
  ],
  tarefas_criadas: 1,
  tarefas: [],
  faltantes: [{ produto_id: "prod-2", faltante: 4 }],
  completo: false,
};

function renderizar(itens = ITENS) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <GerarListaSeparacaoDialog pedidoId="ped-1" codigo="PED-1" itens={itens} />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("GerarListaSeparacaoDialog", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });
  beforeEach(() => vi.clearAllMocks());

  it("mostra o resumo e envia o pedido com a estratégia escolhida", async () => {
    vi.mocked(invokeFn).mockResolvedValue(RESPOSTA);
    const user = userEvent.setup();
    renderizar();

    await user.click(screen.getByRole("button", { name: "Gerar lista de separação" }));
    expect(screen.getByText("2 produto(s) e 14 unidade(s) a separar.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Gerar lista" }));

    await waitFor(() =>
      expect(invokeFn).toHaveBeenCalledWith("generate-pick-list", {
        orderId: "ped-1",
        items: [
          { productId: "prod-1", quantity: 10 },
          { productId: "prod-2", quantity: 4 },
        ],
        strategy: "FIFO",
      })
    );
  });

  it("exibe linhas da lista, selo de estoque insuficiente e faltantes", async () => {
    vi.mocked(invokeFn).mockResolvedValue(RESPOSTA);
    const user = userEvent.setup();
    renderizar();

    await user.click(screen.getByRole("button", { name: "Gerar lista de separação" }));
    await user.click(screen.getByRole("button", { name: "Gerar lista" }));

    expect(await screen.findByText("Estoque insuficiente")).toBeInTheDocument();
    expect(screen.getByText("1 tarefa de separação criada")).toBeInTheDocument();
    expect(screen.getByText(/PP1-E-1/)).toBeInTheDocument();
    expect(screen.getByText("LOTE-9")).toBeInTheDocument();
    expect(screen.getByText("Faltam 4 un. de Squeeze Preto")).toBeInTheDocument();
  });

  it("avisa quando não há saldo para nenhum item", async () => {
    vi.mocked(invokeFn).mockResolvedValue({
      ...RESPOSTA,
      itens: [],
      tarefas_criadas: 0,
      faltantes: [{ produto_id: "prod-1", faltante: 10 }],
    });
    const user = userEvent.setup();
    renderizar();

    await user.click(screen.getByRole("button", { name: "Gerar lista de separação" }));
    await user.click(screen.getByRole("button", { name: "Gerar lista" }));

    expect(await screen.findByText("Sem estoque disponível")).toBeInTheDocument();
    expect(screen.getByText("Faltam 10 un. de Caneca Azul")).toBeInTheDocument();
  });

  it("mostra o erro da edge dentro do diálogo e permite tentar de novo", async () => {
    vi.mocked(invokeFn).mockRejectedValue(
      new Error("O pedido PED-1 já tem 2 tarefa(s) em aberto.")
    );
    const user = userEvent.setup();
    renderizar();

    await user.click(screen.getByRole("button", { name: "Gerar lista de separação" }));
    await user.click(screen.getByRole("button", { name: "Gerar lista" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível gerar a lista: O pedido PED-1 já tem 2 tarefa(s) em aberto."
    );
    expect(screen.getByRole("button", { name: "Gerar lista" })).toBeEnabled();
  });

  it("sem itens pendentes não oferece o botão de gerar", async () => {
    const user = userEvent.setup();
    renderizar([{ ...ITENS[0], quantidade_atendida: 10 }]);

    await user.click(screen.getByRole("button", { name: "Gerar lista de separação" }));

    expect(
      screen.getByText("Este pedido não tem itens pendentes de separação.")
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Gerar lista" })).not.toBeInTheDocument();
  });
});
