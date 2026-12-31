import { describe, expect, it } from "vitest";
import { corDaOcupacao, ocupacaoPorPeso } from "@/lib/ocupacaoEndereco";

describe("ocupacaoPorPeso", () => {
  it("soma o peso de todos os produtos do endereço", () => {
    expect(
      ocupacaoPorPeso(
        [
          { quantidade: 100, pesoUnitario: 0.3 },
          { quantidade: 10, pesoUnitario: 6 },
        ],
        100
      )
    ).toEqual({ percentual: 90, kg: 90, semPeso: 0 });
  });

  it("endereço vazio é 0%", () => {
    expect(ocupacaoPorPeso([], 100)).toEqual({ percentual: 0, kg: 0, semPeso: 0 });
  });

  it("não inventa número sem capacidade ou sem nenhum peso", () => {
    expect(ocupacaoPorPeso([{ quantidade: 5, pesoUnitario: 1 }], null)).toBeNull();
    expect(ocupacaoPorPeso([{ quantidade: 5, pesoUnitario: null }], 100)).toBeNull();
  });

  it("avisa quando parte dos itens não tem peso", () => {
    expect(
      ocupacaoPorPeso([{ quantidade: 5, pesoUnitario: 2 }, { quantidade: 1 }], 100)?.semPeso
    ).toBe(1);
  });

  it("muda de cor em 70% e 90%", () => {
    expect([69, 70, 89, 90, 120].map(corDaOcupacao)).toEqual([
      "bg-success",
      "bg-warning",
      "bg-warning",
      "bg-destructive",
      "bg-destructive",
    ]);
  });
});
