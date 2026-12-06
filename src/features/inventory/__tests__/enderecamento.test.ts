import { describe, expect, it } from "vitest";
import { calcularSugestoes, parsePosicaoCodigo } from "../enderecamento";
import type { PosicaoEstoque } from "../hooks/useEstoque";

const posicao = (over: Partial<PosicaoEstoque> & { codigo: string }): PosicaoEstoque =>
  ({
    id: `pos-${over.codigo}`,
    tipo: "palete",
    status: "livre",
    zona: "A",
    ...over,
  }) as PosicaoEstoque;

describe("parsePosicaoCodigo", () => {
  it("lê o código padrão rua/nível/coluna", () => {
    expect(parsePosicaoCodigo("A103")).toEqual({ rua: "A", nivel: 1, coluna: 3 });
    expect(parsePosicaoCodigo("D212")).toEqual({ rua: "D", nivel: 2, coluna: 12 });
  });

  it("lê o código de porta-palete", () => {
    expect(parsePosicaoCodigo("PP1-S12-N2")).toEqual({ rua: "PP1", nivel: 2, coluna: 12 });
  });

  it("cai no padrão seguro quando o código não bate", () => {
    expect(parsePosicaoCodigo("??")).toEqual({ rua: "A", nivel: 1, coluna: 1 });
  });
});

describe("calcularSugestoes", () => {
  it("ignora posições ocupadas", () => {
    const sugestoes = calcularSugestoes(
      [posicao({ codigo: "A101" }), posicao({ codigo: "A102", status: "ocupado" })],
      { peso: 5, rotatividade: "alta" }
    );
    expect(sugestoes.map((s) => s.codigo)).toEqual(["A101"]);
  });

  it("coloca item pesado no nível 1 à frente de nível alto", () => {
    const sugestoes = calcularSugestoes(
      [posicao({ codigo: "A101" }), posicao({ codigo: "A301" })],
      { peso: 50, rotatividade: "baixa" }
    );
    expect(sugestoes[0].codigo).toBe("A101");
    expect(sugestoes[0].motivos).toContain("Nível 1 é ideal para itens pesados (Segurança)");
    expect(sugestoes[1].score).toBeLessThan(sugestoes[0].score);
    expect(sugestoes[1].motivos).toContain("Risco: Item pesado em nível alto");
  });

  it("aproveita altura para item leve e mantém a zona de ouro", () => {
    const sugestoes = calcularSugestoes([posicao({ codigo: "B303" })], {
      peso: 5,
      rotatividade: "media",
    });
    expect(sugestoes[0].motivos).toContain("Aproveitamento de espaço vertical para itens leves");
    expect(sugestoes[0].motivos).toContain(
      "Zona ergonômica (sem necessidade de escada ou agachamento)"
    );
  });

  it("manda giro alto para o início da rua A e giro baixo para o fundo", () => {
    const posicoes = [posicao({ codigo: "A101" }), posicao({ codigo: "D101" })];
    const alta = calcularSugestoes(posicoes, { peso: 20, rotatividade: "alta" });
    const baixa = calcularSugestoes(posicoes, { peso: 20, rotatividade: "baixa" });
    expect(alta[0].codigo).toBe("A101");
    expect(baixa[0].codigo).toBe("D101");
  });
});
