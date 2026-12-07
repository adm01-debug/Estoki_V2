import { describe, it, expect, vi, beforeEach } from "vitest";

const invokeFn = vi.fn();
vi.mock("@/lib/edge/invoke", () => ({ invokeFn: (...a: unknown[]) => invokeFn(...a) }));

import { rotaColetaService } from "./rotaColetaService";

const RESPOSTA = {
  success: true,
  total_itens: 1,
  total_posicoes: 1,
  otimizacao: { algoritmo: "nn", distancia_base: 10, distancia_otimizada: 8, melhoria_pct: 20 },
  lista_separacao: [
    {
      sequencia: 1,
      posicao_id: "p1",
      posicao_codigo: "A-01",
      produto_id: "x",
      sku: "SKU",
      produto_nome: "Caneta",
      quantidade: 3,
      order_id: "o1",
    },
  ],
  sem_endereco: [],
};

describe("rotaColetaService.otimizar", () => {
  beforeEach(() => invokeFn.mockReset());

  it("chama picking-optimize com os pedidos e valida a resposta", async () => {
    invokeFn.mockResolvedValue(RESPOSTA);
    const r = await rotaColetaService.otimizar(["o1"]);
    expect(invokeFn).toHaveBeenCalledWith("picking-optimize", { order_ids: ["o1"] });
    expect(r.lista_separacao[0].posicao_codigo).toBe("A-01");
  });

  it("rejeita resposta fora do contrato", async () => {
    invokeFn.mockResolvedValue({ success: true });
    await expect(rotaColetaService.otimizar(["o1"])).rejects.toThrow();
  });
});
