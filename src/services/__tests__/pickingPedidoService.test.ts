import { beforeEach, describe, expect, it, vi } from "vitest";
import { invokeFn } from "@/lib/edge/invoke";
import { itensParaSeparar, pickingPedidoService } from "../pickingPedidoService";

vi.mock("@/lib/edge/invoke", () => ({ invokeFn: vi.fn() }));

const RESPOSTA = {
  success: true,
  pedido: { id: "ped-1", codigo: "PED-1", status: "pendente" },
  estrategia: "FEFO",
  itens: [
    {
      produto_id: "prod-1",
      posicao_id: "pos-1",
      posicao_codigo: "PP1-E-1",
      zona: "ZONA-A",
      nivel: "1",
      box: null,
      secao: "E",
      lote_id: "lote-1",
      lote_numero: "L-1",
      validade: null,
      quantidade_separar: 5,
      estoque_posicao_id: "ep-1",
    },
  ],
  tarefas_criadas: 1,
  tarefas: [{ id: "t-1" }],
  faltantes: [{ produto_id: "prod-2", faltante: 3 }],
  completo: false,
};

describe("itensParaSeparar", () => {
  it("usa o que falta atender, soma o mesmo produto e ignora linha concluída ou sem produto", () => {
    expect(
      itensParaSeparar([
        { produto_id: "a", quantidade: 10, quantidade_atendida: 4 },
        { produto_id: "a", quantidade: 5, quantidade_atendida: null },
        { produto_id: "b", quantidade: 3, quantidade_atendida: 3 },
        { produto_id: null, quantidade: 9, quantidade_atendida: 0 },
      ])
    ).toEqual([{ productId: "a", quantity: 11 }]);
  });
});

describe("pickingPedidoService.gerarLista", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chama a edge generate-pick-list com o contrato e valida a resposta", async () => {
    vi.mocked(invokeFn).mockResolvedValue(RESPOSTA);
    const itens = [{ productId: "prod-1", quantity: 5 }];

    const r = await pickingPedidoService.gerarLista("ped-1", itens, "FEFO");

    expect(invokeFn).toHaveBeenCalledWith("generate-pick-list", {
      orderId: "ped-1",
      items: itens,
      strategy: "FEFO",
    });
    expect(r.tarefas_criadas).toBe(1);
    expect(r.faltantes).toEqual([{ produto_id: "prod-2", faltante: 3 }]);
  });

  it("propaga o erro da edge (ex.: 409 de lista já gerada)", async () => {
    vi.mocked(invokeFn).mockRejectedValue(new Error("já tem tarefa em aberto"));
    await expect(pickingPedidoService.gerarLista("ped-1", [], "FIFO")).rejects.toThrow(
      "já tem tarefa em aberto"
    );
  });

  it("rejeita resposta fora do contrato", async () => {
    vi.mocked(invokeFn).mockResolvedValue({ success: true });
    await expect(
      pickingPedidoService.gerarLista("ped-1", [{ productId: "p", quantity: 1 }], "FIFO")
    ).rejects.toThrow();
  });
});
