import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import { MobileMenuDrawer } from "../MobileMenuDrawer";

function setup(aberto: boolean) {
  const onFechar = vi.fn();
  render(
    <MobileMenuDrawer aberto={aberto} onFechar={onFechar}>
      <button>primeiro</button>
      <button>ultimo</button>
    </MobileMenuDrawer>
  );
  return onFechar;
}

/** U-084: a gaveta do mobile tem de se anunciar como diálogo e fechar no Escape. */
describe("MobileMenuDrawer", () => {
  it("não renderiza nada quando fechada", () => {
    setup(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("é um diálogo modal e recebe o foco ao abrir", () => {
    setup(true);
    const dialogo = screen.getByRole("dialog");
    expect(dialogo).toHaveAttribute("aria-modal", "true");
    expect(document.activeElement).toBe(screen.getByText("primeiro"));
  });

  it("fecha no Escape", () => {
    const onFechar = setup(true);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onFechar).toHaveBeenCalledTimes(1);
  });

  it("prende o Tab no último elemento", () => {
    setup(true);
    const ultimo = screen.getByText("ultimo");
    ultimo.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByText("primeiro"));
  });
});
