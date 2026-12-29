import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import UsersPage from "../UsersPage";
import "@testing-library/jest-dom";

// fetchUsers usava .limit(500): passando disso, os usuarios excedentes
// desapareciam da gestao de cargos sem nenhum aviso na tela.
// 502 usuarios = duas paginas de 500 + 2 (o tamanho que o helper real usa).
const TOTAL = 502;

const USUARIOS = Array.from({ length: TOTAL }, (_, i) => ({
  id: `u-${i}`,
  nome: `Usuario ${i}`,
  email: `u${i}@estoki.app`,
}));

// vi.mock e hoisted: o registro precisa viver fora do corpo do factory.
const chamadas: Array<{ inicio: number; fim: number }> = [];

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "u-0" } }),
}));

vi.mock("@/components/layout/AppLayout", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

// Devolve exatamente o range pedido: uma segunda pagina so acontece se o
// componente continuar paginando depois do primeiro lote cheio.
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

describe("UsersPage — usuarios alem da primeira pagina", () => {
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
    expect(chamadas.some((c) => c.inicio === 0)).toBe(true);
    expect(chamadas.some((c) => c.inicio === 500)).toBe(true);
  }, 20000);
});
