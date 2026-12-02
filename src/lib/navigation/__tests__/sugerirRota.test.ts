import { describe, it, expect } from "vitest";
import { distanciaEdicao, sugerirRota } from "../sugerirRota";

const CONHECIDOS = ["/dashboard", "/recebimento", "/triagem", "/estoque", "/admin/auditoria"];

describe("distanciaEdicao", () => {
  it("devolve 0 para strings iguais e o tamanho quando uma e vazia", () => {
    expect(distanciaEdicao("/estoque", "/estoque")).toBe(0);
    expect(distanciaEdicao("", "/estoque")).toBe(8);
  });

  it("conta uma troca de caractere como distancia 1", () => {
    expect(distanciaEdicao("/estoque", "/estoqve")).toBe(1);
  });
});

describe("sugerirRota", () => {
  it("sugere a rota conhecida mais proxima do erro de digitacao", () => {
    expect(sugerirRota("/estoqe", CONHECIDOS)).toBe("/estoque");
    expect(sugerirRota("/recebimentos", CONHECIDOS)).toBe("/recebimento");
  });

  it("ignora barra final e caixa alta", () => {
    expect(sugerirRota("/Triagem/", CONHECIDOS)).toBe("/triagem");
  });

  it("devolve null quando nada esta perto o bastante", () => {
    expect(sugerirRota("/xyzabcdefgh", CONHECIDOS)).toBeNull();
  });

  it("devolve null sem candidatos ou sem path", () => {
    expect(sugerirRota("/estoque", [])).toBeNull();
    expect(sugerirRota("  ", CONHECIDOS)).toBeNull();
  });
});
