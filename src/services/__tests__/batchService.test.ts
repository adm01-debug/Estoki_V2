import { describe, it, expect, vi, beforeEach } from "vitest";
import { batchService } from "../batchService";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

function chain(overrides: Record<string, any> = {}) {
  const base: any = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    single: vi.fn(),
    ...overrides,
  };
  return base;
}

function stubUpdate(resultados: Array<{ data: unknown; error: unknown }>) {
  const select = vi.fn();
  for (const r of resultados) select.mockResolvedValueOnce(r);
  const eqVersao = vi.fn().mockReturnValue({ select });
  const eqId = vi.fn().mockReturnValue({ eq: eqVersao });
  const update = vi.fn().mockReturnValue({ eq: eqId });
  return { update, eqId, eqVersao, select };
}

describe("batchService.updateQuantity", () => {
  beforeEach(() => vi.clearAllMocks());

  it("grava com a version lida (trava otimista, F401)", async () => {
    const mock = chain({
      single: vi.fn().mockResolvedValue({ data: { quantidade_atual: 5, version: 7 }, error: null }),
    });
    const upd = stubUpdate([{ data: [{ id: "l1" }], error: null }]);
    mock.update = upd.update;
    (supabase.from as any).mockReturnValue(mock);

    await batchService.updateQuantity("l1", -5);

    expect(upd.update).toHaveBeenCalledTimes(1);
    expect(upd.eqId).toHaveBeenCalledWith("id", "l1");
    expect(upd.eqVersao).toHaveBeenCalledWith("version", 7);
  });

  it("relê e reaplica quando a version mudou no meio", async () => {
    const mock = chain({
      single: vi
        .fn()
        .mockResolvedValueOnce({ data: { quantidade_atual: 5, version: 1 }, error: null })
        .mockResolvedValueOnce({ data: { quantidade_atual: 4, version: 2 }, error: null }),
    });
    const upd = stubUpdate([
      { data: [], error: null },
      { data: [{ id: "l1" }], error: null },
    ]);
    mock.update = upd.update;
    (supabase.from as any).mockReturnValue(mock);

    await batchService.updateQuantity("l1", -4);

    expect(upd.update).toHaveBeenCalledTimes(2);
    expect(upd.update.mock.calls[1][0].quantidade_atual).toBe(0);
    expect(upd.eqVersao).toHaveBeenLastCalledWith("version", 2);
  });

  it("desiste com erro claro depois de 3 conflitos", async () => {
    const mock = chain({
      single: vi.fn().mockResolvedValue({ data: { quantidade_atual: 5, version: 1 }, error: null }),
    });
    const upd = stubUpdate([
      { data: [], error: null },
      { data: [], error: null },
      { data: [], error: null },
    ]);
    mock.update = upd.update;
    (supabase.from as any).mockReturnValue(mock);

    await expect(batchService.updateQuantity("l1", -1)).rejects.toThrow(/Conflito/);
    expect(upd.update).toHaveBeenCalledTimes(3);
  });
});
