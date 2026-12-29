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

/** Cadeia do UPDATE da trava otimista: .eq("id").eq("version").select("id"). */
function stubUpdate(resultados: Array<{ data: unknown; error: unknown }>) {
  const select = vi.fn();
  for (const r of resultados) select.mockResolvedValueOnce(r);
  const eqVersao = vi.fn().mockReturnValue({ select });
  const eqId = vi.fn().mockReturnValue({ eq: eqVersao });
  const update = vi.fn().mockReturnValue({ eq: eqId });
  return { update, eqId, eqVersao, select };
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
    const mock = chain({
      single: vi.fn().mockResolvedValue({ data: { quantidade_atual: 5, version: 1 }, error: null }),
    });
    const upd = stubUpdate([{ data: [{ id: "l1" }], error: null }]);
    mock.update = upd.update;
    (supabase.from as any).mockReturnValue(mock);

    await batchService.updateQuantity("l1", -5);

    const patch = upd.update.mock.calls[0][0];
    expect(patch.quantidade_atual).toBe(0);
    expect(patch.status).not.toBe("cancelado");
    expect(ENUM).toContain(patch.status);
  });

  it("updateQuantity recusa deixar o lote negativo", async () => {
    const mock = chain({
      single: vi.fn().mockResolvedValue({ data: { quantidade_atual: 2, version: 1 }, error: null }),
    });
    (supabase.from as any).mockReturnValue(mock);

    await expect(batchService.updateQuantity("l1", -3)).rejects.toThrow(/negativa/);
    expect(mock.update).not.toHaveBeenCalled();
  });

  it("getByProduct expõe esgotado como status derivado", async () => {
    const range = vi.fn().mockResolvedValue({
      data: [lote({ quantidade_atual: 0 }), lote({ id: "l2" })],
      error: null,
    });
    const mock = chain({ range });
    (supabase.from as any).mockReturnValue(mock);

    const lotes = await batchService.getByProduct("p1");

    expect(lotes[0].status).toBe("esgotado");
    expect(lotes[1].status).toBe("recebido");
    // Le a janela paginada inteira, nao so os 500 primeiros lotes do produto.
    expect(range).toHaveBeenCalledWith(0, 499);
    expect(mock.limit).not.toHaveBeenCalled();
  });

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

  it("getTrilha junta lot_movements e os ajustes do app, do mais novo para o mais antigo", async () => {
    const externos = [
      {
        id: "m1",
        movement_type: "transfer",
        quantity: null,
        to_location: "A-01",
        created_at: "2026-12-01T10:00:00Z",
      },
    ];
    const proprio = [
      {
        id: "s1",
        type: "saida",
        quantity: 4,
        to_location: "lote LOTE-1",
        created_at: "2026-12-02T10:00:00Z",
      },
    ];

    // lot_movements: select -> eq -> order -> order -> range (leitura paginada)
    const rangeExternos = vi.fn().mockResolvedValue({ data: externos, error: null });
    const chainExternos: any = {};
    chainExternos.select = vi.fn().mockReturnValue(chainExternos);
    chainExternos.eq = vi.fn().mockReturnValue(chainExternos);
    chainExternos.order = vi.fn().mockReturnValue(chainExternos);
    chainExternos.range = rangeExternos;

    const rangeProprios = vi.fn().mockResolvedValue({ data: proprio, error: null });
    const chainProprios: any = {};
    chainProprios.select = vi.fn().mockReturnValue(chainProprios);
    chainProprios.eq = vi.fn().mockReturnValue(chainProprios);
    chainProprios.order = vi.fn().mockReturnValue(chainProprios);
    chainProprios.range = rangeProprios;

    (supabase.from as any).mockImplementation((tabela: string) =>
      tabela === "lot_movements" ? chainExternos : chainProprios
    );

    const trilha = await batchService.getTrilha("LOTE-1", "l1");

    expect(supabase.from).toHaveBeenCalledWith("lot_movements");
    expect(supabase.from).toHaveBeenCalledWith("stock_movements");
    expect(chainProprios.eq).toHaveBeenCalledWith("from_location", "lotes.ajuste/l1");
    expect(trilha.map((m) => m.id)).toEqual(["s1", "m1"]);
    expect(trilha[0]).toMatchObject({ tipo: "saida", quantidade: 4 });
    // Historico do lote e lido inteiro: cortar em 100 escondia a origem do saldo.
    expect(rangeExternos).toHaveBeenCalledWith(0, 499);
    expect(rangeProprios).toHaveBeenCalledWith(0, 499);
  });

  it("updateQuantity registra a diferenca aplicada em stock_movements", async () => {
    const leitura = chain({
      single: vi.fn().mockResolvedValue({
        data: { quantidade_atual: 10, version: 3, status: "recebido" },
        error: null,
      }),
    });
    (supabase.from as any).mockReturnValueOnce(leitura);

    const stub = stubUpdate([
      { data: [{ id: "l1", produto_id: "p1", numero_lote: "LOTE-1" }], error: null },
    ]);
    const movInsert = vi.fn().mockResolvedValue({ error: null });
    (supabase.from as any).mockReturnValueOnce(stub).mockReturnValueOnce({ insert: movInsert });

    const ok = await batchService.updateQuantity("l1", -4);

    expect(ok).toBe(true);
    expect(movInsert).toHaveBeenCalledWith({
      type: "saida",
      product_id: "p1",
      quantity: 4,
      from_location: "lotes.ajuste/l1",
      to_location: "lote LOTE-1",
    });
  });
});
