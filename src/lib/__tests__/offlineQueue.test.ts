import { describe, it, expect, beforeEach, vi } from "vitest";

const insert = vi.fn();
const update = vi.fn();
const rpc = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      insert: (...a: unknown[]) => insert(...a),
      update: (...a: unknown[]) => Object.assign(update(...a), { eq: () => update() }),
    }),
    rpc: (...a: unknown[]) => rpc(...a),
  },
}));

import {
  PENDING_OPS_KEY,
  contarOpsPendentes,
  enfileirarOp,
  listarOpsPendentes,
  sincronizarOpsPendentes,
} from "@/lib/offlineQueue";

describe("fila de operacoes offline", () => {
  beforeEach(() => {
    localStorage.clear();
    insert.mockReset();
    update.mockReset();
    rpc.mockReset();
  });

  it("enfileira e conta as operacoes pendentes", async () => {
    await enfileirarOp({ table: "produtos", type: "update", data: { id: "1", nome: "A" } });
    expect(contarOpsPendentes()).toBe(1);
    expect(listarOpsPendentes()[0]).toMatchObject({ table: "produtos", type: "update" });
  });

  it("remove a operacao quando o PostgREST confirma", async () => {
    insert.mockResolvedValue({ error: null });
    await enfileirarOp({ table: "lotes", type: "insert", data: { id: "x" } });

    expect(await sincronizarOpsPendentes()).toBe(0);
    expect(localStorage.getItem(PENDING_OPS_KEY)).toBe("[]");
  });

  it("mantem a operacao quando o PostgREST devolve erro sem lancar excecao", async () => {
    insert.mockResolvedValue({ error: { message: "violacao de RLS" } });
    await enfileirarOp({ table: "lotes", type: "insert", data: { id: "x" } });

    expect(await sincronizarOpsPendentes()).toBe(1);
    expect(contarOpsPendentes()).toBe(1);
  });

  it("reenvia movimentacao offline pela RPC correta", async () => {
    rpc.mockResolvedValue({ error: null });
    await enfileirarOp({
      table: "movimentacoes_offline",
      type: "insert",
      data: {
        kind: "registrar_movimentacao_produto",
        input: { produto_id: "p1", quantidade: 5, tipo: "entrada" },
      },
    });

    expect(await sincronizarOpsPendentes()).toBe(0);
    expect(rpc).toHaveBeenCalledWith(
      "registrar_movimentacao_produto",
      expect.objectContaining({ p_quantidade: 5 })
    );
  });

  it("dois envios ao mesmo tempo nao lancam a movimentacao em dobro", async () => {
    insert.mockResolvedValue({ error: null });
    await enfileirarOp({ table: "lotes", type: "insert", data: { id: "x" } });

    await Promise.all([sincronizarOpsPendentes(), sincronizarOpsPendentes()]);
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it("preserva o que entrou na fila durante o envio", async () => {
    insert.mockImplementationOnce(async () => {
      await enfileirarOp({ table: "lotes", type: "insert", data: { id: "novo" } });
      return { error: null };
    });
    await enfileirarOp({ table: "lotes", type: "insert", data: { id: "x" } });

    expect(await sincronizarOpsPendentes()).toBe(1);
    expect(listarOpsPendentes()[0].data.id).toBe("novo");
  });

  it("no envio automatico deixa operacao antiga ou de outro operador para envio manual", async () => {
    insert.mockResolvedValue({ error: null });
    localStorage.setItem(
      PENDING_OPS_KEY,
      JSON.stringify([
        { id: 1, createdAt: "2020-01-01T00:00:00Z", table: "lotes", type: "insert", data: {} },
        {
          id: 2,
          createdAt: new Date().toISOString(),
          table: "lotes",
          type: "insert",
          data: { input: { operador_id: "outro" } },
        },
      ])
    );

    expect(await sincronizarOpsPendentes({ maxIdadeMs: 60_000, operadorId: "eu" })).toBe(2);
    expect(insert).not.toHaveBeenCalled();
  });
});
