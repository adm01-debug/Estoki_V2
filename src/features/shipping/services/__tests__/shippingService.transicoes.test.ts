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

type Extras = { version?: number; itens?: { id: string }[]; comprovantes?: any[] };

/** Devolve um `supabase.from` que responde por tabela: romaneio, itens e comprovantes. */
function mockSupabase(
  status: string,
  updates: unknown[] = [],
  extras: Extras = {}
): (tabela: string) => any {
  const { version = 1, itens = [], comprovantes = [] } = extras;

  const leitura = (dados: unknown) => {
    const chain: any = {
      select: () => chain,
      eq: () => chain,
      in: () => chain,
      order: () => chain,
      limit: () => chain,
      range: () => chain,
      not: () => chain,
      maybeSingle: () => Promise.resolve({ data: dados, error: null }),
      then: (resolve: any, rejeitar?: any) =>
        Promise.resolve({ data: dados, error: null }).then(resolve, rejeitar),
    };
    return chain;
  };

  return (tabela: string) => {
    if (tabela === "romaneio_itens") return leitura(itens);
    if (tabela === "comprovantes_entrega") return leitura(comprovantes);

    return {
      select: () => ({
        eq: () => {
          // romaneios: leitura de status (single) e o `.not(...)` de itens por lote.
          const aposEq: any = leitura([]);
          aposEq.single = () => Promise.resolve({ data: { status, version }, error: null });
          return aposEq;
        },
      }),
      update: (payload: unknown) => {
        updates.push(payload);
        return {
          eq: () => ({
            eq: () => ({
              select: () => Promise.resolve({ data: [{ id: "rom-1" }], error: null }),
            }),
          }),
        };
      },
    };
  };
}

