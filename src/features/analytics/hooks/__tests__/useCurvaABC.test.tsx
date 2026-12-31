import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { vi, describe, it, expect, beforeEach } from "vitest";
import { ErroGravacaoParcialABC, useCurvaABC } from "../useCurvaABC";

type Linha = Record<string, unknown>;

const banco = vi.hoisted(() => ({
  produtos: [] as Linha[],
  lotes: [] as Linha[],
  rastreamento: [] as Linha[],
  updates: [] as Array<{ curva_abc: unknown; ids: string[] }>,
  /** Classes cujo UPDATE deve falhar, para exercitar a gravacao parcial. */
  falharUpdateEm: [] as unknown[],
  /** Paginas (`range`) pedidas por tabela, para provar que a leitura nao para em 500. */
  ranges: [] as Array<{ tabela: string; de: number; ate: number }>,
  /** Filtros aplicados na leitura (`eq`), para provar o recorte por filial (E467). */
  eqs: [] as Array<{ tabela: string; coluna: string; valor: unknown }>,
}));

// Client encadeavel: select/gte/order devolvem o proprio builder, `range` fatia como o PostgREST
// faria (e e assim que a paginacao do hook e testada), e update(...).in(...) registra o UPDATE em
// vez de ir ao banco.
vi.mock("@/integrations/supabase/client", () => {
  const linhas = (tabela: string): Linha[] => {
    if (tabela === "produtos") return banco.produtos;
    if (tabela === "lotes") return banco.lotes;
    if (tabela === "rastreamento_historico") return banco.rastreamento;
    return [];
  };

  const from = (tabela: string) => {
    let payload: Linha | null = null;
    let idsAtualizados: string[] | null = null;
    const builder: Record<string, unknown> = {};
    // Só depois de update().in() o select devolve as linhas afetadas; nas leituras ele encadeia.
    builder.select = () => {
      if (!idsAtualizados) return builder;
      const classe = payload?.curva_abc;
      return Promise.resolve(
        banco.falharUpdateEm.includes(classe)
          ? { data: null, error: { message: "RLS" } }
          : { data: idsAtualizados.map((id) => ({ id })), error: null }
      );
    };
    builder.eq = (coluna: string, valor: unknown) => {
      banco.eqs.push({ tabela, coluna, valor });
      return builder;
    };
    builder.gte = () => builder;
    builder.order = () => builder;
    builder.limit = () => builder;
    // O Promise devolvido e tambem o builder: a leitura por filial chama `.eq()` depois do
    // `.range()` (PostgREST aceita em qualquer ordem), e o teste precisa enxergar esse filtro.
    builder.range = (de: number, ate: number) => {
      banco.ranges.push({ tabela, de, ate });
      return Object.assign(
        Promise.resolve({ data: linhas(tabela).slice(de, ate + 1), error: null }),
        builder
      );
    };
    builder.update = (p: Linha) => {
      payload = p;
      return builder;
    };
    builder.in = (_coluna: string, ids: string[]) => {
      const classe = payload?.curva_abc;
      banco.updates.push({ curva_abc: classe, ids });
      idsAtualizados = ids;
      return builder;
    };
    builder.then = (resolve: (r: { data: Linha[]; error: null }) => unknown) =>
      resolve({ data: linhas(tabela), error: null });
    return builder;
  };

  return { supabase: { from: vi.fn(from), channel: vi.fn(), removeChannel: vi.fn() } };
});

