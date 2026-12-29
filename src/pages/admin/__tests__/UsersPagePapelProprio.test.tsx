import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import UsersPage from "../UsersPage";
import "@testing-library/jest-dom";

const EU = { id: "admin-1", nome: "Dono", email: "dono@estoki.app" };
const OUTRO = { id: "op-1", nome: "Colega", email: "colega@estoki.app" };

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: EU.id } }),
}));

vi.mock("@/components/layout/AppLayout", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/integrations/supabase/client", () => ({
  // fetchUsers pagina com .order().range(); o mock precisa expor a mesma cadeia.
  supabase: {
    from: (tabela: string) => {
      const linhas = tabela === "profiles" ? [EU, OUTRO] : [];
      return {
        select: () => ({
          order: () => ({
            range: (inicio: number, fim: number) =>
              Promise.resolve({ data: linhas.slice(inicio, fim + 1), error: null }),
          }),
        }),
      };
    },
  },
}));

function renderizar() {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter>
        <UsersPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

async function itemAlterarCargoDaLinhaDe(email: string) {
  renderizar();
  await waitFor(() => expect(screen.getByText(new RegExp(email))).toBeInTheDocument());

  const linha = screen.getByText(new RegExp(email)).closest("tr");
  expect(linha).not.toBeNull();
  await userEvent.click(within(linha as HTMLElement).getByRole("button", { name: "Mais ações" }));

  await waitFor(() => expect(screen.getByText("Alterar Cargo")).toBeInTheDocument());
  return screen.getByText("Alterar Cargo").closest("[role='menuitem']");
}

describe("UsersPage — alteracao do proprio cargo", () => {
  it("desabilita 'Alterar Cargo' na linha do usuario logado", async () => {
    const item = await itemAlterarCargoDaLinhaDe(EU.email);
    expect(item).toHaveAttribute("aria-disabled", "true");
  });

  it("mantem 'Alterar Cargo' habilitado na linha de outro usuario", async () => {
    const item = await itemAlterarCargoDaLinhaDe(OUTRO.email);
    expect(item).not.toHaveAttribute("aria-disabled", "true");
  });
});
