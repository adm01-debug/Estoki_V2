import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  FONTE_PEDIDO_PARADO,
  horasValidas,
  pedidoIdDoAlerta,
  verificarPedidosParados,
} from "../pedidosParadosService";
import { invokeFn } from "@/lib/edge/invoke";

vi.mock("@/lib/edge/invoke", () => ({ invokeFn: vi.fn() }));

describe("pedidosParadosService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chama a edge alert-pending-orders com o limite e devolve a resposta validada", async () => {
    const resposta = {
      success: true,
      function: "alert-pending-orders",
      horas_limite: 48,
      pedidos_parados: 3,
      alertas_criados: 2,
      ja_alertados: 1,
    };
    vi.mocked(invokeFn).mockResolvedValue(resposta);

    const r = await verificarPedidosParados(48);

    expect(invokeFn).toHaveBeenCalledWith("alert-pending-orders", { hours_threshold: 48 });
    expect(r).toMatchObject({ pedidos_parados: 3, alertas_criados: 2, ja_alertados: 1 });
  });

  it("usa 24h quando o limite não é informado", async () => {
    vi.mocked(invokeFn).mockResolvedValue({
      success: true,
      horas_limite: 24,
      pedidos_parados: 0,
      alertas_criados: 0,
      ja_alertados: 0,
    });
    await verificarPedidosParados();
    expect(invokeFn).toHaveBeenCalledWith("alert-pending-orders", { hours_threshold: 24 });
  });

  it("falha quando a resposta não tem o formato esperado (edge antiga/errada)", async () => {
    vi.mocked(invokeFn).mockResolvedValue({ success: true, alertas_criados: 1 });
    await expect(verificarPedidosParados(24)).rejects.toThrow();
  });

  it("propaga o erro da edge", async () => {
    vi.mocked(invokeFn).mockRejectedValue(new Error("sem permissão"));
    await expect(verificarPedidosParados(24)).rejects.toThrow("sem permissão");
  });

  it("valida o limite 1..720 inteiro", () => {
    expect(horasValidas(1)).toBe(true);
    expect(horasValidas(720)).toBe(true);
    expect(horasValidas(0)).toBe(false);
    expect(horasValidas(721)).toBe(false);
    expect(horasValidas(1.5)).toBe(false);
    expect(horasValidas(Number.NaN)).toBe(false);
  });

  it("só reconhece pedido_id em alerta gerado pela regra de pedido parado", () => {
    expect(pedidoIdDoAlerta({ fonte: FONTE_PEDIDO_PARADO, pedido_id: "p-1" })).toBe("p-1");
    expect(pedidoIdDoAlerta({ fonte: "stock-alert", pedido_id: "p-1" })).toBeNull();
    expect(pedidoIdDoAlerta({ fonte: FONTE_PEDIDO_PARADO })).toBeNull();
    expect(pedidoIdDoAlerta(undefined)).toBeNull();
  });
});
