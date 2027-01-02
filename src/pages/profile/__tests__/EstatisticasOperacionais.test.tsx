import { beforeAll, describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { EstatisticasOperacionais } from "../EstatisticasOperacionais";
import { MeuDesempenhoCard } from "@/features/quality/components/triagem-page/MeuDesempenhoCard";
import i18n from "@/i18n";

beforeAll(() => i18n.changeLanguage("pt-BR"));

const banco = vi.hoisted(() => ({
  triagens: 0 as number | null,
  nivel: null as number | null,
  erro: null as { message: string } | null,
  filtros: [] as unknown[][],
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "u1", last_sign_in_at: null } }),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: (...filtro: unknown[]) => {
          banco.filtros.push(filtro);
          return {
            gte: async () => ({ count: banco.triagens, error: banco.erro }),
            maybeSingle: async () => ({
              data: banco.nivel === null ? null : { nivel: banco.nivel },
              error: banco.erro,
            }),
          };
        },
      }),
    }),
  },
}));

const abrir = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <EstatisticasOperacionais />
      <MeuDesempenhoCard />
    </QueryClientProvider>
  );

beforeEach(() => {
  banco.triagens = 0;
  banco.nivel = null;
  banco.erro = null;
  banco.filtros = [];
});

describe("desempenho do usuario logado", () => {
  it.each([
    [3, 2],
    [8, 5],
  ])("mostra %i triagens e nivel %i, do proprio usuario", async (triagens, nivel) => {
    banco.triagens = triagens;
    banco.nivel = nivel;
    abrir();
    expect(await screen.findByText(String(triagens))).toBeTruthy();
    expect(await screen.findByText(`Nível ${nivel}`)).toBeTruthy();
    expect(banco.filtros).toContainEqual(["operador_id", "u1"]);
    expect(banco.filtros).toContainEqual(["user_id", "u1"]);
  });

  it("zero real aparece como 0; o que nao tem fonte diz 'Sem dado'", async () => {
    const { container } = abrir();
    expect(await screen.findByText("0")).toBeTruthy();
    expect(screen.getAllByText("Sem dado").length).toBeGreaterThanOrEqual(3);
    expect(container.textContent).not.toMatch(/98\.5|99\.8|2h 45m|Nível 14/);
  });

  it("falha na consulta mostra erro, nunca zero", async () => {
    banco.erro = { message: "falha" };
    abrir();
    await waitFor(() => expect(screen.getAllByText("Erro ao carregar")).toHaveLength(2));
    expect(screen.queryByText("0")).toBeNull();
  });
});
