import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { QualityStatus } from "../QualityStatus";

const TOKENS = /bg-(success|destructive|warning|info) text-\1-foreground/;

describe("F156: cor de status vem do token, com o par de texto correto", () => {
  it.each([
    ["approved", "Aprovado"],
    ["rejected", "Rejeitado"],
    ["pending", "Pendente"],
    ["conditional", "Condicional"],
  ] as const)("%s usa token semantico e nao cor fixa", (status, rotulo) => {
    const { container } = render(<QualityStatus status={status} />);
    const badge = container.firstElementChild as HTMLElement;

    expect(screen.getByText(rotulo)).toBeInTheDocument();
    // Cor fixa com text-white e o que reprovava contraste AA.
    expect(badge.className).not.toMatch(/bg-(green|red|yellow|orange)-500/);
    expect(badge.className).not.toContain("text-white");
    expect(badge.className).toMatch(TOKENS);
  });
});
