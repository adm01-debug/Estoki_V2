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
    in: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
    single: vi.fn(),
    ...overrides,
  };
  return base;
}

describe("qualityService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("getAll retorna lista", async () => {
    const mock = chain({
      range: vi.fn().mockResolvedValue({ data: [{ id: "t1" }], error: null }),
    });
    (supabase.from as any).mockReturnValue(mock);
    const rows = await qualityService.getAll();
    expect(rows).toHaveLength(1);

    // F402: trava o nome da tabela, nao so a aritmetica do service
    expect(supabase.from).toHaveBeenCalledWith("eventos_triagem");
  });

  it("getAll lança erro do banco", async () => {
    const mock = chain({
      range: vi.fn().mockResolvedValue({ data: null, error: new Error("boom") }),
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

  // E-136: a tela pede uma triagem isolada (link direto do detalhe).
  it("getById busca uma triagem pela chave", async () => {
    const single = vi.fn().mockResolvedValue({ data: { id: "t9" }, error: null });
    const mock = chain({ single });
    (supabase.from as any).mockReturnValue(mock);
    const out = await qualityService.getById("t9");
    expect(out).toEqual({ id: "t9" });
    expect(mock.eq).toHaveBeenCalledWith("id", "t9");
  });

  it("atualizarVarias faz UPDATE so nos ids selecionados", async () => {
    const ids = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222"];
    const select = vi
      .fn()
      .mockResolvedValue({ data: [{ id: ids[0] }, { id: ids[1] }], error: null });
    const mock = chain({ select });
    (supabase.from as any).mockReturnValue(mock);
    const out = await qualityService.atualizarVarias(ids, { fila: "urgente" });
    expect(out.atualizadas).toBe(2);
    expect(mock.update).toHaveBeenCalledWith({ fila: "urgente" });
    expect(mock.in).toHaveBeenCalledWith("id", ids);
  });

  // Sem ids o UPDATE sairia sem filtro e atingiria a tabela inteira.
  it("atualizarVarias recusa selecao vazia sem tocar no banco", async () => {
    const mock = chain();
    (supabase.from as any).mockReturnValue(mock);
    await expect(qualityService.atualizarVarias([], { fila: "urgente" })).rejects.toThrow();
    expect(mock.update).not.toHaveBeenCalled();
  });

  it("atualizarVarias recusa fila fora do enum", async () => {
    const mock = chain();
    (supabase.from as any).mockReturnValue(mock);
    await expect(
      qualityService.atualizarVarias(["11111111-1111-4111-8111-111111111111"], {
        fila: "amanha",
      } as never)
    ).rejects.toThrow();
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
