import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AceiteDeCompras } from "../AceiteDeCompras";

describe("AceiteDeCompras", () => {
  it("triagem aberta a pedido de Compras mostra o recado", () => {
    render(
      <AceiteDeCompras triagem={{ aceite_de_compras: "aceita_com_desconto", data_fim: null }} />
    );
    expect(screen.getByRole("note")).toHaveTextContent(
      "triagemConclusao.aceite.aceita_com_desconto"
    );
  });

  it("sem pedido, ou já concluída, não mostra nada", () => {
    const { container, rerender } = render(<AceiteDeCompras triagem={{ data_fim: null }} />);
    expect(container).toBeEmptyDOMElement();
    rerender(
      <AceiteDeCompras triagem={{ aceite_de_compras: "aceita_como_veio", data_fim: "x" }} />
    );
    expect(container).toBeEmptyDOMElement();
  });
});
