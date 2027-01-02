/**
 * E415: o endereço que a busca global monta abre o registro daquele id.
 * Páginas, fichas, hooks e services são os reais; só o banco é simulado, filtrando por `eq`.
 */
import { render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import Produtos from "@/pages/Produtos";
import Lotes from "@/pages/Lotes";
import Posicoes from "@/pages/Posicoes";
import OrderDetailPage from "@/pages/orders/OrderDetailPage";

type Linha = Record<string, unknown>;

const banco = vi.hoisted(() => ({ tabelas: {} as Record<string, Record<string, unknown>[]> }));

vi.mock("@/integrations/supabase/client", () => {
  const consulta = (tabela: string) => {
    let linhas: Linha[] = banco.tabelas[tabela] ?? [];
    let total = linhas.length;
    let uma = false;
    const q: object = new Proxy(
      {},
      {
        get(_alvo, metodo: string) {
          if (metodo === "then") {
            const resposta = {
              data: uma ? (linhas[0] ?? null) : linhas,
              error: null,
              count: total,
            };
            return (ok: (r: typeof resposta) => unknown) => Promise.resolve(resposta).then(ok);
          }
          return (coluna: unknown, valor: unknown) => {
            if (metodo === "eq") {
              linhas = linhas.filter((l) => !(String(coluna) in l) || l[String(coluna)] === valor);
              total = linhas.length;
            }
            if (metodo === "range") linhas = linhas.slice(Number(coluna), Number(valor) + 1);
            if (metodo === "single" || metodo === "maybeSingle") uma = true;
            return q;
          };
        },
      }
    );
    return q;
  };
  const canal = { on: () => canal, subscribe: () => canal };
  return {
    supabase: {
      from: consulta,
      rpc: () => Promise.resolve({ data: null, error: null }),
      channel: () => canal,
      removeChannel: () => {},
      auth: { getUser: () => Promise.resolve({ data: { user: null }, error: null }) },
    },
  };
});
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ role: "admin", user: null, hasRole: () => true }),
}));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const DATA = "2026-12-01T12:00:00Z";

function abrir(endereco: string) {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <HelmetProvider>
        <MemoryRouter initialEntries={[endereco]}>
          <Routes>
            <Route path="/produtos" element={<Produtos />} />
            <Route path="/lotes" element={<Lotes />} />
            <Route path="/posicoes" element={<Posicoes />} />
            <Route path="/pedidos/:id" element={<OrderDetailPage />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>
  );
}

const produto = (n: number, extra: Linha = {}) => ({
  id: `prod-${n}`,
  sku: `SKU-${n}`,
  nome: `Item ${n}`,
  unidade: "UN",
  curva_abc: "A",
  ativo: true,
  estoque_minimo: 0,
  created_at: DATA,
  ...extra,
});

describe("destino da busca abre o registro", () => {
  beforeEach(() => {
    banco.tabelas = {};
  });

  it("/produtos?produto=id abre o produto daquele id, mesmo fora da primeira página", async () => {
    banco.tabelas.produtos = [
      ...Array.from({ length: 60 }, (_, i) => produto(i + 1)),
      produto(61, { nome: "Squeeze Verde", sku: "SQZ-061" }),
    ];

    abrir("/produtos?produto=prod-61");

    const ficha = await screen.findByRole("dialog");
    expect(within(ficha).getAllByText("Squeeze Verde").length).toBeGreaterThan(0);
    expect(within(ficha).getAllByText(/SQZ-061/).length).toBeGreaterThan(0);
  });

  it("/lotes?verLote=id abre o lote daquele id", async () => {
    const lote = (id: string, numero: string) => ({
      id,
      numero_lote: numero,
      status: "conferido",
      quantidade_atual: 5,
      quantidade_inicial: 5,
      data_recebimento: DATA,
      data_validade: null,
      created_at: DATA,
      produtos: { nome: "Item", sku: "SKU" },
    });
    banco.tabelas.lotes = [lote("lote-1", "LT-AAA"), lote("lote-2", "LT-BBB")];
    const movimento = (id: string, numero: string, destino: string) => ({
      id,
      lot_number: numero,
      movement_type: "transfer",
      quantity: 1,
      to_location: destino,
      created_at: DATA,
    });
    banco.tabelas.lot_movements = [
      movimento("m1", "LT-AAA", "DOCA-1"),
      movimento("m2", "LT-BBB", "DOCA-2"),
    ];

    abrir("/lotes?verLote=lote-2");

    const ficha = await screen.findByRole("dialog");
    expect(ficha).toHaveTextContent("LT-BBB");
    expect(await within(ficha).findByText("DOCA-2")).toBeInTheDocument();
    expect(within(ficha).queryByText("DOCA-1")).not.toBeInTheDocument();
  });

  it("/posicoes?posicao=id abre a posição daquele id", async () => {
    const posicao = (id: string, codigo: string) => ({
      id,
      codigo,
      tipo: "box",
      status: "ocupado",
      created_at: DATA,
      updated_at: DATA,
      saldos: [],
    });
    banco.tabelas.posicoes_estoque = [posicao("pos-1", "A-01-01"), posicao("pos-2", "B-02-02")];
    const saldo = (posicaoId: string, nome: string) => ({
      id: `saldo-${posicaoId}`,
      posicao_id: posicaoId,
      quantidade: 7,
      data_entrada: DATA,
      produtos: { id: posicaoId, nome, sku: `SKU-${posicaoId}`, unidade: "UN" },
      lotes: null,
    });
    banco.tabelas.estoque_posicao = [
      saldo("pos-1", "Caneca Azul"),
      saldo("pos-2", "Squeeze Verde"),
    ];

    abrir("/posicoes?posicao=pos-2");

    // O nome do produto só existe na ficha: a lista vem sem saldos.
    expect(await screen.findByText("Squeeze Verde")).toBeInTheDocument();
    expect(screen.queryByText("Caneca Azul")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fechar" })).toBeInTheDocument();
  });

  it("/pedidos/id mostra o pedido daquele id", async () => {
    const pedido = (id: string, codigo: string) => ({
      id,
      codigo,
      status: "pendente",
      prioridade: 2,
      created_at: DATA,
      updated_at: DATA,
      itens: [],
    });
    banco.tabelas.orders = [pedido("ped-1", "PED-AAA"), pedido("ped-2", "PED-BBB")];

    abrir("/pedidos/ped-2");

    expect(await screen.findByText("PED-BBB")).toBeInTheDocument();
    expect(screen.queryByText("PED-AAA")).not.toBeInTheDocument();
  });
});
