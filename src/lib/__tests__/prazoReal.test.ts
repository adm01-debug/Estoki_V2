import { describe, expect, it } from "vitest";
import { prazoRealPorFornecedor } from "../prazoReal";

const compra = (supplier_id: string | null, de: string | null, ate: string | null) => ({
  supplier_id,
  created_at: de,
  updated_at: ate,
});

describe("prazoRealPorFornecedor", () => {
  it("tira a média e a variação dos dias entre pedir e receber, por fornecedor", () => {
    const prazos = prazoRealPorFornecedor([
      compra("a", "2026-12-01T10:00:00Z", "2026-12-11T10:00:00Z"),
      compra("a", "2026-12-01T10:00:00Z", "2026-12-21T10:00:00Z"),
      compra("b", "2026-12-01T10:00:00Z", "2026-12-04T10:00:00Z"),
    ]);
    expect(prazos.get("a")).toEqual({ mediaDias: 15, variacaoDias: 5, compras: 2 });
    expect(prazos.get("b")).toEqual({ mediaDias: 3, variacaoDias: 0, compras: 1 });
  });

  it("ignora compra sem fornecedor, sem data ou com data invertida", () => {
    const prazos = prazoRealPorFornecedor([
      compra(null, "2026-12-01", "2026-12-05"),
      compra("a", null, "2026-12-05"),
      compra("a", "2026-12-05", "2026-12-01"),
    ]);
    expect(prazos.size).toBe(0);
  });
});
