import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const invokeFn = vi.fn();
vi.mock("@/lib/edge/invoke", () => ({ invokeFn: (...a: unknown[]) => invokeFn(...a) }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (k: string, o?: Record<string, unknown>) => (o ? `${k} ${JSON.stringify(o)}` : k),
  }),
}));

import { CotarFreteForm } from "../CotarFreteForm";

function montar() {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <CotarFreteForm />
    </QueryClientProvider>
  );
}

async function preencher() {
  await userEvent.type(screen.getByLabelText("fluxo.cotacaoFrete.campo.origin_zip"), "01001000");
  await userEvent.type(
    screen.getByLabelText("fluxo.cotacaoFrete.campo.destination_zip"),
    "20040-020"
  );
  await userEvent.type(screen.getByLabelText("fluxo.cotacaoFrete.campo.weight"), "1,5");
}

describe("CotarFreteForm", () => {
  beforeEach(() => invokeFn.mockReset());

  it("valida antes de chamar a edge", async () => {
    montar();
    await userEvent.click(screen.getByRole("button", { name: "fluxo.cotacaoFrete.cotar" }));
    expect(screen.getByRole("alert")).toHaveTextContent("fluxo.cotacaoFrete.invalido");
    expect(invokeFn).not.toHaveBeenCalled();
  });

  it("modo real mostra preço e prazo e envia o corpo certo", async () => {
    invokeFn.mockResolvedValue({
      success: true,
      mode: "real",
      quotes: [
        { service: "SEDEX", code: "04014", price: 31.9, delivery_days: 2, carrier: "Correios" },
        { service: "PAC", code: "04510", price: 22.5, delivery_days: 6, carrier: "Correios" },
      ],
    });
    montar();
    await preencher();
    await userEvent.click(screen.getByRole("button", { name: "fluxo.cotacaoFrete.cotar" }));
    await waitFor(() =>
      expect(invokeFn).toHaveBeenCalledWith("carrier-quote-correios", {
        origin_zip: "01001000",
        destination_zip: "20040-020",
        weight: 1.5,
        length: 20,
        width: 20,
        height: 20,
        services: ["SEDEX", "PAC"],
      })
    );
    expect(await screen.findByTestId("cotacao-resultado")).toBeInTheDocument();
    expect(screen.getByText(/31,90/)).toBeInTheDocument();
    expect(screen.getByText("SEDEX")).toBeInTheDocument();
  });

  it("modo simulado NÃO mostra preço, só o aviso de integração", async () => {
    invokeFn.mockResolvedValue({
      success: true,
      mode: "simulated",
      quotes: [
        { service: "SEDEX", code: "04014", price: 99.99, delivery_days: 1, carrier: "Correios" },
      ],
    });
    montar();
    await preencher();
    await userEvent.click(screen.getByRole("button", { name: "fluxo.cotacaoFrete.cotar" }));
    expect(await screen.findByTestId("cotacao-simulada")).toBeInTheDocument();
    expect(screen.queryByText(/99,99/)).not.toBeInTheDocument();
    expect(screen.queryByTestId("cotacao-resultado")).not.toBeInTheDocument();
  });
});
