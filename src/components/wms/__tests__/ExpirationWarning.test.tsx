import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ExpirationWarning } from "../ExpirationWarning";

function emDias(dias: number) {
  // Sem mexer na hora: o componente arredonda com Math.ceil sobre a diferenca em ms,
  // entao o deslocamento precisa ser de dias exatos a partir de agora.
  return new Date(Date.now() + dias * 24 * 60 * 60 * 1000);
}

describe("ExpirationWarning", () => {
  it("marca lote ja vencido com os dias passados", () => {
    render(<ExpirationWarning expirationDate={emDias(-3)} />);
    const badge = screen.getByTitle("Vencido");
    expect(badge.textContent).toContain("3d");
  });

  it("marca lote proximo do vencimento como critico ate 7 dias", () => {
    render(<ExpirationWarning expirationDate={emDias(5)} />);
    expect(screen.getByTitle("Crítico")).toBeInTheDocument();
  });

  it("marca de 8 a 30 dias como atencao", () => {
    render(<ExpirationWarning expirationDate={emDias(20)} />);
    expect(screen.getByTitle("Atenção")).toBeInTheDocument();
  });

  it("acima de 30 dias fica OK", () => {
    render(<ExpirationWarning expirationDate={emDias(90)} showDays={false} />);
    expect(screen.getByText("OK")).toBeInTheDocument();
  });
});
