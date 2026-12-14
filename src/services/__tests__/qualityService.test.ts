import { describe, it, expect, vi, beforeEach } from "vitest";
import { qualityService } from "../qualityService";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

vi.mock("@/utils/logger", () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

function chain(overrides: Record<string, any> = {}) {
  const base: any = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    single: vi.fn(),
    ...overrides,
  };
  return base;
}

describe("qualityService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("getAll retorna lista", async () => {
    const mock = chain({
      limit: vi.fn().mockResolvedValue({ data: [{ id: "t1" }], error: null }),
    });
    (supabase.from as any).mockReturnValue(mock);
    const rows = await qualityService.getAll();
    expect(rows).toHaveLength(1);

    // F402: trava o nome da tabela, nao so a aritmetica do service
    expect(supabase.from).toHaveBeenCalledWith("eventos_triagem");
  });

  it("getAll lança erro do banco", async () => {
    const mock = chain({
      limit: vi.fn().mockResolvedValue({ data: null, error: new Error("boom") }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await expect(qualityService.getAll()).rejects.toThrow("boom");
  });

  it("create injeta data_inicio ISO", async () => {
    const single = vi.fn().mockResolvedValue({ data: { id: "n1" }, error: null });
    const mock = chain({ single });
    (supabase.from as any).mockReturnValue(mock);
    const loteId = "11111111-1111-4111-8111-111111111111";
    const operadorId = "22222222-2222-4222-8222-222222222222";
    await qualityService.create({ lote_id: loteId, operador_id: operadorId });
    const payload = (mock.insert as any).mock.calls[0][0];
    expect(payload.lote_id).toBe(loteId);
    expect(payload.operador_id).toBe(operadorId);
    expect(typeof payload.data_inicio).toBe("string");
    expect(() => new Date(payload.data_inicio)).not.toThrow();
  });

  // E-134: sem lote a triagem nascia sem origem no laudo.
  it("create recusa triagem sem lote", async () => {
    const mock = chain();
    (supabase.from as any).mockReturnValue(mock);
    await expect(
      qualityService.create({ operador_id: "22222222-2222-4222-8222-222222222222" } as never)
    ).rejects.toThrow();
    expect(mock.insert).not.toHaveBeenCalled();
  });

  it("update rejeita resultado fora do enum conhecido", async () => {
    const mock = chain();
    (supabase.from as any).mockReturnValue(mock);
    await expect(qualityService.update("n3", { resultado: "indefinido" })).rejects.toThrow();
    expect(mock.update).not.toHaveBeenCalled();
  });

  it("finalize envia resultado + data_fim", async () => {
    const single = vi.fn().mockResolvedValue({
      data: { id: "n2", resultado: "aprovado" },
      error: null,
    });
    const mock = chain({ single });
    (supabase.from as any).mockReturnValue(mock);
    const out = await qualityService.finalize("n2", { resultado: "aprovado" });
    expect(out.resultado).toBe("aprovado");
    const payload = (mock.update as any).mock.calls[0][0];
    expect(payload.resultado).toBe("aprovado");
    expect(payload.data_fim).toBeTruthy();
  });
});
