import { describe, expect, it } from "vitest";
import type { PosicaoEstoque } from "@/types/inventory";
import { selecionarPosicoesLivres } from "../lib/sugestaoPosicoes";

function posicao(codigo: string, status: PosicaoEstoque["status"]): PosicaoEstoque {
  return {
    id: codigo,
    codigo,
    tipo: "picking",
    status,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
}

describe("selecionarPosicoesLivres", () => {
  it("devolve só posições livres, em ordem de código natural", () => {
    const r = selecionarPosicoesLivres([
      posicao("A-10", "livre"),
      posicao("A-2", "ocupado"),
      posicao("A-9", "livre"),
      posicao("B-1", "bloqueado"),
      posicao("A-1", "livre"),
    ]);
    expect(r.map((p) => p.codigo)).toEqual(["A-1", "A-9", "A-10"]);
  });

  it("respeita o limite pedido", () => {
    const r = selecionarPosicoesLivres(
      [posicao("A-1", "livre"), posicao("A-2", "livre"), posicao("A-3", "livre")],
      2
    );
    expect(r).toHaveLength(2);
  });

  it("sem posição livre devolve lista vazia (a tela avisa em vez de inventar sugestão)", () => {
    expect(selecionarPosicoesLivres([posicao("A-1", "reservado")])).toEqual([]);
    expect(selecionarPosicoesLivres([], 3)).toEqual([]);
  });
});
