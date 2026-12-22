import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "@/contexts/AuthContext";
import Auth from "@/pages/Auth";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

vi.mock("@/integrations/lovable/index", () => ({
  lovable: { auth: { signInWithOAuth: vi.fn() } },
}));

vi.mock("@/lib/exigeSegundoFator", () => ({
  exigeSegundoFator: vi.fn(() => Promise.resolve(false)),
}));

// Mock Supabase
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      onAuthStateChange: vi.fn((cb: (event: string, session: unknown) => void) => {
        // Fire INITIAL_SESSION synchronously so AuthProvider exits its loading state.
        cb("INITIAL_SESSION", null);
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      }),
      getSession: vi.fn(() => Promise.resolve({ data: { session: null }, error: null })),
    },
  },
}));

describe("Authentication Flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render login form", async () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <AuthProvider>
            <Auth />
          </AuthProvider>
        </MemoryRouter>
      </HelmetProvider>
    );
    // AuthProvider resolves its initial getSession asynchronously, so the page
    // shows a loading spinner first and the form mounts on the next tick.
    expect(await screen.findByPlaceholderText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Senha")).toBeInTheDocument();
  });

  it("should call supabase signInWithPassword on form submit", async () => {
    const mockSignIn = vi.mocked(supabase.auth.signInWithPassword);
    mockSignIn.mockResolvedValueOnce({ data: { user: { id: "123" } } as any, error: null });

    render(
      <HelmetProvider>
        <MemoryRouter>
          <AuthProvider>
            <Auth />
          </AuthProvider>
        </MemoryRouter>
      </HelmetProvider>
    );

    fireEvent.change(await screen.findByPlaceholderText(/email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /^entrar$/i }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
    });
  });

  it("envia o email sem espacos extras ao autenticar (F273)", async () => {
    const mockSignIn = vi.mocked(supabase.auth.signInWithPassword);
    mockSignIn.mockResolvedValueOnce({ data: { user: { id: "123" } } as any, error: null });

    render(
      <HelmetProvider>
        <MemoryRouter>
          <AuthProvider>
            <Auth />
          </AuthProvider>
        </MemoryRouter>
      </HelmetProvider>
    );

    fireEvent.change(await screen.findByPlaceholderText(/email/i), {
      target: { value: "  test@example.com  " },
    });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /^entrar$/i }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
    });
  });

  it("encaminha o login Google para a tela de 2FA quando o perfil exige e preserva o retorno (F390)", async () => {
    window.history.replaceState({}, "", "/auth?redirectTo=/picking");
    const { exigeSegundoFator } = await import("@/lib/exigeSegundoFator");
    vi.mocked(exigeSegundoFator).mockResolvedValueOnce(true);
    vi.mocked(lovable.auth.signInWithOAuth).mockResolvedValueOnce({
      error: null,
      redirected: false,
    } as never);

    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={["/auth?redirectTo=/picking"]}>
          <AuthProvider>
            <Routes>
              <Route path="/auth" element={<Auth />} />
              <Route path="/2fa" element={<div>Tela 2FA</div>} />
            </Routes>
          </AuthProvider>
        </MemoryRouter>
      </HelmetProvider>
    );

    fireEvent.click(await screen.findByRole("button", { name: /google/i }));

    expect(await screen.findByText("Tela 2FA")).toBeTruthy();
    expect(vi.mocked(lovable.auth.signInWithOAuth)).toHaveBeenCalledWith(
      "google",
      expect.objectContaining({
        redirect_uri: expect.stringContaining("/auth?redirectTo=/picking"),
      })
    );
    window.history.replaceState({}, "", "/");
  });

  it("nao sai da tela de login quando o Google devolve erro (F271)", async () => {
    window.history.replaceState({}, "", "/auth");
    vi.mocked(lovable.auth.signInWithOAuth).mockResolvedValueOnce({
      error: new Error("popup bloqueado"),
      redirected: false,
    } as never);

    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={["/auth"]}>
          <AuthProvider>
            <Routes>
              <Route path="/auth" element={<Auth />} />
              <Route path="/" element={<div>TELA INICIAL</div>} />
            </Routes>
          </AuthProvider>
        </MemoryRouter>
      </HelmetProvider>
    );

    fireEvent.click(await screen.findByRole("button", { name: /google/i }));

    await waitFor(() => {
      expect(vi.mocked(lovable.auth.signInWithOAuth)).toHaveBeenCalledTimes(1);
    });
    await waitFor(() => {
      expect(screen.queryByText("TELA INICIAL")).toBeNull();
    });
  });
});
