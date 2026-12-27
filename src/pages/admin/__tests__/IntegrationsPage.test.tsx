import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import IntegrationsPage from "@/pages/admin/IntegrationsPage";

const invokeFnMock = vi.fn();
const toastMock = vi.fn();

vi.mock("@/hooks/use-toast", () => ({
  toast: (...args: unknown[]) => toastMock(...args),
  useToast: () => ({ toast: toastMock, toasts: [], dismiss: vi.fn() }),
}));

vi.mock("@/lib/edge/invoke", () => ({
  invokeFn: (...args: unknown[]) => invokeFnMock(...args),
  mensagemParaUsuario: (err: unknown) => String(err),
}));

vi.mock("@/components/integracoes/CatalogoMestreCard", () => ({
  CatalogoMestreCard: () => null,
}));

/**
 * F081: a tela passou a carregar as configuracoes salvas ao abrir (`action: "listar"`).
 * Sem este mock, todo teste cairia no ramo de erro e o cartao mostraria "Remover" indevido.
 */
function respostaListar(configuracoes: unknown[] = []) {
  return { success: true, configuracoes };
}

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
    invokeFnMock.mockResolvedValue(respostaListar());
  });

  it("marca Falha quando a edge function responde mas o ERP nao (sem upstream_ok)", async () => {
    invokeFnMock.mockImplementation((fn: string) =>
      fn === "integration-credenciais"
        ? Promise.resolve(respostaListar())
        : Promise.resolve({ success: true })
    );
    renderPage();

    await userEvent.click(within(cartaoSap()).getByRole("button", { name: /Testar conexão/i }));

    await waitFor(() => {
      expect(within(cartaoSap()).getByText("Falha")).toBeInTheDocument();
    });
  });

  it("marca Testado agora so quando upstream_ok vem true", async () => {
    invokeFnMock.mockImplementation((fn: string) =>
      fn === "integration-credenciais"
        ? Promise.resolve(respostaListar())
        : Promise.resolve({ success: true, upstream_ok: true })
    );
    renderPage();

    await userEvent.click(within(cartaoSap()).getByRole("button", { name: /Testar conexão/i }));

    await waitFor(() => {
      expect(within(cartaoSap()).getByText("Testado agora")).toBeInTheDocument();
    });
  });

  it("mostra o status HTTP do terceiro quando vem upstream_status", async () => {
    invokeFnMock.mockImplementation((fn: string) =>
      fn === "integration-credenciais"
        ? Promise.resolve(respostaListar())
        : Promise.resolve({
            success: false,
            upstream_ok: false,
            upstream_status: 401,
            upstream_body: "token invalido",
          })
    );
    renderPage();

    await userEvent.click(within(cartaoSap()).getByRole("button", { name: /Testar conexão/i }));

    await waitFor(() => {
      expect(within(cartaoSap()).getByText(/HTTP 401/)).toBeInTheDocument();
    });
  });
});

