import { describe, it, expect, vi, beforeEach } from "vitest";
import { receivingService } from "../receivingService";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

vi.mock("@/features/receiving/utils/receivingUtils", () => ({
  handleReceivingError: (err: unknown, ctx: string) =>
    new Error(`[${ctx}] ${err instanceof Error ? err.message : String(err)}`),
}));

function chain(overrides: Record<string, any> = {}) {
  const base: any = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    single: vi.fn(),
    ...overrides,
  };
  return base;
}

describe("receivingService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("getRecebimentos retorna lista ordenada", async () => {
    const mock = chain({
      range: vi.fn().mockResolvedValue({ data: [{ id: "r1" }], error: null }),
    });
    (supabase.from as any).mockReturnValue(mock);
    const rows = await receivingService.getRecebimentos();
    expect(rows).toHaveLength(1);
    expect(mock.order).toHaveBeenCalledWith("created_at", { ascending: false });
    // F402: trava a tabela consultada, nao so o formato da resposta
    expect(supabase.from).toHaveBeenCalledWith("lotes");
  });

  it("getRecebimentos propaga erro via handleReceivingError", async () => {
    const mock = chain({
      range: vi.fn().mockResolvedValue({ data: null, error: new Error("db-fail") }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await expect(receivingService.getRecebimentos()).rejects.toThrow(/db-fail/);
  });

  it("createRecebimento aplica defaults obrigatórios", async () => {
    const single = vi.fn().mockResolvedValue({
      data: { id: "r2", numero_lote: "L1" },
      error: null,
    });
    const mock = chain({ single });
    (supabase.from as any).mockReturnValue(mock);
    const out = await receivingService.createRecebimento({ numero_lote: "L1", produto_id: "p1" });
    expect(out.id).toBe("r2");
    expect(mock.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        numero_lote: "L1",
        produto_id: "p1",
        quantidade_inicial: 0,
        quantidade_atual: 0,
        status: "aguardando",
      })
    );
  });

  it("createRecebimento rejeita payload sem produto_id", async () => {
    const mock = chain();
    (supabase.from as any).mockReturnValue(mock);
    await expect(receivingService.createRecebimento({ numero_lote: "L1" })).rejects.toThrow();
    expect(mock.insert).not.toHaveBeenCalled();
  });

  it("updateRecebimento envia patch e retorna registro", async () => {
    const single = vi.fn().mockResolvedValue({
      data: { id: "r3", status: "conferido" },
      error: null,
    });
    const mock = chain({ single });
    (supabase.from as any).mockReturnValue(mock);
    const out = await receivingService.updateRecebimento("r3", { status: "conferido" } as any);
    expect(out.status).toBe("conferido");
    expect(mock.update).toHaveBeenCalledWith({ status: "conferido" });
    expect(mock.eq).toHaveBeenCalledWith("id", "r3");
  });

  it("getRecebimentos pagina a consulta em vez de cortar em 500 linhas", async () => {
    // F292: o `.limit(500)` sumia com todo lote abaixo do 500o mais recente. A primeira pagina
    // cheia tem de pedir a segunda, e a segunda incompleta encerra o laco.
    const paginaCheia = Array.from({ length: 500 }, (_, i) => ({ id: `r${i}` }));
    const range = vi
      .fn()
      .mockResolvedValueOnce({ data: paginaCheia, error: null })
      .mockResolvedValueOnce({ data: [{ id: "ultimo" }], error: null });
    const mock = chain({ range, limit: vi.fn().mockResolvedValue({ data: null, error: null }) });
    (supabase.from as any).mockReturnValue(mock);

    const rows = await receivingService.getRecebimentos();

    expect(rows).toHaveLength(501);
    expect(range).toHaveBeenNthCalledWith(1, 0, 499);
    expect(range).toHaveBeenNthCalledWith(2, 500, 999);
    expect(mock.limit).not.toHaveBeenCalled();
  });
});
