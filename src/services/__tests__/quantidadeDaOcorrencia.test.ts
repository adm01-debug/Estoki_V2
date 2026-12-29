import { describe, expect, it } from "vitest";
import { lerDevolvida, lerQuantidade, QUANTIDADE_VAZIA } from "../quantidadeDaOcorrencia";

describe("lerQuantidade", () => {
  it("recusa campo vazio em vez de virar zero", () => {
    expect(lerQuantidade(QUANTIDADE_VAZIA)).toBeNull();
  });

  it("aceita peca inteira e positiva", () => {
    expect(lerQuantidade({ quantidade: "12", desconhecida: false, motivo: "" })).toEqual({
      quantidade: 12,
      quantidade_desconhecida_motivo: null,
    });
  });

  it("recusa zero, negativo e fracao", () => {
    for (const q of ["0", "-3", "1.5", "abc"]) {
      expect(lerQuantidade({ quantidade: q, desconhecida: false, motivo: "" })).toBeNull();
    }
  });

  it("quem nao sabe diz por que, e o motivo vai junto", () => {
    expect(
      lerQuantidade({ quantidade: "", desconhecida: true, motivo: "  lote sem contagem  " })
    ).toEqual({ quantidade: null, quantidade_desconhecida_motivo: "lote sem contagem" });
  });

  it("nao aceita 'nao sei' sem motivo suficiente", () => {
    expect(lerQuantidade({ quantidade: "", desconhecida: true, motivo: "  a " })).toBeNull();
  });
});

describe("lerDevolvida", () => {
  it("campo vazio e diferente de zero devolvido", () => {
    expect(lerDevolvida("  ", 10)).toBeNull();
  });

  it("devolvida nao passa do que foi ocorrido", () => {
    expect(lerDevolvida("4", 10)).toBe(4);
    expect(lerDevolvida("11", 10)).toBeUndefined();
  });

  it("quando a quantidade e desconhecida, a devolvida fica livre mas inteira", () => {
    expect(lerDevolvida("3", null)).toBe(3);
    expect(lerDevolvida("2.5", null)).toBeUndefined();
  });
});
