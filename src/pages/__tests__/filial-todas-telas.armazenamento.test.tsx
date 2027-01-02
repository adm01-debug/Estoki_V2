import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

/**
 * E467 ponto 4 — tela Armazenamento (/armazenamento? ver rota em wmsRoutes).
 * A fila de armazenagem e da filial atual: com filial A so mostra tarefas de A; com B, so de B.
 */

const estado = vi.hoisted(() => ({
  filial: null as string | null,
  registros: [] as { tabela: string; coluna: string; valor: unknown }[],
}));

vi.mock("@/integrations/supabase/client", () => {
  const cliente = () => ({ tabela: "", filtros: [] as { coluna: string; valor: unknown }[] });
  const responder = (r: ReturnType<typeof cliente>) => {
    let linhas: Record<string, unknown>[] = [];
    if (r.tabela === "tarefas") {
      linhas = [
        {
          id: "t-a",
          warehouse_id: "A",
          tipo: "armazenagem",
          status: "pendente",
          prioridade: 1,
          quantidade: 5,
          produto: { sku: "SKU-A", nome: "Produto A" },
          destino: { codigo: "A-01" },
        },
        {
          id: "t-b",
          warehouse_id: "B",
          tipo: "armazenagem",
          status: "pendente",
          prioridade: 1,
          quantidade: 5,
          produto: { sku: "SKU-B", nome: "Produto B" },
          destino: { codigo: "B-01" },
        },
      ].filter((linha) => r.filtros.every((f) => linha[f.coluna] === f.valor));
    }
    return { data: linhas, error: null, count: linhas.length };
  };
  const encadeado = (registro: ReturnType<typeof cliente>): any =>
    new Proxy({} as any, {
      get(_alvo, prop) {
        if (prop === "then") {
          return (onFulfilled: (r: unknown) => unknown) =>
            Promise.resolve(responder(registro)).then(onFulfilled);
        }
        return (...args: unknown[]) => {
          if (prop === "then") return undefined;
          if (prop === "eq") {
            registro.filtros.push({ coluna: String(args[0]), valor: args[1] });
            estado.registros.push({
              tabela: registro.tabela,
              coluna: String(args[0]),
              valor: args[1],
            });
          }
          return encadeado(registro);
        };
      },
    });
  return {
    supabase: {
      from: (tabela: string) => {
        const registro = cliente();
        registro.tabela = tabela;
        return encadeado(registro);
      },
      rpc: () => Promise.resolve({ data: [], error: null }),
      channel: () => ({
        on() {
          return this;
        },
        subscribe() {
          return this;
        },
      }),
    },
  };
});

vi.mock("@/contexts/TenantContext", () => ({ useFilialAtual: () => estado.filial }));
vi.mock("@/hooks/useMovimentacoes", () => ({
  useMovimentacoes: () => ({ registrarEntrada: vi.fn() }),
}));
vi.mock("@/hooks/useEstoque", () => ({
  useEstoque: () => ({ posicoes: [], loading: false, error: null, refetch: vi.fn() }),
}));
vi.mock("@/features/inventory/hooks/useEstoque", () => ({
  useEstoque: () => ({ posicoes: [], loading: false, error: null, refetch: vi.fn() }),
}));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/layout/ActionBar", () => ({ ActionBar: () => null }));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/common/AsyncStates", () => ({ ErrorState: () => null }));
vi.mock("@/components/armazenamento/ArmazenamentoItemCard", () => ({
  ArmazenamentoItemCard: () => null,
}));
vi.mock("@/components/armazenamento/SugestaoCard", () => ({ SugestaoCard: () => null }));
vi.mock("@/components/armazenamento/WarehouseVisualMap", () => ({
  WarehouseVisualMap: () => null,
}));
vi.mock("@/components/scanner/QRScanner", () => ({ QRScanner: () => null }));

import ArmazenamentoPage from "@/pages/Armazenamento";

const eqsFilial = () =>
  estado.registros
    .filter((r) => r.tabela === "tarefas" && r.coluna === "warehouse_id")
    .map((r) => r.valor);

describe("E467 ponto 4 — tela Armazenamento (fila de tarefas de armazenagem)", () => {
  beforeEach(() => {
    estado.registros = [];
    estado.filial = null;
  });

  it("com filial A a fila consultada leva warehouse_id=A e mostra so SKU-A", async () => {
    estado.filial = "A";
    render(
      <MemoryRouter initialEntries={["/armazenamento?produtoId=p-1&sku=SKU-X"]}>
        <ArmazenamentoPage />
      </MemoryRouter>
    );
    await waitFor(() => expect(eqsFilial()).toContain("A"));
    await waitFor(() => expect(screen.getByText("Fila de Armazenagem (1)")).toBeInTheDocument());
    expect(screen.getByText("SKU-A")).toBeInTheDocument();
    expect(screen.queryByText("SKU-B")).not.toBeInTheDocument();
  });

  it("com filial B a fila consultada leva warehouse_id=B e mostra so SKU-B", async () => {
    estado.filial = "B";
    estado.registros = [];
    render(
      <MemoryRouter initialEntries={["/armazenamento?produtoId=p-1&sku=SKU-X"]}>
        <ArmazenamentoPage />
      </MemoryRouter>
    );
    await waitFor(() => expect(eqsFilial()).toContain("B"));
    await waitFor(() => expect(screen.getByText("Fila de Armazenagem (1)")).toBeInTheDocument());
    expect(screen.getByText("SKU-B")).toBeInTheDocument();
    expect(screen.queryByText("SKU-A")).not.toBeInTheDocument();
  });
});
