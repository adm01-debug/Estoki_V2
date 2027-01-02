import { createElement, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  agregarContagensPorSku,
  useInventoryCount,
  type ContagemPorSku,
} from "../useInventoryCount";

interface Chamada {
  metodo: string;
  args: unknown[];
}

const chamadas = vi.hoisted(() => [] as Chamada[]);
const resposta = vi.hoisted(() => ({ atual: { data: [] as unknown, error: null as unknown } }));

vi.mock("@/integrations/supabase/client", () => {
  const chain: PromiseLike<unknown> = new Proxy({} as PromiseLike<unknown>, {
    get(_alvo, prop) {
      if (prop === "then") {
        return (onFulfilled: (r: unknown) => unknown) =>
          Promise.resolve(resposta.atual).then(onFulfilled);
      }
      return (...args: unknown[]) => {
        chamadas.push({ metodo: String(prop), args });
        return chain;
      };
    },
  });
  return {
    supabase: {
      from: (tabela: string) => {
        chamadas.push({ metodo: "from", args: [tabela] });
        return chain;
      },
    },
  };
});

function renderInventoryCount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client }, children);
  return renderHook(() => useInventoryCount(), { wrapper });
}

const linha = (
  sku: string | null,
  quantidade_sistema: number | null,
  quantidade_contada: number | null
): ContagemPorSku => ({
  quantidade_sistema,
  quantidade_contada,
  produto: sku === null ? null : { sku },
});

describe("agregarContagensPorSku (etapas 224/247)", () => {
  it("soma todas as posicoes do mesmo SKU em vez de descartar as repetidas", () => {
    const itens = agregarContagensPorSku([linha("SKU-1", 10, 10), linha("SKU-1", 5, 3)]);

    expect(itens).toHaveLength(1);
    expect(itens[0]).toEqual({ sku: "SKU-1", expected: 15, counted: 13, variance: -2 });
  });

  it("mantem SKUs distintos separados e preserva a ordem de aparicao", () => {
    const itens = agregarContagensPorSku([
      linha("SKU-A", 4, 4),
      linha("SKU-B", 2, 1),
      linha("SKU-A", 6, 5),
    ]);

    expect(itens.map((i) => i.sku)).toEqual(["SKU-A", "SKU-B"]);
    expect(itens[0]).toEqual({ sku: "SKU-A", expected: 10, counted: 9, variance: -1 });
    expect(itens[1]).toEqual({ sku: "SKU-B", expected: 2, counted: 1, variance: -1 });
  });

  it("descarta linhas sem produto em vez de funde-las num SKU 'N/A'", () => {
    const itens = agregarContagensPorSku([linha(null, 99, 1), linha("SKU-1", 2, 2)]);

    expect(itens.map((i) => i.sku)).toEqual(["SKU-1"]);
  });

  it("trata quantidade nula como zero", () => {
    const itens = agregarContagensPorSku([linha("SKU-1", null, null)]);

    expect(itens[0]).toEqual({ sku: "SKU-1", expected: 0, counted: 0, variance: 0 });
  });

  it("devolve lista vazia sem linhas", () => {
    expect(agregarContagensPorSku([])).toEqual([]);
  });
});

describe("useInventoryCount — consulta enviada ao banco (etapas 224/247)", () => {
  beforeEach(() => {
    chamadas.length = 0;
    resposta.atual = { data: [], error: null };
  });

  it("le a janela inteira paginada, nao so as 500 primeiras contagens", async () => {
    renderInventoryCount();

    await waitFor(() => expect(chamadas.map((c) => c.metodo)).toContain("range"));

    const porMetodo = (metodo: string) => chamadas.find((c) => c.metodo === metodo)?.args;
    expect(porMetodo("from")).toEqual(["inventario_contagens"]);
    expect(porMetodo("select")).toEqual([
      "quantidade_sistema, quantidade_contada, produto:produtos(sku), lote:lotes(eh_teste)",
    ]);
    expect(porMetodo("not")).toEqual(["quantidade_contada", "is", null]);
    expect(porMetodo("order")).toEqual(["data_contagem", { ascending: false }]);
    // Sem teto de 500: a acuracidade e media sobre todas as contagens da janela.
    expect(chamadas.map((c) => c.metodo)).not.toContain("limit");
    expect(porMetodo("range")).toEqual([0, 499]);
  });

  it("filtra a janela de 24 horas que a lista anuncia", async () => {
    renderInventoryCount();

    await waitFor(() => expect(chamadas.map((c) => c.metodo)).toContain("gte"));

    const gte = chamadas.find((c) => c.metodo === "gte")?.args ?? [];
    expect(gte[0]).toBe("data_contagem");
    const desde = new Date(String(gte[1])).getTime();
    const decorrido = Date.now() - desde;
    // 24h de janela, com folga para o tempo do teste
    expect(decorrido).toBeGreaterThan(24 * 60 * 60 * 1000 - 60000);
    expect(decorrido).toBeLessThan(24 * 60 * 60 * 1000 + 60000);
  });

  it("agrega as linhas do banco por SKU antes de entregar a tela", async () => {
    resposta.atual = {
      data: [
        { quantidade_sistema: 10, quantidade_contada: 10, produto: { sku: "SKU-1" } },
        { quantidade_sistema: 5, quantidade_contada: 3, produto: { sku: "SKU-1" } },
      ],
      error: null,
    };

    const { result } = renderInventoryCount();

    await waitFor(() => expect(result.current.items).toHaveLength(1));
    expect(result.current.items[0]).toEqual({
      sku: "SKU-1",
      expected: 15,
      counted: 13,
      variance: -2,
    });
    expect(result.current.getTotalVariance()).toBe(-2);
  });
});

describe("useInventoryCount — ultima atualizacao real", () => {
  beforeEach(() => {
    chamadas.length = 0;
    resposta.atual = {
      data: [{ quantidade_sistema: 2, quantidade_contada: 2, produto: { sku: "SKU-1" } }],
      error: null,
    };
  });

  it("informa o instante da leitura em vez de inventar a hora atual", async () => {
    const { result } = renderInventoryCount();

    await waitFor(() => expect(result.current.items).toHaveLength(1));

    expect(result.current.dataUpdatedAt).toBeInstanceOf(Date);
    expect(result.current.dataUpdatedAt!.getTime()).toBeLessThanOrEqual(Date.now());
  });
});

describe("contagem de lote de prova (E314)", () => {
  it("fica fora da contagem e da acuracidade; lote real e contagem sem lote seguem", async () => {
    resposta.atual = {
      data: [
        { ...linha("SKU-1", 10, 10), lote: { eh_teste: false } },
        { ...linha("SKU-1", 100, 1), lote: { eh_teste: true } },
        { ...linha("SKU-2", 3, 3), lote: null },
      ],
      error: null,
    };
    const { result } = renderInventoryCount();

    await waitFor(() => expect(result.current.items).toHaveLength(2));
    expect(result.current.items[0]).toEqual({
      sku: "SKU-1",
      expected: 10,
      counted: 10,
      variance: 0,
    });
  });
});
