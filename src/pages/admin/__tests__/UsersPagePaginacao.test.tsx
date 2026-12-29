import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import UsersPage from "../UsersPage";
import "@testing-library/jest-dom";

// 502 usuarios: dois lotes de 500 + 2. Com o antigo .limit(500) so 500 chegavam
// a tela e os demais desapareciam sem aviso.
const TOTAL = 502;
const USUARIOS = Array.from({ length: TOTAL }, (_, i) => ({
  id: `u-${i}`,
  nome: `Usuario ${i}`,
  email: `u${i}@estoki.app`,
}));

const chamadas: Array<{ inicio: number; fim: number }> = [];

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "u-0" } }),
}));

vi.mock("@/components/layout/AppLayout", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => ({
      select: () => ({
        order: () => ({
          range: (inicio: number, fim: number) => {
            chamadas.push({ inicio, fim });
            const linhas = tabela === "profiles" ? USUARIOS : [];
            return Promise.resolve({ data: linhas.slice(inicio, fim + 1), error: null });
          },
        }),
      }),
    }),
  },
}));

describe("UsersPage — usuarios alem dos primeiros 500", () => {
  it("carrega todas as paginas e mostra o ultimo usuario da base", async () => {
    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <MemoryRouter>
          <UsersPage />
        </MemoryRouter>
      </QueryClientProvider>
    );

    await waitFor(() =>
      expect(screen.getByText(new RegExp(USUARIOS[TOTAL - 1].email))).toBeInTheDocument()
    );
    // 500 do primeiro lote + 2 do segundo, para profiles e user_roles.
    expect(chamadas.filter((c) => c.inicio === 0).length).toBeGreaterThanOrEqual(1);
    expect(chamadas.some((c) => c.inicio === 500)).toBe(true);
  });
});
