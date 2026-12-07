import { describe, expect, it } from "vitest";
import { mapContagem } from "../utils";

const base = {
  id: "c",
  ciclo_id: "k",
  posicao_id: "p",
  quantidade_sistema: 5,
  status: "divergencia",
};

describe("mapContagem", () => {
  it("preserva contagem zero (nao vira indefinido)", () => {
    const c = mapContagem({ ...base, quantidade_contada: 0, quantidade_recontada: 0 });
    expect(c.quantidade_contada).toBe(0);
    expect(c.quantidade_recontada).toBe(0);
  });

  it("ausencia continua indefinida e ajuste_realizado so e true quando true", () => {
    expect(mapContagem({ ...base, quantidade_contada: null }).quantidade_contada).toBeUndefined();
    expect(mapContagem({ ...base }).ajuste_realizado).toBe(false);
    expect(mapContagem({ ...base, ajuste_realizado: true }).ajuste_realizado).toBe(true);
  });
});
