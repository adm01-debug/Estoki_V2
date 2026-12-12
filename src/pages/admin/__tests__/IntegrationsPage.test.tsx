import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import IntegrationsPage from "@/pages/admin/IntegrationsPage";

const invokeFnMock = vi.fn();

vi.mock("@/lib/edge/invoke", () => ({
  invokeFn: (...args: unknown[]) => invokeFnMock(...args),
  mensagemParaUsuario: (err: unknown) => String(err),
}));

vi.mock("@/components/integracoes/CatalogoMestreCard", () => ({
  CatalogoMestreCard: () => null,
}));

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <IntegrationsPage />
    </QueryClientProvider>
  );
}

/** O cartao do SAP, para ler o badge dele e nao o dos outros 5. */
function cartaoSap() {
  return screen.getByText("SAP Business One").closest("div.rounded-2xl") as HTMLElement;
}

describe("IntegrationsPage — badge de conexao", () => {
  beforeEach(() => {
    invokeFnMock.mockReset();
  });

  it("marca Falha quando a edge function responde mas o ERP nao (sem upstream_ok)", async () => {
    invokeFnMock.mockResolvedValue({ success: true });
    renderPage();

    await userEvent.click(within(cartaoSap()).getByRole("button", { name: /Testar conexão/i }));

    await waitFor(() => {
      expect(within(cartaoSap()).getByText("Falha")).toBeInTheDocument();
    });
  });

  it("marca Testado agora so quando upstream_ok vem true", async () => {
    invokeFnMock.mockResolvedValue({ success: true, upstream_ok: true });
    renderPage();

    await userEvent.click(within(cartaoSap()).getByRole("button", { name: /Testar conexão/i }));

    await waitFor(() => {
      expect(within(cartaoSap()).getByText("Testado agora")).toBeInTheDocument();
    });
  });

  it("mostra o status HTTP do terceiro quando vem upstream_status", async () => {
    invokeFnMock.mockResolvedValue({
      success: false,
      upstream_ok: false,
      upstream_status: 401,
      upstream_body: "token invalido",
    });
    renderPage();

    await userEvent.click(within(cartaoSap()).getByRole("button", { name: /Testar conexão/i }));

    await waitFor(() => {
      expect(within(cartaoSap()).getByText(/HTTP 401/)).toBeInTheDocument();
    });
  });
});
