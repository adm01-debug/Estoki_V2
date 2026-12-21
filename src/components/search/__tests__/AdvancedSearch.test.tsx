import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SearchHighlight } from "../AdvancedSearch";

describe("SearchHighlight", () => {
  it("marca o trecho buscado, sem diferenciar maiuscula de minuscula", () => {
    const { container } = render(<SearchHighlight text="SKU: ABC-123" searchTerm="abc" />);
    const marcas = container.querySelectorAll("mark");
    expect(marcas).toHaveLength(1);
    expect(marcas[0].textContent).toBe("ABC");
  });

  it("nao estoura quando o registro nao tem o texto, e sim mostra vazio", () => {
    const { container } = render(
      <SearchHighlight text={null as unknown as string} searchTerm="abc" />
    );
    expect(container.textContent).toBe("");
  });

  it("nao marca nada com menos de 2 caracteres", () => {
    const { container } = render(<SearchHighlight text="ABC-123" searchTerm="a" />);
    expect(container.querySelectorAll("mark")).toHaveLength(0);
    expect(screen.getByText("ABC-123")).toBeInTheDocument();
  });

  it("trata caractere especial do termo como texto, nao como regex", () => {
    const { container } = render(<SearchHighlight text="LOTE-9 (2026)" searchTerm="(2026)" />);
    const marcas = container.querySelectorAll("mark");
    expect(marcas).toHaveLength(1);
    expect(marcas[0].textContent).toBe("(2026)");
  });
});
