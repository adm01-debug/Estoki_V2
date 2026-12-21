import { beforeEach, describe, expect, it, vi } from "vitest";
import { shippingService } from "../shippingService";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } }, error: null }) },
    from: vi.fn(),
    rpc: vi.fn().mockResolvedValue({ error: null }),
  },
}));

/** chain que responde o `single()` com o status atual lido do banco. */
function romaneioAtual(status: string, updates: unknown[] = []) {
  return {
    select: () => ({
      eq: () => ({
        single: () => Promise.resolve({ data: { status }, error: null }),
        // atualizarStatus("em_transito") busca romaneio_itens com .not("lote_id","is",null)
        not: () => Promise.resolve({ data: [], error: null }),
      }),
    }),
    update: (payload: unknown) => {
      updates.push(payload);
      return {
        eq: () => ({
          select: () => ({ single: () => Promise.resolve({ data: { id: "rom-1" }, error: null }) }),
        }),
      };
    },
  };
}

describe("shippingService — transicoes de status (V12)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("recusa entregar de novo um romaneio ja entregue", async () => {
    (supabase.from as any).mockImplementation(() => romaneioAtual("entregue"));

    await expect(shippingService.atualizarStatus("rom-1", "em_transito")).rejects.toThrow(
      /não aceita mais mudança de status/
    );
  });

  it("recusa pular do cancelado para em transito", async () => {
    (supabase.from as any).mockImplementation(() => romaneioAtual("cancelado"));

    await expect(shippingService.atualizarStatus("rom-1", "entregue")).rejects.toThrow(
      /não aceita mais mudança de status/
    );
  });

  it("confirma a transicao permitida confirmado -> em_transito", async () => {
    const updates: any[] = [];
    (supabase.from as any).mockImplementation(() => romaneioAtual("confirmado", updates));

    await shippingService.atualizarStatus("rom-1", "em_transito");

    expect(updates[0]).toMatchObject({ status: "em_transito" });
    expect(updates[0].data_saida).toBeTypeOf("string");
  });

  it("recusa reabrir uma entrega encerrada como entregue", async () => {
    const chain: any = {
      select: () => chain,
      eq: () => chain,
      order: () => chain,
      limit: () => chain,
      maybeSingle: () =>
        Promise.resolve({ data: { id: "comp-1", status: "entregue" }, error: null }),
    };
    (supabase.from as any).mockImplementation(() => chain);

    await expect(shippingService.registrarEntrega("rom-1", "item-1", "pendente")).rejects.toThrow(
      /já foi encerrada e não muda mais/
    );
  });

  it("permite em_rota -> entregue e grava o comprovante", async () => {
    const atualizados: any[] = [];

    (supabase.from as any).mockImplementation((tabela: string) => {
      if (tabela !== "comprovantes_entrega") {
        return { update: () => ({ eq: () => Promise.resolve({ error: null }) }) };
      }
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        order: () => chain,
        limit: () => chain,
        maybeSingle: () =>
          Promise.resolve({ data: { id: "comp-1", status: "em_rota" }, error: null }),
        update: (payload: unknown) => {
          atualizados.push(payload);
          return { eq: () => Promise.resolve({ error: null }) };
        },
        then: (resolve: any) =>
          resolve({ data: [{ romaneio_item_id: "item-1", status: "entregue" }], error: null }),
      };
      return chain;
    });

    await shippingService.registrarEntrega("rom-1", "item-1", "entregue");

    expect(atualizados[0]).toMatchObject({ status: "entregue" });
  });
});
