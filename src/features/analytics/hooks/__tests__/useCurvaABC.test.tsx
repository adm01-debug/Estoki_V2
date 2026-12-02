import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { vi, describe, it, expect, beforeEach } from "vitest";
import { useCurvaABC } from "../useCurvaABC";

type Linha = Record<string, unknown>;

const banco = vi.hoisted(() => ({
  produtos: [] as Linha[],
  lotes: [] as Linha[],
  rastreamento: [] as Linha[],
  updates: [] as Array<{ curva_abc: unknown; ids: string[] }>,
}));

// Client encadeavel: select/gte/limit devolvem o proprio builder (awaitable via `then`), e
// update(...).in(...) registra o UPDATE em vez de ir ao banco.
vi.mock("@/integrations/supabase/client", () => {
  const linhas = (tabela: string): Linha[] => {
    if (tabela === "produtos") return banco.produtos;
    if (tabela === "lotes") return banco.lotes;
    if (tabela === "rastreamento_historico") return banco.rastreamento;
    return [];
  };

  const from = (tabela: string) => {
    let payload: Linha | null = null;
    const builder: Record<string, unknown> = {};
    builder.select = () => builder;
    builder.gte = () => builder;
    builder.limit = () => builder;
    builder.update = (p: Linha) => {
      payload = p;
      return builder;
    };
    builder.in = (_coluna: string, ids: string[]) => {
      banco.updates.push({ curva_abc: payload?.curva_abc, ids });
      return Promise.resolve({ data: null, error: null });
    };
    builder.then = (resolve: (r: { data: Linha[]; error: null }) => unknown) =>
      resolve({ data: linhas(tabela), error: null });
    return builder;
  };

  return { supabase: { from: vi.fn(from) } };
});

function renderCurvaABC() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useCurvaABC(), { wrapper });
}

function produto(sku: string, giro: number, peso = 0, curva: string | null = null): Linha {
  return { id: sku, nome: sku, sku, curva_abc: curva, giro_mensal: giro, peso_unitario: peso };
}

describe("useCurvaABC", () => {
  beforeEach(() => {
    banco.produtos = [];
    banco.lotes = [];
    banco.rastreamento = [];
    banco.updates = [];
  });

  it("classifica pelo acumulado de movimento em 80/15/5, nao por faixas absolutas", async () => {
    // Giros 100,50,20,10,5,4,3,2,1,1 = 196 de movimento. Acumulado: 51,0 / 76,5 (A) ·
    // 86,7 / 91,8 / 94,4 (B) · 96,4 em diante (C).
    banco.produtos = [100, 50, 20, 10, 5, 4, 3, 2, 1, 1].map((giro, i) =>
      produto(`SKU-${i}`, giro)
    );

    const { result } = renderCurvaABC();
    await waitFor(() => expect(result.current.produtos).toHaveLength(10));

    const stats = result.current.getEstatisticas();
    expect([stats.produtosA, stats.produtosB, stats.produtosC]).toEqual([2, 3, 5]);
    expect(
      result.current.produtos.filter((p) => p.classificacao_final === "A").map((p) => p.sku)
    ).toEqual(["SKU-0", "SKU-1"]);
    // Fora do primeiro da lista, ninguem acima de 80% de acumulado pode ser A.
    expect(
      result.current.produtos.filter(
        (p, i) => i > 0 && p.percentual_acumulado > 80 && p.classificacao_final === "A"
      )
    ).toHaveLength(0);
  });

  it("deixa tudo em C quando nao houve movimento, em vez de forcar uma reparticao", async () => {
    banco.produtos = [produto("SEM-GIRO-1", 0, 500), produto("SEM-GIRO-2", 0, 900)];

    const { result } = renderCurvaABC();
    await waitFor(() => expect(result.current.produtos).toHaveLength(2));

    const stats = result.current.getEstatisticas();
    expect([stats.produtosA, stats.produtosB, stats.produtosC]).toEqual([0, 0, 2]);
  });

  it("ordena por giro: produto pesado e parado nao vira classe A", async () => {
    banco.produtos = [produto("PESADO", 1, 1000), produto("GIRO", 100, 0)];
    banco.lotes = [{ produto_id: "PESADO", quantidade_atual: 100 }];

    const { result } = renderCurvaABC();
    await waitFor(() => expect(result.current.produtos).toHaveLength(2));

    expect(result.current.produtos.map((p) => p.sku)).toEqual(["GIRO", "PESADO"]);
    expect(result.current.produtos[0].classificacao_final).toBe("A");
    expect(result.current.produtos[1].classificacao_final).toBe("C");
    // valor_total segue sendo peso x quantidade — o pesado nao desapareceu, so deixou de mandar.
    expect(result.current.produtos[1].valor_total).toBe(100000);
  });

  it("grava em produtos.curva_abc somente a classe que mudou", async () => {
    banco.produtos = [
      produto("VIRA-A", 100, 0, "C"), // classificado A, estava C -> UPDATE
      produto("JA-C", 1, 0, "C"), // classificado C, ja era C -> sem UPDATE
    ];

    const { result } = renderCurvaABC();
    await waitFor(() => expect(result.current.produtos).toHaveLength(2));

    const alterados = await result.current.recalcular();

    expect(alterados).toBe(1);
    expect(banco.updates).toEqual([{ curva_abc: "A", ids: ["VIRA-A"] }]);
  });
});
