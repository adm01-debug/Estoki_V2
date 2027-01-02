/**
 * E314: lote de prova (CONF-*) continua gravado, mas nao soma em total, indicador ou relatorio.
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import LotesPage from "@/pages/Lotes";
import RecebimentoPage from "@/features/receiving/pages/RecebimentoPage";
import QualityPage from "@/pages/quality/QualityPage";

const dados = vi.hoisted(() => {
  const lote = (id: string, eh_teste: boolean, status: string) => ({
    id,
    eh_teste,
    status,
    numero_lote: id,
    quantidade_atual: 10,
    created_at: "2027-01-01T00:00:00Z",
    data_validade: null,
    data_recebimento: "2027-01-01T00:00:00Z",
    produtos: null,
  });
  const inspecao = (id: string, eh_teste: boolean, resultado: string) => ({
    id,
    resultado,
    pontuacao: 100,
    data_inspecao: "2027-01-01T00:00:00Z",
    created_at: "2027-01-01T00:00:00Z",
    lote: { numero_lote: id, eh_teste, produto: null },
  });
  return {
    lotes: [
      lote("LOTE-9", false, "conferido"),
      lote("CONF-1", true, "conferido"),
      lote("CONF-2", true, "divergencia"),
    ],
    inspecoes: [inspecao("LOTE-9", false, "aprovado"), inspecao("CONF-1", true, "rejeitado")],
  };
});

vi.mock("@/integrations/supabase/client", () => {
  const consulta = (linhas: unknown[]): unknown =>
    new Proxy(
      {},
      {
        get(_alvo, prop) {
          if (prop === "then") {
            return (ok: (r: unknown) => unknown) =>
              Promise.resolve({ data: linhas, error: null, count: linhas.length }).then(ok);
          }
          return () => consulta(linhas);
        },
      }
    );
  const canal = { on: () => canal, subscribe: () => canal };
  return {
    supabase: {
      from: (tabela: string) =>
        consulta(
          tabela === "lotes" ? dados.lotes : tabela === "inspecoes_qualidade" ? dados.inspecoes : []
        ),
      channel: () => canal,
      removeChannel: () => {},
      auth: { getUser: async () => ({ data: { user: null }, error: null }) },
    },
  };
});
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "u1" }, profile: { tenant_id: "t1" }, hasRole: () => true }),
}));
vi.mock("@/components/layout/AppLayout", () => {
  const AppLayout = ({ children }: { children: ReactNode }) => <div>{children}</div>;
  return { AppLayout, default: AppLayout };
});

function montar(pagina: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <HelmetProvider>
        <MemoryRouter>{pagina}</MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>
  );
}

/** Texto do cartao que tem o titulo dado. */
const cartao = (titulo: RegExp) =>
  screen.getAllByText(titulo)[0].closest(".rounded-lg, .rounded-xl")?.textContent;

describe("indicadores ignoram lote de prova", () => {
  it("totais da tela de lotes contam so o lote real", async () => {
    montar(<LotesPage />);
    // A lista segue mostrando o lote de prova (rastreio); os totais nao o contam.
    await waitFor(() => expect(screen.getByText("CONF-1")).toBeInTheDocument());
    expect(document.body.textContent).toContain("1Total de Lotes1Conferidos0Pendentes0Diverg");
  });

  it("indicadores de qualidade contam so a inspecao do lote real", async () => {
    montar(<QualityPage />);
    await waitFor(() => expect(screen.getAllByText(/Rejeições Críticas/)[0]).toBeInTheDocument());
    // 1 inspecao, 100% de aprovacao, 0 rejeicoes: a do lote de prova (rejeitada) fica fora.
    await waitFor(() => expect(document.body.textContent).toContain("totalInspecoes1"));
    expect(document.body.textContent).toContain("taxaAprovacao100%");
    expect(document.body.textContent).toContain("Rejeições Críticas0");
  });

  it("totais do recebimento contam so o lote real", async () => {
    montar(<RecebimentoPage />);
    await waitFor(() => expect(screen.getByText("CONF-1")).toBeInTheDocument());
    expect(document.body.textContent).toMatch(/Todos\s*1(?!\d)/);
    expect(document.body.textContent).toMatch(/Divergência\s*0/);
  });
});
