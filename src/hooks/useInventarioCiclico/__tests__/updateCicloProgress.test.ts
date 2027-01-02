import { describe, it, expect, vi, beforeEach } from "vitest";
import { updateCicloProgress } from "../utils";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));
vi.mock("@/lib/erroPermissao", () => ({ exigirLinhaAfetada: vi.fn() }));

describe("updateCicloProgress (F460)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("usa o total guardado no ciclo, nao a amostra ja contada", async () => {
    const updates: any[] = [];
    (supabase.from as any).mockImplementation((tabela: string) => {
      if (tabela === "inventario_ciclos") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: () => ({
                data: { total_posicoes: 10 },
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
        const contagens = {
          data: [
            { status: "concluido", recontagem_necessaria: false },
            { status: "concluido", recontagem_necessaria: true },
          ],
          error: null,
        };
        return {
          select: () => ({
            eq: () => ({ order: () => ({ range: () => Promise.resolve(contagens) }) }),
          }),
        };
      }
      throw new Error(`tabela inesperada: ${tabela}`);
    });

    await updateCicloProgress("c1");

    expect(updates).toHaveLength(1);
    // 2 contadas de 10 (nao 2 de 2 = 100%).
    expect(updates[0].total_posicoes).toBe(10);
    expect(updates[0].posicoes_contadas).toBe(2);
    expect(updates[0].acuracidade).toBe(50);
  });

  const rodar = async (linhas: unknown[]) => {
    const updates: any[] = [];
    let colunas = "";
    (supabase.from as any).mockImplementation((tabela: string) =>
      tabela === "inventario_ciclos"
        ? {
            select: () => ({
              eq: () => ({ maybeSingle: () => ({ data: { total_posicoes: 10 }, error: null }) }),
            }),
            update: (patch: any) => {
              updates.push(patch);
              return { eq: () => ({ select: () => ({ data: [{ id: "c1" }], error: null }) }) };
            },
          }
        : {
            select: (c: string) => {
              colunas = c;
              return {
                eq: () => ({
                  order: () => ({ range: () => Promise.resolve({ data: linhas, error: null }) }),
                }),
              };
            },
          }
    );
    await updateCicloProgress("c1");
    return { patch: updates[0], colunas };
  };
  const real = { status: "concluido", recontagem_necessaria: false, lote: { eh_teste: false } };
  const prova = { status: "divergencia", recontagem_necessaria: true, lote: { eh_teste: true } };

  it("E314: lote de prova nao muda acuracidade nem divergencias, so o progresso", async () => {
    const { patch, colunas } = await rodar([real, prova]);
    expect(colunas).toContain("lote:lotes(eh_teste)");
    expect(patch.posicoes_contadas).toBe(2);
    expect(patch.divergencias_encontradas).toBe(0);
    expect(patch.acuracidade).toBe(100);
  });

  it("E314: ciclo so com lote de prova fica sem acuracidade; contagem sem lote conta", async () => {
    expect((await rodar([prova])).patch.acuracidade).toBeNull();
    const semLote = { status: "divergencia", recontagem_necessaria: true, lote: null };
    expect((await rodar([semLote, real])).patch.acuracidade).toBe(50);
  });
});
