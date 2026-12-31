import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TriagemProgresso } from "../TriagemProgresso";

describe("TriagemProgresso", () => {
  it("aparece com as quantidades gravadas", () => {
    render(<TriagemProgresso aprovada={30} recebida={40} />);
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it.each([
    [null, 40],
    [0, 0],
    [3, null],
  ])("não inventa barra sem as duas quantidades (%s de %s)", (aprovada, recebida) => {
    render(<TriagemProgresso aprovada={aprovada} recebida={recebida} />);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});
