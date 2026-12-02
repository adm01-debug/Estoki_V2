import { describe, expect, it } from "vitest";
import { agregarContagensPorSku, type ContagemPorSku } from "../useInventoryCount";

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
