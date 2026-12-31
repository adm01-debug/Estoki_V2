import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const otimizar = vi.fn();
vi.mock("../../services/rotaColetaService", () => ({
  rotaColetaService: { otimizar: (...a: unknown[]) => otimizar(...a) },
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (k: string, o?: Record<string, unknown>) => (o ? `${k} ${JSON.stringify(o)}` : k),
  }),
}));

import { RotaColetaDialog } from "../RotaColetaDialog";

const PEDIDOS = [
  { id: "o1", codigo: "PED-1", cliente_nome: "Ana" },
  { id: "o2", codigo: "PED-2", cliente_nome: "Bia" },
];

function montar(pedidos = PEDIDOS) {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <RotaColetaDialog aberto pedidos={pedidos} onFechar={() => undefined} />
    </QueryClientProvider>
  );
}

describe("RotaColetaDialog", () => {
  beforeEach(() => otimizar.mockReset());

  it("estado vazio quando não há pedidos", () => {
    montar([]);
    expect(screen.getByText("fluxo.picking.rota.vazio")).toBeInTheDocument();
  });

  it("botão desabilitado sem seleção e mostra a rota após calcular", async () => {
    otimizar.mockResolvedValue({
      success: true,
      total_itens: 1,
      total_posicoes: 1,
      otimizacao: { algoritmo: "nn", distancia_base: 10, distancia_otimizada: 8, melhoria_pct: 20 },
      lista_separacao: [
        {
          sequencia: 1,
          posicao_id: "p1",
          posicao_codigo: "A-01",
          produto_id: "x",
          sku: "SKU",
          produto_nome: "Caneta",
          quantidade: 3,
          order_id: "o2",
        },
      ],
      sem_endereco: [],
    });
    montar();
    const botao = screen.getByRole("button", { name: /fluxo\.picking\.rota\.calcular/ });
    expect(botao).toBeDisabled();
    await userEvent.click(screen.getByLabelText(/PED-2/));
    await userEvent.click(botao);
    await waitFor(() => expect(otimizar).toHaveBeenCalledWith(["o2"]));
    expect(await screen.findByTestId("rota-coleta-resultado")).toBeInTheDocument();
    expect(screen.getByText("A-01")).toBeInTheDocument();
    expect(screen.getByText(/rota\.tempoPrevisto.*"minutos":1/)).toBeInTheDocument();
    expect(screen.getByText("PED-2", { selector: "td" })).toBeInTheDocument();
  });
});
