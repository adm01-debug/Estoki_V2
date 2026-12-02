// `rejeite` e o numero de defeitos que REPROVA o lote. A regra antiga comparava com `>`
// (AmostragemAutomatica.tsx:144), entao com Ac=0/Re=1 um defeito caia em "limite" e o lote
// seguia aprovavel. Estes testes fixam a fronteira nos quatro desfechos.
import { describe, expect, it } from "vitest";
import { avaliarAmostragem, getCriteriosAceite } from "../amostragemUtils";

describe("avaliarAmostragem", () => {
  it("reprova no proprio numero de rejeite (Ac=0 / Re=1 com 1 defeito)", () => {
    expect(avaliarAmostragem(8, 8, 1, { aceite: 0, rejeite: 1 })).toBe("rejeitado");
  });

  it("aprova quando os defeitos ficam no limite de aceite", () => {
    expect(avaliarAmostragem(8, 8, 0, { aceite: 0, rejeite: 1 })).toBe("aprovado");
  });

  it("marca limite entre aceite e rejeite (Ac=1 / Re=3 com 2 defeitos)", () => {
    expect(avaliarAmostragem(13, 13, 2, { aceite: 1, rejeite: 3 })).toBe("limite");
  });

  it("segue em andamento enquanto a amostra nao foi toda verificada", () => {
    expect(avaliarAmostragem(5, 13, 9, { aceite: 1, rejeite: 2 })).toBe("em_andamento");
  });

  it("reprova com os criterios reais da tabela AQL para amostra de 13", () => {
    const criterios = getCriteriosAceite(13);
    expect(criterios).toEqual({ aceite: 1, rejeite: 2 });
    expect(avaliarAmostragem(13, 13, 2, criterios)).toBe("rejeitado");
  });
});
