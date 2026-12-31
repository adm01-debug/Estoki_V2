import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PedidosCompra from "@/pages/PedidosCompra";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (chave: string) => chave }),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const mutacao = () => ({ mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false });
const estado = {
  pedidos: { data: [] as unknown[], isLoading: false, isError: false },
  fornecedores: { data: [] as unknown[], isLoading: false, isError: false },
  criar: mutacao(),
  mudarStatus: mutacao(),
  salvarForn: mutacao(),
  excluirForn: mutacao(),
};
vi.mock("@/hooks/useCompras", () => ({ useCompras: () => estado }));

const prazos = new Map([["f1", { mediaDias: 12, variacaoDias: 3, compras: 4 }]]);
vi.mock("@/hooks/usePrazoReal", () => ({
  usePrazoReal: () => ({ isSuccess: true, data: prazos }),
}));

const papel = { podeGerenciar: true };
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ hasRole: () => papel.podeGerenciar }) }));

const renderizar = () =>
  render(
    <HelmetProvider>
      <PedidosCompra />
    </HelmetProvider>
  );

describe("PedidosCompra", () => {
  beforeEach(() => {
    papel.podeGerenciar = true;
    estado.pedidos.data = [];
    estado.fornecedores.data = [];
    estado.mudarStatus = mutacao();
  });

  it("mostra o estado vazio quando não há pedidos", () => {
    renderizar();
    expect(screen.getByText("compras.pedidos.vazio")).toBeInTheDocument();
  });

  it("bloqueia o cadastro de fornecedor para quem não é admin nem supervisor (etapa 259)", async () => {
    papel.podeGerenciar = false;
    renderizar();
    await userEvent.click(screen.getByRole("tab", { name: "compras.abas.fornecedores" }));
    expect(screen.getByRole("button", { name: "compras.fornecedor.novo" })).toBeDisabled();
  });

  it("mostra o prazo medido do fornecedor e avisa quando ainda não há compra recebida", async () => {
    estado.fornecedores.data = [
      { id: "f1", name: "Fornecedor Alfa", email: null, lead_time_days: 5 },
      { id: "f2", name: "Fornecedor Beta", email: null, lead_time_days: 5 },
    ];
    renderizar();
    await userEvent.click(screen.getByRole("tab", { name: "compras.abas.fornecedores" }));
    expect(screen.getByText("compras.fornecedor.prazoMedido")).toHaveClass("text-destructive");
    expect(screen.getAllByText("compras.fornecedor.semMedicao")).toHaveLength(1);
  });

  it("lista o pedido com o fornecedor e dispara a mudança de status", async () => {
    estado.fornecedores.data = [
      { id: "f1", name: "Fornecedor Alfa", email: null, lead_time_days: 5 },
    ];
    estado.pedidos.data = [
      {
        id: "p1",
        order_number: "PO-100",
        supplier_id: "f1",
        status: "draft",
        items: [{ quantity: 2, unitPrice: 5 }],
        total: 10,
        expected_delivery: null,
        notes: null,
        created_at: null,
      },
    ];
    renderizar();
    expect(screen.getByText("PO-100")).toBeInTheDocument();
    expect(screen.getByText("Fornecedor Alfa")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "compras.acao.sent" }));
    expect(estado.mudarStatus.mutate).toHaveBeenCalledWith(["p1", "sent"], expect.any(Object));
  });
});
