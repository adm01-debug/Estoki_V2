import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "@testing-library/jest-dom";
import { ABCProductList } from "../ABCProductList";
import type { ProdutoABC } from "@/features/analytics/hooks/useCurvaABC";

// E415: produto sem giro aparecia com "999 dias" de cobertura.
const produto = (dias_cobertura: number | null): ProdutoABC => ({
  id: "p1",
  sku: "CAN-1",
  nome: "Caneca",
  quantidade_estoque: 5,
  valor_unitario: 0,
  valor_total: 0,
  giro_mensal: dias_cobertura === null ? 0 : 5,
  dias_cobertura,
  classificacao_valor: "C",
  classificacao_giro: "C",
  classificacao_final: "C",
  percentual_valor: 0,
  percentual_acumulado: 0,
  posicao_recomendada: "Box",
});

describe("ABCProductList: cobertura (E415)", () => {
  it("sem giro diz Sem dado", () => {
    render(<ABCProductList produtos={[produto(null)]} />);
    expect(screen.getByText("Sem dado")).toBeInTheDocument();
    expect(screen.queryByText(/999 dias/)).not.toBeInTheDocument();
  });

  it("com giro mostra os dias", () => {
    render(<ABCProductList produtos={[produto(30)]} />);
    expect(screen.getByText("30 dias")).toBeInTheDocument();
  });
});
