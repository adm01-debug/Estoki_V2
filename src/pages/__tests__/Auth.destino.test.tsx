import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Auth from "../Auth";

const navigate = vi.fn();
const signIn = vi.fn();
vi.mock("react-router-dom", async (original) => ({
  ...(await original<typeof import("react-router-dom")>()),
  useNavigate: () => navigate,
}));
vi.mock("@/integrations/lovable/index", () => ({
  lovable: { auth: { signInWithOAuth: vi.fn() } },
}));
vi.mock("@/lib/exigeSegundoFator", () => ({ exigeSegundoFator: async () => false }));
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: null, loading: false, signIn }),
}));

async function entrar(redirectTo: string) {
  window.history.pushState({}, "", `/auth?redirectTo=${encodeURIComponent(redirectTo)}`);
  render(
    <HelmetProvider>
      <MemoryRouter>
        <Auth />
      </MemoryRouter>
    </HelmetProvider>
  );
  fireEvent.change(screen.getByPlaceholderText(/email/i), {
    target: { value: "pessoa@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "senha-de-teste-123" } });
  fireEvent.submit(screen.getByLabelText("Senha").closest("form") as HTMLFormElement);
  await waitFor(() => expect(signIn).toHaveBeenCalled());
}

describe("Auth (/auth) com e-mail e senha (E415)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    signIn.mockResolvedValue({ error: null });
  });

  it("volta ao endereco pedido, com parametros e ancora", async () => {
    const pedido = "/pedidos/abc?aba=itens#linha-2";
    await entrar(pedido);
    await waitFor(() => expect(navigate).toHaveBeenCalledWith(pedido, { replace: true }));
  });

  it("endereco externo cai na pagina inicial", async () => {
    await entrar("https://example.com/fora");
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/", { replace: true }));
  });
});
