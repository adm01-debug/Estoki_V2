import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));
vi.mock("@/utils/logger", () => ({
  logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() },
}));

import { supabase } from "@/integrations/supabase/client";
import { shippingService } from "../shippingService";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("shippingService - linha afetada (E-110)", () => {
  it("recusa quando o comprovante some entre a leitura e a gravacao", async () => {
    (supabase.from as any).mockImplementation((tabela: string) => {
      if (tabela === "comprovantes_entrega") {
        const chain: any = {
          select: () => chain,
          eq: () => chain,
          order: () => chain,
          limit: () => chain,
          maybeSingle: () =>
            Promise.resolve({ data: { id: "comp-1", status: "em_rota" }, error: null }),
          update: () => ({
            eq: () => ({ select: () => Promise.resolve({ data: [], error: null }) }),
          }),
          then: (resolve: any) =>
            resolve({ data: [{ romaneio_item_id: "item-1", status: "entregue" }], error: null }),
        };
        return chain;
      }
      return {
        update: () => ({
          eq: () => ({ select: () => Promise.resolve({ data: [], error: null }) }),
        }),
      };
    });

    await expect(shippingService.registrarEntrega("rom-1", "item-1", "entregue")).rejects.toThrow(
      /registrar o comprovante de entrega/
    );
  });

  it("recusa remover item que ja nao existe no romaneio", async () => {
    (supabase.from as any).mockImplementation((tabela: string) => {
      if (tabela === "romaneios") {
        const chain: any = {
          select: () => chain,
          eq: () => chain,
          single: () =>
            Promise.resolve({
              data: { status: "rascunho", total_entregas: 1, total_volumes: 1, total_peso_kg: 1 },
              error: null,
            }),
          update: () => ({
            eq: () => ({ select: () => Promise.resolve({ data: [{ id: "rom-1" }], error: null }) }),
          }),
        };
        return chain;
      }
      if (tabela === "romaneio_itens") {
        const chain: any = {
          select: () => chain,
          eq: () => chain,
          single: () => Promise.resolve({ data: { quantidade: 1, peso_kg: 1 }, error: null }),
          delete: () => ({
            eq: () => ({
              eq: () => ({ select: () => Promise.resolve({ data: [], error: null }) }),
            }),
          }),
        };
        return chain;
      }
      return {};
    });

    await expect(shippingService.removerItemRomaneio("rom-1", "item-9")).rejects.toThrow(
      /remover o item do romaneio/
    );
  });

  it("recusa adicionar item quando os totais do romaneio nao sao gravados", async () => {
    (supabase.from as any).mockImplementation((tabela: string) => {
      if (tabela === "romaneios") {
        const chain: any = {
          select: () => chain,
          eq: () => chain,
          single: () =>
            Promise.resolve({
              data: { status: "rascunho", total_entregas: 0, total_volumes: 0, total_peso_kg: 0 },
              error: null,
            }),
          update: () => ({
            eq: () => ({ select: () => Promise.resolve({ data: [], error: null }) }),
          }),
        };
        return chain;
      }
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        insert: () => chain,
        single: () => Promise.resolve({ data: { id: "item-novo" }, error: null }),
        then: (resolve: any) => resolve({ data: null, error: null, count: 0 }),
      };
      return chain;
    });

    await expect(
      shippingService.adicionarItemRomaneio("rom-1", {
        cliente: "Cliente",
        endereco_entrega: "Rua 1",
        quantidade: 1,
        peso_kg: 1,
      } as any)
    ).rejects.toThrow(/atualizar os totais do romaneio/);
  });
});
