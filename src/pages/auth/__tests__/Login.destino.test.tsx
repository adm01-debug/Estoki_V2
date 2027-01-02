import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Login from "../Login";
import { lovable } from "@/integrations/lovable/index";

const navigate = vi.fn();
vi.mock("react-router-dom", async (original) => ({
  ...(await original<typeof import("react-router-dom")>()),
  useNavigate: () => navigate,
}));
vi.mock("@/integrations/lovable/index", () => ({
  lovable: { auth: { signInWithOAuth: vi.fn() } },
}));
vi.mock("@/lib/exigeSegundoFator", () => ({ exigeSegundoFator: async () => false }));
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: null, loading: false, signIn: vi.fn() }),
}));

const pedido = "/pedidos/abc?aba=itens";
const busca = `?redirectTo=${encodeURIComponent(pedido)}`;

describe("Login (/auth/login) com Google", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.pushState({}, "", `/auth/login${busca}`);
  });

  it("leva o destino na volta do provedor e abre o endereco pedido", async () => {
    vi.mocked(lovable.auth.signInWithOAuth).mockResolvedValue({ error: null } as never);
    render(
      <HelmetProvider>
        <MemoryRouter>
          <Login />
        </MemoryRouter>
      </HelmetProvider>
    );
    fireEvent.click(screen.getByRole("button", { name: /google/i }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith(pedido, { replace: true }));
    expect(lovable.auth.signInWithOAuth).toHaveBeenCalledWith("google", {
      redirect_uri: `${window.location.origin}/auth${busca}`,
    });
  });
});
