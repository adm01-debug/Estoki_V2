import { describe, it, expect } from "vitest";
import { produtoSchema } from "@/components/produtos/produtoSchema";

const base = { sku: "SKU-1", nome: "Mochila" };

describe("produtoSchema (F290)", () => {
  it("recusa decimal em coluna INTEGER (estoque_minimo)", () => {
    const r = produtoSchema.safeParse({ ...base, estoque_minimo: 1.5 });
    expect(r.success).toBe(false);
  });

  it("recusa estoque_maximo menor que estoque_minimo", () => {
    const r = produtoSchema.safeParse({ ...base, estoque_minimo: 10, estoque_maximo: 5 });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues[0].path).toEqual(["estoque_maximo"]);
    }
  });

  it("aceita inteiros coerentes e mantem peso_unitario decimal", () => {
    const r = produtoSchema.safeParse({
      ...base,
      estoque_minimo: 5,
      estoque_maximo: 50,
      ponto_pedido: 10,
      peso_unitario: 0.35,
    });
    expect(r.success).toBe(true);
  });
});