const filial = vi.hoisted(() => ({ atual: null as string | null }));
vi.mock("@/contexts/TenantContext", () => ({ useFilialAtual: () => filial.atual }));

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
    banco.falharUpdateEm = [];
    banco.ranges = [];
    banco.eqs = [];
    filial.atual = null;
  });

  it("com uma filial escolhida, estoque e movimento sao recortados por ela (E467)", async () => {
    filial.atual = "filial-1";
    banco.produtos = [produto("SKU-A", 10)];

    const { result } = renderCurvaABC();
    await waitFor(() => expect(result.current.produtos).toHaveLength(1));

    const porTabela = (tabela: string) =>
      banco.eqs.filter((e) => e.tabela === tabela).map((e) => e.coluna);
    // Estoque: o lote pertence a filial.
    expect(porTabela("lotes")).toContain("warehouse_id");
    // Movimento: a linha de rastreamento nao tem filial propria, o lote dela tem.
    expect(porTabela("rastreamento_historico")).toContain("lotes.warehouse_id");
    expect(banco.eqs.every((e) => e.valor === "filial-1")).toBe(true);
  });

  it("sem filial escolhida le todas (nenhum filtro de filial)", async () => {
    banco.produtos = [produto("SKU-A", 10)];

    const { result } = renderCurvaABC();
    await waitFor(() => expect(result.current.produtos).toHaveLength(1));

    expect(banco.eqs).toEqual([]);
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

  it("le a base inteira em paginas: o 501o produto entra no denominador e na classificacao", async () => {
    // 500 produtos de giro 1 + 1 produto de giro 1000 na segunda pagina. Com `.limit(500)` o
    // ultimo nao seria lido: giroTotal daria 500 e os 500 primeiros se repartiriam em A/B/C.
    banco.produtos = [
      ...Array.from({ length: 500 }, (_, i) => produto(`SKU-${i}`, 1)),
      produto("GRANDE", 1000),
    ];

    const { result } = renderCurvaABC();
    await waitFor(() => expect(result.current.produtos).toHaveLength(501));

    expect(banco.ranges.filter((r) => r.tabela === "produtos")).toEqual([
      { tabela: "produtos", de: 0, ate: 499 },
      { tabela: "produtos", de: 500, ate: 999 },
    ]);
    expect(result.current.truncado).toBe(false);
    expect(result.current.produtos[0].sku).toBe("GRANDE");
    // Com o GRANDE o movimento total e 1500: ele sozinho faz 66,7% e o acumulado so passa de 80%
    // depois de 200 dos pequenos (201 produtos em A). Lido so a 1a pagina, o total seria 500 e os
    // cortes cairiam em outro lugar — e esse resultado agora e GRAVADO em produtos.curva_abc.
    expect(result.current.getEstatisticas().produtosA).toBe(201);
  });

  it("grava quem esta com curva_abc NULL no banco e classifica como C", async () => {
    // `categoria` nao coalesce NULL para "C": senao este produto nunca entraria no UPDATE e o
    // toast diria "nenhum produto mudou de classe" com a coluna vazia no banco.
    banco.produtos = [produto("MANDA", 100, 0, "A"), produto("NULO", 1, 0, null)];

    const { result } = renderCurvaABC();
    await waitFor(() => expect(result.current.produtos).toHaveLength(2));

    const alterados = await result.current.recalcular();

    expect(alterados).toBe(1);
    expect(banco.updates).toEqual([{ curva_abc: "C", ids: ["NULO"] }]);
  });

  it("diz quais classes ja foram gravadas quando um UPDATE do meio falha", async () => {
    banco.produtos = [produto("VIRA-A", 100, 0, "C"), produto("VIRA-C", 1, 0, "A")];
    banco.falharUpdateEm = ["C"];

    const { result } = renderCurvaABC();
    await waitFor(() => expect(result.current.produtos).toHaveLength(2));

    const erro = await result.current.recalcular().catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(ErroGravacaoParcialABC);
    expect((erro as ErroGravacaoParcialABC).classesGravadas).toEqual(["A"]);
    expect((erro as Error).message).toContain("A já foi gravada");
  });

  it("rele o banco antes de gravar, em vez de persistir o cache", async () => {
    banco.produtos = [produto("VIRA-A", 100, 0, "C")];

    const { result } = renderCurvaABC();
    await waitFor(() => expect(result.current.produtos).toHaveLength(1));

    // O dono muda a classe no banco por outra via entre o calculo e o clique.
    banco.produtos = [produto("VIRA-A", 100, 0, "A")];

    const alterados = await result.current.recalcular();

    expect(alterados).toBe(0);
    expect(banco.updates).toEqual([]);
  });
});
