import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  atualizarStatusPedido,
  criarPedido,
  listarPedidos,
  proximosStatus,
  totalDosItens,
} from "../comprasService";
import { supabase } from "@/integrations/supabase/client";
import { invokeFn } from "@/lib/edge/invoke";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));
vi.mock("@/lib/edge/invoke", () => ({ invokeFn: vi.fn() }));

describe("comprasService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("só deixa avançar o pedido pelo fluxo permitido", () => {
    expect(proximosStatus("draft")).toEqual(["sent", "cancelled"]);
    expect(proximosStatus("sent")).toEqual(["received", "cancelled"]);
    expect(proximosStatus("received")).toEqual([]);
    expect(proximosStatus("cancelled")).toEqual([]);
  });

  it("soma os itens com arredondamento de centavos", () => {
    expect(
      totalDosItens([
        { quantity: 3, unitPrice: 0.1 },
        { quantity: 2, unitPrice: 10.555 },
      ])
    ).toBe(21.41);
    expect(totalDosItens([])).toBe(0);
  });

  it("cria o pedido pela edge, sem mandar campo vazio", async () => {
    await criarPedido({
      supplierId: "forn-1",
      items: [{ sku: "A-1", quantity: 2, unitPrice: 5 }],
      expectedDelivery: "",
      notes: "   ",
    });
    expect(invokeFn).toHaveBeenCalledWith("create-purchase-order", {
      supplierId: "forn-1",
      items: [{ sku: "A-1", quantity: 2, unitPrice: 5 }],
      expectedDelivery: undefined,
      notes: undefined,
    });
  });

  it("lista os pedidos normalizando status e itens", async () => {
    // Leitura paginada: `.order("created_at").order("id").range(de, ate)`.
    const range = vi.fn().mockResolvedValue({
      data: [
        { id: "1", order_number: "PO-1", status: null, items: null, total: 0 },
        { id: "2", order_number: "PO-2", status: "sent", items: [{ quantity: 1 }], total: 9 },
      ],
      error: null,
    });
    vi.mocked(supabase.from).mockReturnValue({
      select: () => ({ order: () => ({ order: () => ({ range }) }) }),
    } as never);

    const pedidos = await listarPedidos();
    expect(pedidos[0]).toMatchObject({ status: "draft", items: [] });
    expect(pedidos[1]).toMatchObject({ status: "sent", items: [{ quantity: 1 }] });
    expect(range).toHaveBeenCalledWith(0, 499);
  });

  it("propaga erro do banco ao mudar o status", async () => {
    const select = vi.fn().mockResolvedValue({ data: null, error: new Error("rls") });
    const eq = vi.fn(() => ({ select }));
    vi.mocked(supabase.from).mockReturnValue({ update: () => ({ eq }) } as never);
    await expect(atualizarStatusPedido("1", "sent")).rejects.toThrow("rls");
    expect(eq).toHaveBeenCalledWith("id", "1");
  });

  it("recusa status quando nenhum pedido foi alterado (RLS ou pedido excluido)", async () => {
    const select = vi.fn().mockResolvedValue({ data: [], error: null });
    const eq = vi.fn(() => ({ select }));
    vi.mocked(supabase.from).mockReturnValue({ update: () => ({ eq }) } as never);

    await expect(atualizarStatusPedido("1", "sent")).rejects.toThrow(/nenhum pedido|permiss/i);
  });
});
