import { describe, it, expect, vi, beforeEach } from "vitest";
import { batchService } from "../batchService";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

const ENUM = [
  "aguardando",
  "em_transito",
  "recebido",
  "em_conferencia",
  "conferido",
  "divergencia",
  "cancelado",
  "quarentena",
];

function lote(over: Record<string, unknown> = {}) {
  return {
    id: "l1",
    numero_lote: "LOTE-1",
    produto_id: "p1",
    data_fabricacao: null,
    data_validade: null,
    quantidade_inicial: 10,
    quantidade_atual: 10,
    status: "recebido",
    ...over,
  };
}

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

describe("batchService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("createBatch grava apenas status do enum do banco", async () => {
    const single = vi.fn().mockResolvedValue({ data: lote(), error: null });
    const mock = chain({ single, select: vi.fn().mockReturnThis() });
    mock.insert = vi.fn().mockReturnValue(mock);
    (supabase.from as any).mockReturnValue(mock);

    await batchService.createBatch({
      codigo: "LOTE-1",
      produto_id: "p1",
      data_validade: "2020-01-01",
      quantidade_inicial: 10,
      quantidade_atual: 10,
    });

    expect(mock.insert).toHaveBeenCalledTimes(1);
    const payload = mock.insert.mock.calls[0][0];
    expect(ENUM).toContain(payload.status);
    expect(["vencido", "ativo", "esgotado"]).not.toContain(payload.status);
  });

  it("updateQuantity zera o lote sem marcar como cancelado", async () => {
    const single = vi.fn().mockResolvedValue({ data: { quantidade_atual: 5 }, error: null });
    const mock = chain({ single });
    mock.update = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
    (supabase.from as any).mockReturnValue(mock);

    await batchService.updateQuantity("l1", -5);

    const patch = mock.update.mock.calls[0][0];
    expect(patch.quantidade_atual).toBe(0);
    expect(patch.status).not.toBe("cancelado");
    expect(ENUM).toContain(patch.status);
  });

  it("updateQuantity recusa deixar o lote negativo", async () => {
    const single = vi.fn().mockResolvedValue({ data: { quantidade_atual: 2 }, error: null });
    const mock = chain({ single });
    (supabase.from as any).mockReturnValue(mock);

    await expect(batchService.updateQuantity("l1", -3)).rejects.toThrow(/negativa/);
    expect(mock.update).not.toHaveBeenCalled();
  });

  it("getByProduct expõe esgotado como status derivado", async () => {
    const limit = vi.fn().mockResolvedValue({
      data: [lote({ quantidade_atual: 0 }), lote({ id: "l2" })],
      error: null,
    });
    const mock = chain({ limit });
    (supabase.from as any).mockReturnValue(mock);

    const lotes = await batchService.getByProduct("p1");

    expect(lotes[0].status).toBe("esgotado");
    expect(lotes[1].status).toBe("recebido");
    expect(limit).toHaveBeenCalledWith(500);
  });
});
