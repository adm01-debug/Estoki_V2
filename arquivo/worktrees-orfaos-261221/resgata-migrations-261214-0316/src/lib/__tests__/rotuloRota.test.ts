import { rotuloDaRota } from "../rotuloRota";

/** U-097: o título do documento precisa variar por rota mesmo sem `title` da página. */
describe("rotuloDaRota", () => {
  it("usa o último segmento legível", () => {
    expect(rotuloDaRota("/estoque")).toBe("Estoque");
    expect(rotuloDaRota("/curva-abc")).toBe("Curva abc");
  });

  it("pula segmento que parece id", () => {
    expect(rotuloDaRota("/picking/5566")).toBe("Picking");
    expect(rotuloDaRota("/picking/8f14e45fceea167a5a36dedd4bea2543")).toBe("Picking");
  });

  it("devolve vazio na raiz", () => {
    expect(rotuloDaRota("/")).toBe("");
  });
});
