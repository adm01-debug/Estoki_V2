import { describe, expect, it } from "vitest";
import { rotuloDaRota } from "@/lib/rotuloRota";

// E-184: telas que não declaram `title` no AppLayout dependem deste rótulo.
describe("rotuloDaRota", () => {
  it("usa o nome do menu, com acento, quando a rota está lá", () => {
    expect(rotuloDaRota("/configuracoes")).toBe("Configurações");
    expect(rotuloDaRota("/movimentacao")).toBe("Movimentação");
    expect(rotuloDaRota("/posicoes")).toBe("Posições");
  });

  it("casa subrota com o item de menu mais longo", () => {
    expect(rotuloDaRota("/estoque/seguranca")).toBe("Estoque");
  });

  it("mantém o slug humanizado para rota fora do menu", () => {
    expect(rotuloDaRota("/relatorios-agendados")).toBe("Relatorios agendados");
  });

  it("ignora segmento que parece id", () => {
    expect(rotuloDaRota("/triagem/123")).toBe("Triagem");
    expect(rotuloDaRota("/")).toBe("");
  });
});
