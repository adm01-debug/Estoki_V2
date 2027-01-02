import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ linhas: [] as Record<string, unknown>[], select: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => {
  const consulta = {
    select: (...a: unknown[]) => {
      mocks.select(...a);
      return consulta;
    },
    eq: () => consulta,
    gte: () => consulta,
    not: () => consulta,
    order: () => consulta,
    range: async () => ({ data: mocks.linhas, error: null }),
  };
  return { supabase: { from: () => consulta } };
});
vi.mock("@/lib/edge/invoke", () => ({ invokeFn: vi.fn() }));

import { useDivergencias } from "../useDivergencias";

const lote = (parte: Record<string, unknown>) => ({
  id: String(parte.numero_lote),
  fornecedor: "Fornecedor A",
  quantidade_pedida: 100,
  data_recebimento: "2027-01-05",
  produtos: { nome: "Caneca" },
  ...parte,
});

const carregar = async (linhas: Record<string, unknown>[]) => {
  mocks.linhas = linhas;
  const { result } = renderHook(() => useDivergencias(30));
  await waitFor(() => expect(result.current.loading).toBe(false));
  return result.current;
};

describe("useDivergencias: compara a contagem, não o saldo", () => {
  beforeEach(() => vi.clearAllMocks());

  it("banco de antes: ignora a nota não conferida e mantém a divergência antiga", async () => {
    const r = await carregar([
      lote({ numero_lote: "NOTA", status: "recebido", quantidade_atual: 0 }),
      lote({ numero_lote: "ANTIGO", status: "divergencia", quantidade_atual: 94 }),
    ]);
    expect(r.divergencias.map((d) => [d.numero_lote, d.diferenca, d.tipo])).toEqual([
      ["ANTIGO", 6, "falta"],
    ]);
    expect(r.metricasFornecedor[0]).toMatchObject({ total_recebimentos: 1, total_divergencias: 1 });
  });

  it("banco novo: lote conferido e já consumido não vira falta", async () => {
    const r = await carregar([
      lote({
        numero_lote: "N1",
        status: "recebido",
        quantidade_atual: 0,
        quantidade_conferida: null,
      }),
      lote({
        numero_lote: "N2",
        status: "conferido",
        quantidade_atual: 5,
        quantidade_conferida: 100,
      }),
      lote({
        numero_lote: "N3",
        status: "divergencia",
        quantidade_atual: 0,
        quantidade_conferida: 94,
      }),
    ]);
    expect(r.divergencias.map((d) => [d.numero_lote, d.diferenca])).toEqual([["N3", 6]]);
    expect(r.metricasFornecedor[0].taxa_divergencia).toBe(50);
  });

  it("não pede a coluna pelo nome, para não derrubar a tela no banco de antes", async () => {
    await carregar([]);
    expect(String(mocks.select.mock.calls[0][0])).not.toContain("quantidade_conferida");
  });
});