describe("shippingService — transicoes de status (V12)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("recusa entregar de novo um romaneio ja entregue", async () => {
    (supabase.from as any).mockImplementation(mockSupabase("entregue"));

    await expect(shippingService.atualizarStatus("rom-1", "em_transito")).rejects.toThrow(
      /não aceita mais mudança de status/
    );
  });

  it("recusa pular do cancelado para em transito", async () => {
    (supabase.from as any).mockImplementation(mockSupabase("cancelado"));

    await expect(shippingService.atualizarStatus("rom-1", "entregue")).rejects.toThrow(
      /não aceita mais mudança de status/
    );
  });

  it("confirma a transicao permitida confirmado -> em_transito", async () => {
    const updates: any[] = [];
    (supabase.from as any).mockImplementation(mockSupabase("confirmado", updates));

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
      range: () => chain,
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
      if (tabela === "romaneios") {
        return {
          select: () => ({
            eq: () => ({
              single: () => Promise.resolve({ data: { status: "confirmado" }, error: null }),
            }),
          }),
          update: () => ({
            eq: () => ({
              select: () => Promise.resolve({ data: [{ id: "rom-1" }], error: null }),
            }),
          }),
        };
      }
      if (tabela !== "comprovantes_entrega") {
        return {
          // resolverItens le romaneio_itens/comprovantes de forma paginada.
          select: () => ({
            eq: () => ({
              order: () => ({ range: () => Promise.resolve({ data: [], error: null }) }),
            }),
          }),
          update: () => ({
            eq: () => ({
              select: () => Promise.resolve({ data: [{ id: "rom-1" }], error: null }),
            }),
          }),
        };
      }
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        order: () => chain,
        limit: () => chain,
        range: () => chain,
        maybeSingle: () =>
          Promise.resolve({ data: { id: "comp-1", status: "em_rota" }, error: null }),
        update: (payload: unknown) => {
          atualizados.push(payload);
          return {
            eq: () => ({
              select: () => Promise.resolve({ data: [{ id: "comp-1" }], error: null }),
            }),
          };
        },
        then: (resolve: any) =>
          resolve({ data: [{ romaneio_item_id: "item-1", status: "entregue" }], error: null }),
      };
      return chain;
    });

    await shippingService.registrarEntrega("rom-1", "item-1", "entregue");

    expect(atualizados[0]).toMatchObject({ status: "entregue" });
  });

  it("recusa finalizar como entregue com item sem entrega registrada (E-149)", async () => {
    const updates: any[] = [];
    (supabase.from as any).mockImplementation(
      mockSupabase("em_transito", updates, {
        itens: [{ id: "item-1" }, { id: "item-2" }],
        comprovantes: [{ romaneio_item_id: "item-1", status: "entregue" }],
      })
    );

    await expect(shippingService.atualizarStatus("rom-1", "entregue")).rejects.toThrow(
      /1 de 2 itens ainda estão sem entrega registrada/
    );
    expect(updates).toHaveLength(0);
  });

  it("usa version como lock otimista ao mudar o status (E-149)", async () => {
    const filtros: [string, unknown][] = [];
    const updates: any[] = [];

    (supabase.from as any).mockImplementation(() => {
      const cadeia: any = {
        select: () => cadeia,
        eq: () => cadeia,
        not: () => cadeia,
        order: () => cadeia,
        range: () => Promise.resolve({ data: [], error: null }),
        single: () => Promise.resolve({ data: { status: "confirmado", version: 7 }, error: null }),
        update: (payload: any) => {
          updates.push(payload);
          const filtro = {
            eq: (coluna: string, valor: unknown) => {
              filtros.push([coluna, valor]);
              return filtro;
            },
            select: () => Promise.resolve({ data: [{ id: "rom-1" }], error: null }),
          };
          return filtro;
        },
      };
      return cadeia;
    });

    await shippingService.atualizarStatus("rom-1", "em_transito");

    expect(updates[0]).toMatchObject({ status: "em_transito" });
    expect(filtros).toEqual([
      ["id", "rom-1"],
      ["version", 7],
    ]);
  });

  it("fecha o romaneio como entregue quando o ultimo item e registrado (E-149)", async () => {
    const updates: any[] = [];
    const atualizados: any[] = [];

    (supabase.from as any).mockImplementation((tabela: string) => {
      if (tabela === "romaneios") {
        const chain: any = {
          select: () => chain,
          eq: () => chain,
          order: () => chain,
          range: () => Promise.resolve({ data: [], error: null }),
          not: () => Promise.resolve({ data: [], error: null }),
          single: () =>
            Promise.resolve({ data: { status: "em_transito", version: 2 }, error: null }),
          update: (payload: any) => {
            updates.push(payload);
            // .eq() devolve a própria cadeia: sincronizarEntregasRealizadas fecha com um único eq.
            const depoisDoEq: any = {
              select: () => Promise.resolve({ data: [{ id: "rom-1" }], error: null }),
            };
            depoisDoEq.eq = () => depoisDoEq;
            return { eq: () => depoisDoEq };
          },
        };
        return chain;
      }
      if (tabela === "romaneio_itens") {
        const chain: any = {
          select: () => chain,
          eq: () => chain,
          order: () => chain,
          range: () => Promise.resolve({ data: [{ id: "item-1" }], error: null }),
        };
        return chain;
      }
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        order: () => chain,
        limit: () => chain,
        range: () => chain,
        maybeSingle: () =>
          Promise.resolve({ data: { id: "comp-1", status: "em_rota" }, error: null }),
        update: (payload: any) => {
          atualizados.push(payload);
          // 1 linha afetada: o update do comprovante agora confere o que foi gravado.
          return {
            eq: () => ({
              select: () => Promise.resolve({ data: [{ id: "comp-1" }], error: null }),
            }),
          };
        },
        then: (resolve: any) =>
          resolve({ data: [{ romaneio_item_id: "item-1", status: "entregue" }], error: null }),
      };
      return chain;
    });

    await shippingService.registrarEntrega("rom-1", "item-1", "entregue");

    expect(updates.map((u) => u.status).filter(Boolean)).toEqual(["entregue"]);
  });
});