describe("IntegrationsPage — persistencia da credencial (F081)", () => {
  beforeEach(() => {
    invokeFnMock.mockReset();
  });

  it("mostra os 4 ultimos caracteres do token salvo e nunca o token inteiro", async () => {
    invokeFnMock.mockImplementation((fn: string, body: { action?: string }) => {
      if (fn === "integration-credenciais" && body?.action === "listar") {
        return Promise.resolve(
          respostaListar([
            {
              id: "c1",
              provedor: "sap",
              rotulo: "",
              base_url: "https://erp.local",
              marketplace_id: null,
              ativo: true,
              atualizado_em: "2026-12-23T10:00:00Z",
              credencial_sufixo: "4f2a",
            },
          ])
        );
      }
      return Promise.resolve({});
    });
    renderPage();

    await waitFor(() => {
      expect(within(cartaoSap()).getByText(/••••4f2a/)).toBeInTheDocument();
    });
    expect(screen.queryByText(/segredo-inteiro/)).not.toBeInTheDocument();
  });

  it("salva a configuracao com o token digitado e recarrega a lista", async () => {
    const chamadas: { fn: string; body: Record<string, unknown> }[] = [];
    invokeFnMock.mockImplementation((fn: string, body: Record<string, unknown>) => {
      chamadas.push({ fn, body });
      if (fn === "integration-credenciais" && body?.action === "salvar") {
        return Promise.resolve({ success: true, credencial_sufixo: "wxyz" });
      }
      return Promise.resolve(respostaListar());
    });
    renderPage();

    const cartao = cartaoSap();
    await userEvent.type(
      within(cartao).getByLabelText(/Base URL do Service Layer/i),
      "https://erp.local"
    );
    await userEvent.type(within(cartao).getByLabelText(/Sessão B1SESSION/i), "token-secreto-wxyz");
    await userEvent.click(within(cartao).getByRole("button", { name: /Salvar configuração/i }));

    await waitFor(() => {
      const salvar = chamadas.find((c) => c.body?.action === "salvar");
      expect(salvar).toBeTruthy();
      expect(salvar?.body).toMatchObject({
        provedor: "sap",
        base_url: "https://erp.local",
        credencial: "token-secreto-wxyz",
      });
    });
    // Depois de salvar, o campo do token e limpo: o segredo nao fica na aba.
    expect(within(cartaoSap()).getByLabelText(/Sessão B1SESSION/i)).toHaveValue("");
  });

  it("sem token novo, testar usa a credencial ja salva pela edge", async () => {
    const chamadas: Record<string, unknown>[] = [];
    invokeFnMock.mockImplementation((fn: string, body: Record<string, unknown>) => {
      if (fn === "integration-credenciais" && body?.action === "listar") {
        return Promise.resolve(
          respostaListar([
            {
              id: "c1",
              provedor: "sap",
              rotulo: "",
              base_url: "https://erp.local",
              marketplace_id: null,
              ativo: true,
              atualizado_em: null,
              credencial_sufixo: "4f2a",
            },
          ])
        );
      }
      if (fn === "integration-credenciais" && body?.action === "testar") {
        chamadas.push(body);
        return Promise.resolve({ success: true, upstream_ok: true });
      }
      return Promise.resolve({});
    });
    renderPage();

    await waitFor(() => expect(within(cartaoSap()).getByText(/••••4f2a/)).toBeInTheDocument());
    await userEvent.click(within(cartaoSap()).getByRole("button", { name: /Testar conexão/i }));

    await waitFor(() => {
      expect(chamadas[0]).toMatchObject({ action: "testar", provedor: "sap" });
      expect(within(cartaoSap()).getByText(/credencial salva funcionou/i)).toBeInTheDocument();
    });
  });

  it("trocar o endereco sem digitar a credencial avisa que a antiga foi apagada", async () => {
    invokeFnMock.mockImplementation((_fn: string, body: Record<string, unknown>) =>
      Promise.resolve(
        body?.action === "salvar"
          ? { success: true, credencial_gravada: false, credencial_apagada: true }
          : respostaListar([
              {
                id: "c1",
                provedor: "sap",
                rotulo: "",
                base_url: "https://erp.local",
                marketplace_id: null,
                ativo: true,
                atualizado_em: null,
                credencial_sufixo: "4f2a",
              },
            ])
      )
    );
    renderPage();

    await waitFor(() => expect(within(cartaoSap()).getByText(/••••4f2a/)).toBeInTheDocument());
    const url = within(cartaoSap()).getByLabelText(/Base URL do Service Layer/i);
    await userEvent.clear(url);
    await userEvent.type(url, "https://outro.local");
    await userEvent.click(
      within(cartaoSap()).getByRole("button", { name: /Salvar configuração/i })
    );

    await waitFor(() =>
      expect(toastMock).toHaveBeenCalledWith(
        expect.objectContaining({ description: "integracoesCredenciais.credencialApagada" })
      )
    );
  });
});
