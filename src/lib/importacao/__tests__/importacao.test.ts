import type { TFunction } from "i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";

const banco: Record<string, Record<string, unknown>[]> = {};
const gravados: Record<string, Record<string, unknown>[]> = {};

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => {
      let linhas = banco[tabela] ?? [];
      const chain = {
        select: () => chain,
        order: () => chain,
        eq: (coluna: string, valor: unknown) => {
          linhas = linhas.filter((l) => l[coluna] === valor);
          return chain;
        },
        in: (coluna: string, valores: unknown[]) => {
          linhas = linhas.filter((l) => valores.includes(l[coluna]));
          return chain;
        },
        range: (de: number, ate: number) =>
          Promise.resolve({ data: linhas.slice(de, ate + 1), error: null }),
        insert: (novas: Record<string, unknown>[]) => {
          gravados[tabela] = [...(gravados[tabela] ?? []), ...novas];
          if (tabela === "produtos") {
            banco.produtos.push(...novas.map((n) => ({ ...n, id: `novo-${String(n.sku)}` })));
          }
          return Promise.resolve({ error: null });
        },
      };
      return chain;
    },
  },
}));

const t = ((chave: string) => chave.split(".").pop()) as unknown as TFunction;

import { ajustePlanilhaSchema, pedirAjustes } from "../ajustesPorPlanilha";
import { importarProdutosDoEstoque } from "../produtosDoEstoque";
import { produtoEstoqueSchema } from "@/lib/wmsSchemas";

const ajustar = (linhas: Record<string, unknown>[]) =>
  pedirAjustes(
    linhas.map((l) => ajustePlanilhaSchema.parse(l)),
    linhas.map((_, i) => i + 2),
    "op",
    t
  );
const saldo = (posicao_id: string, lote_id: string | null, quantidade: number) => ({
  produto_id: "p1",
  posicao_id,
  lote_id,
  quantidade,
});

beforeEach(() => {
  for (const k of Object.keys(gravados)) delete gravados[k];
  banco.produtos = [{ id: "p1", sku: "CAN" }];
  banco.posicoes_estoque = [
    { id: "a", codigo: "A-01" },
    { id: "b", codigo: "B-01" },
  ];
  banco.lotes = [
    { id: "l1", numero_lote: "L1", produto_id: "p1", quantidade_atual: 10 },
    { id: "l2", numero_lote: "L2", produto_id: "p1", quantidade_atual: 5 },
  ];
  banco.estoque_posicao = [saldo("a", "l1", 10)];
  banco.ajustes_estoque = [];
});

describe("células da planilha", () => {
  it("quantidade vazia é erro, não zero", () => {
    expect(
      ajustePlanilhaSchema.safeParse({ sku: "CAN", posicao: "A-01", quantidade: "" }).success
    ).toBe(false);
  });

  it("lê código numérico do Excel, milhar com ponto e motivo com acento", () => {
    expect(
      ajustePlanilhaSchema.parse({
        sku: 123,
        posicao: " A-01 ",
        quantidade: "1.200",
        motivo: "Correção",
      })
    ).toMatchObject({ sku: "123", posicao: "A-01", quantidade: 1200, motivo: "correcao" });
  });
});

describe("pedirAjustes", () => {
  it("pede a diferença contra o saldo atual, no lote do endereço, e não grava aprovado", async () => {
    const r = await ajustar([{ sku: "CAN", posicao: "A-01", quantidade: 7 }]);
    expect(r).toEqual({ criados: 1, semMudanca: 0, erros: [] });
    expect(gravados.ajustes_estoque[0]).toMatchObject({
      produto_id: "p1",
      posicao_id: "a",
      lote_id: "l1",
      quantidade_anterior: 10,
      quantidade_nova: 7,
      operador_id: "op",
    });
    expect(gravados.ajustes_estoque[0]).not.toHaveProperty("status");
  });

  it("contagem igual ao saldo não vira pedido", async () => {
    const r = await ajustar([{ sku: "CAN", posicao: "A-01", quantidade: 10 }]);
    expect(r).toEqual({ criados: 0, semMudanca: 1, erros: [] });
    expect(gravados.ajustes_estoque).toBeUndefined();
  });

  it("recusa o que contaria a mesma peça duas vezes", async () => {
    banco.ajustes_estoque = [
      { status: "pendente", produto_id: "p1", posicao_id: "a", lote_id: null },
    ];
    const r = await ajustar([
      { sku: "CAN", posicao: "A-01", quantidade: 7 },
      { sku: "CAN", posicao: "B-01", quantidade: 3 },
      { sku: "CAN", posicao: "B-01", quantidade: 4 },
      { sku: "CAN", posicao: "B-01", lote: "L2", quantidade: 5 },
    ]);
    expect(r.criados).toBe(1);
    expect(r.erros).toEqual([
      { row: 2, message: "jaPedido" },
      { row: 4, message: "jaPedido" },
      { row: 5, message: "loteSemEndereco" },
    ]);
  });

  it("endereço com dois lotes exige o lote", async () => {
    banco.estoque_posicao.push(saldo("a", "l2", 5));
    const r = await ajustar([
      { sku: "CAN", posicao: "A-01", quantidade: 7 },
      { sku: "CAN", posicao: "A-01", lote: "L2", quantidade: 4 },
    ]);
    expect(r.erros).toEqual([{ row: 2, message: "variosLotes" }]);
    expect(gravados.ajustes_estoque).toHaveLength(1);
    expect(gravados.ajustes_estoque[0]).toMatchObject({ lote_id: "l2", quantidade_anterior: 5 });
  });

  it("produto, endereço e lote desconhecidos voltam com a linha", async () => {
    const r = await ajustar([
      { sku: "X", posicao: "A-01", quantidade: 1 },
      { sku: "CAN", posicao: "Z", quantidade: 1 },
      { sku: "CAN", posicao: "A-01", lote: "L9", quantidade: 1 },
    ]);
    expect(r.erros.map((e) => e.message)).toEqual(["semProduto", "semPosicao", "semLote"]);
  });
});

describe("importarProdutosDoEstoque", () => {
  const importar = (linhas: Record<string, unknown>[]) =>
    importarProdutosDoEstoque(
      linhas.map((l) => produtoEstoqueSchema.parse(l)),
      linhas.map((_, i) => i + 2),
      "op",
      t
    );

  it("cadastra só o que falta e manda a quantidade para aprovação", async () => {
    const r = await importar([
      { codigo: "NOVO", nome: "Copo", unidade: "", quantidade: "20", localizacao: "A-01" },
      { sku: "NOVO", nome: "Copo", quantidade: "5", localizacao: "B-01" },
      { sku: "CAN", nome: "Caneta" },
    ]);
    expect(r.erros).toEqual([]);
    expect(gravados.produtos).toEqual([
      { sku: "NOVO", nome: "Copo", descricao: null, unidade: "UN", estoque_minimo: 0 },
    ]);
    expect(gravados.ajustes_estoque.map((a) => a.quantidade_nova)).toEqual([20, 5]);
  });

  it("quantidade sem endereço não passa", () => {
    expect(produtoEstoqueSchema.safeParse({ sku: "A", nome: "B", quantidade: 3 }).success).toBe(
      false
    );
  });
});
