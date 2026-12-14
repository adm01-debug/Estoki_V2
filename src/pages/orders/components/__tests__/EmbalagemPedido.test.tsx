import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@testing-library/jest-dom";
import i18n from "@/i18n";
import { invokeFn } from "@/lib/edge/invoke";
import { EmbalagemPedido } from "../EmbalagemPedido";

vi.mock("@/lib/edge/invoke", async () => {
  const real = await vi.importActual<typeof import("@/lib/edge/invoke")>("@/lib/edge/invoke");
  return { ...real, invokeFn: vi.fn() };
});

vi.mock("@/integrations/supabase/client", () => {
  const maybeSingle = vi.fn().mockResolvedValue({
    data: {
      nome: "Cliente X",
      endereco: "Rua A, 10",
      cidade: "São Paulo",
      estado: "SP",
      cep: "01000-000",
      telefone: null,
    },
    error: null,
  });
  const chain = { select: () => chain, eq: () => chain, maybeSingle };
  return { supabase: { from: () => chain } };
});

const ITENS = [
  { id: "i1", quantidade: 5, quantidade_atendida: 5, produto: { nome: "Caneca", sku: "CAN-1" } },
];

function pedido(status: string) {
  return {
    id: "11111111-1111-1111-1111-111111111111",
    codigo: "PED-7",
    status,
    cliente_id: "c1",
    cliente_nome: "Cliente X",
    observacoes: null,
    created_at: "2026-12-01T10:00:00Z",
    itens: ITENS,
  };
}

function renderizar(status: string, podeIniciar = true) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <EmbalagemPedido pedido={pedido(status)} podeIniciar={podeIniciar} />
    </QueryClientProvider>
  );
}

describe("EmbalagemPedido", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });
  beforeEach(() => vi.mocked(invokeFn).mockReset());

  it("pedido separado chama packing-start com o id do pedido", async () => {
    vi.mocked(invokeFn).mockResolvedValue({ codigo_embalagem: "PCK-PED-7-1" });
    renderizar("em_separacao");
    await userEvent.click(screen.getByRole("button", { name: "Iniciar embalagem" }));
    await waitFor(() =>
      expect(invokeFn).toHaveBeenCalledWith("packing-start", { order_id: pedido("x").id })
    );
  });

  it("sem permissão não mostra o botão de iniciar", () => {
    const { container } = renderizar("em_separacao", false);
    expect(container).toBeEmptyDOMElement();
  });

  it("pedido em embalagem abre o romaneio com cliente e itens", async () => {
    renderizar("embalagem");
    await userEvent.click(screen.getByRole("button", { name: "Romaneio" }));
    expect(await screen.findByText("Rua A, 10")).toBeInTheDocument();
    expect(screen.getByText("CAN-1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Imprimir romaneio" })).toBeInTheDocument();
  });
});
