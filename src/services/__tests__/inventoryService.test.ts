import { describe, it, expect, vi, beforeEach } from "vitest";
import { inventoryService } from "../inventoryService";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

vi.mock("@/utils/logger", () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

function cadeia(resultado: unknown) {
  const c: any = {};
  for (const m of ["select", "update", "in", "eq", "delete"]) c[m] = vi.fn().mockReturnValue(c);
  c.then = (ok: any, falha: any) => Promise.resolve(resultado).then(ok, falha);
  return c;
}

function montar({ status, saldos = null, erroUpdate = null, erroLog = null }: any) {
  const linhas = Object.entries(status).map(([id, valor]) => ({ id, status: valor }));
  const leitura = cadeia({ data: linhas, error: null });
  const saldo = cadeia({ data: saldos ?? [], error: null });
  const update = cadeia({ error: erroUpdate });
  const log = { insert: vi.fn().mockResolvedValue({ error: erroLog }) };

  let leu = false;
  (supabase.from as any).mockImplementation((tabela: string) => {
    if (tabela === "posicao_status_log") return log;
    if (tabela === "estoque_posicao") return saldo;
    if (!leu) {
      leu = true;
      return leitura;
    }
    return update;
  });
  return { linhas, leitura, saldo, update, log };
}

describe("inventoryService.updateStatus", () => {
  beforeEach(() => vi.clearAllMocks());

  it("grava status_anterior e o operador no log (F404)", async () => {
    const { log } = montar({ status: { p1: "livre", p2: "ocupado" } });

    await inventoryService.updateStatus(["p1", "p2"], "bloqueado", "inventario", "op-1");

    expect(log.insert).toHaveBeenCalledTimes(1);
    const linhas = log.insert.mock.calls[0][0];
    expect(linhas).toHaveLength(2);
    expect(linhas[0]).toMatchObject({
      posicao_id: "p1",
      status_anterior: "livre",
      status_novo: "bloqueado",
      operador_id: "op-1",
    });
    expect(linhas[1]).toMatchObject({ posicao_id: "p2", status_anterior: "ocupado" });
  });

  it("grava o log mesmo sem operador (operador_id nulo)", async () => {
    const { log } = montar({ status: { p1: "livre" } });

    await inventoryService.updateStatus(["p1"], "reservado");

    expect(log.insert).toHaveBeenCalledWith([
      expect.objectContaining({ posicao_id: "p1", operador_id: null, status_anterior: "livre" }),
    ]);
  });

  it("recusa liberar posicao que ainda tem saldo (E-141)", async () => {
    const { update, log } = montar({
      status: { p1: "ocupado", p2: "ocupado" },
      saldos: [
        { posicao_id: "p1", quantidade: 0 },
        { posicao_id: "p2", quantidade: 4 },
      ],
    });

    await expect(inventoryService.updateStatus(["p1", "p2"], "livre")).rejects.toThrow(
      /p2.*saldo|saldo.*p2/i
    );
    expect(update.update).not.toHaveBeenCalled();
    expect(log.insert).not.toHaveBeenCalled();
  });

  it("libera quando o saldo esta zerado (E-141)", async () => {
    const { update, log } = montar({
      status: { p1: "ocupado" },
      saldos: [{ posicao_id: "p1", quantidade: 0 }],
    });

    await inventoryService.updateStatus(["p1"], "livre");

    expect(update.update).toHaveBeenCalledTimes(1);
    expect(log.insert).toHaveBeenCalledTimes(1);
  });

  it("propaga falha do log em vez de engolir", async () => {
    montar({ status: { p1: "livre" }, erroLog: new Error("rls") });

    await expect(
      inventoryService.updateStatus(["p1"], "bloqueado", undefined, "op-1")
    ).rejects.toThrow(/rls/);
  });
});

describe("inventoryService.delete (E-144)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("recusa excluir posição com saldo", async () => {
    const saldo = cadeia({ data: [{ quantidade: 3 }], error: null });
    const del = cadeia({ error: null });
    (supabase.from as any).mockImplementation((tabela: string) =>
      tabela === "estoque_posicao" ? saldo : del
    );

    await expect(inventoryService.delete("p1")).rejects.toThrow(/saldo/i);
    expect(del.delete).not.toHaveBeenCalled();
  });

  it("exclui posição sem saldo", async () => {
    const saldo = cadeia({ data: [{ quantidade: 0 }], error: null });
    const del = cadeia({ error: null });
    (supabase.from as any).mockImplementation((tabela: string) =>
      tabela === "estoque_posicao" ? saldo : del
    );

    await inventoryService.delete("p1");

    expect(del.eq).toHaveBeenCalledWith("id", "p1");
  });
});
