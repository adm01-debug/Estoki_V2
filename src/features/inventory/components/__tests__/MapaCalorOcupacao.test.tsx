import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { MapaCalorOcupacao } from "../MapaCalorOcupacao";
import type { PosicaoEstoque } from "../../types";

function posicao(over: Partial<PosicaoEstoque>): PosicaoEstoque {
  return {
    id: over.codigo ?? "p",
    codigo: "P-1",
    tipo: "box",
    status: "livre",
    ...over,
  } as PosicaoEstoque;
}

describe("MapaCalorOcupacao", () => {
  it("mede a ocupacao das zonas reais, nao porcentagens fixas", () => {
    render(
      <MapaCalorOcupacao
        posicoes={[
          posicao({ codigo: "A1", zona: "ZONA A", status: "ocupado" }),
          posicao({ codigo: "A2", zona: "ZONA A", status: "livre" }),
          posicao({ codigo: "B1", zona: "ZONA B", status: "livre" }),
          posicao({ codigo: "B2", zona: "ZONA B", status: "livre" }),
        ]}
      />
    );

    // ZONA A: 1 de 2 = 50%; a antiga versao fixa mostrava 92% para "ZONA A (Gravacao)".
    expect(screen.getByText(/ZONA A · 1\/2/)).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText(/ZONA B · 0\/2/)).toBeInTheDocument();
    expect(screen.queryByText("92%")).not.toBeInTheDocument();
  });

  it("sugere redirecionar da zona critica para a mais livre", () => {
    render(
      <MapaCalorOcupacao
        posicoes={[
          posicao({ codigo: "A1", zona: "GRAVACAO", status: "ocupado" }),
          posicao({ codigo: "A2", zona: "GRAVACAO", status: "ocupado" }),
          posicao({ codigo: "B1", zona: "SECO", status: "livre" }),
          posicao({ codigo: "B2", zona: "SECO", status: "livre" }),
        ]}
      />
    );

    // O texto da sugestao e montado em varios nos; o corpo inteiro prova o alvo calculado.
    const texto = document.body.textContent ?? "";
    expect(texto).toContain("Sugestão:");
    expect(texto).toContain("GRAVACAO");
    expect(texto).toContain("SECO");
  });

  it("sem posicoes cadastradas, diz que nao ha o que medir", () => {
    render(<MapaCalorOcupacao posicoes={[]} />);
    expect(screen.getByText(/Sem posições cadastradas/)).toBeInTheDocument();
  });
});
