import { describe, it, expect, vi } from "vitest";
import { registrarQueryClient, limparCacheQueries } from "@/lib/queryCache";

describe("queryCache (F272)", () => {
  it("cancela consultas em voo e limpa o cache do cliente registrado", () => {
    const cliente = { cancelQueries: vi.fn(() => Promise.resolve()), clear: vi.fn() };
    registrarQueryClient(cliente as never);
    limparCacheQueries();
    expect(cliente.cancelQueries).toHaveBeenCalledTimes(1);
    expect(cliente.clear).toHaveBeenCalledTimes(1);
  });
});
