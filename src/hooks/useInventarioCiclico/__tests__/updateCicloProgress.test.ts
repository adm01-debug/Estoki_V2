import { describe, it, expect, vi, beforeEach } from "vitest";
import { updateCicloProgress } from "../utils";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));
vi.mock("@/lib/erroPermissao", () => ({ exigirLinhaAfetada: vi.fn() }));

describe("updateCicloProgress (F460)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("usa as posicoes do escopo como total, nao a amostra ja contada", async () => {
    const updates: any[] = [];
    (supabase.from as any).mockImplementation((tabela: string) => {
      if (tabela === "inventario_ciclos") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: () => ({
                data: { zona_alvo: "A", porta_palete_alvo: null },
                error: null,
              }),
            }),
          }),
          update: (patch: any) => {
            updates.push(patch);
            return { eq: () => ({ select: () => ({ data: [{ id: "c1" }], error: null }) }) };
          },
        };
      }
      if (tabela === "inventario_contagens") {
<<<<<<< ours
        const contagens = {
          data: [
            { status: "concluido", recontagem_necessaria: false },
            { status: "concluido", recontagem_necessaria: true },
          ],
          error: null,
        };
        return { select: () => ({ eq: () => ({ limit: () => Promise.resolve(contagens) }) }) };
=======
        return {
          select: () => ({
            eq: () => ({
              data: [
                { status: "concluido", recontagem_necessaria: false },
                { status: "concluido", recontagem_necessaria: true },
              ],
              error: null,
            }),
          }),
        };
>>>>>>> theirs
      }
      // posicoes_estoque
      const filtro: any = {
        neq: () => filtro,
        eq: () => filtro,
        then: (ok: any) => ok({ count: 10, error: null }),
      };
      return { select: () => filtro };
    });

    await updateCicloProgress("c1");

    expect(updates).toHaveLength(1);
    // 2 contadas de 10 posicoes da zona A (nao 2 de 2 = 100%).
    expect(updates[0].total_posicoes).toBe(10);
    expect(updates[0].posicoes_contadas).toBe(2);
    expect(updates[0].acuracidade).toBe(50);
  });
});
