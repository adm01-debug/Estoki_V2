import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { rotaPai, temHistoricoAnterior, useBackNavigation } from "../useBackNavigation";

function Probe() {
  const voltar = useBackNavigation();
  const location = useLocation();
  return (
    <div>
      <span data-testid="path">{location.pathname}</span>
      <button onClick={voltar}>back</button>
    </div>
  );
}

function setup(entradas: string[], indice?: number) {
  render(
    <MemoryRouter initialEntries={entradas} initialIndex={indice}>
      <Probe />
    </MemoryRouter>
  );
  return screen.getByTestId("path");
}

/** U-020: o voltar precisa de uma decisão só, e ela tem de olhar o histórico antes de -1. */
describe("useBackNavigation", () => {
  beforeEach(() => {
    window.history.replaceState(null, "");
  });

  it("sobe para a rota pai quando não há entrada anterior no histórico", () => {
    const path = setup(["/estoque/abc123"]);
    fireEvent.click(screen.getByText("back"));
    expect(path).toHaveTextContent("/estoque");
  });

  it("cai no dashboard quando já está no primeiro nível e sem histórico", () => {
    const path = setup(["/estoque"]);
    fireEvent.click(screen.getByText("back"));
    expect(path).toHaveTextContent("/dashboard");
  });

  it("usa o histórico quando existe entrada anterior", () => {
    window.history.replaceState({ idx: 1 }, "");
    const path = setup(["/estoque", "/estoque/abc123"], 1);
    fireEvent.click(screen.getByText("back"));
    expect(path).toHaveTextContent("/estoque");
  });

  it("temHistoricoAnterior só aceita idx maior que zero", () => {
    window.history.replaceState({ idx: 0 }, "");
    expect(temHistoricoAnterior()).toBe(false);
    window.history.replaceState({ idx: 2 }, "");
    expect(temHistoricoAnterior()).toBe(true);
  });

  it("rotaPai respeita o fallback informado", () => {
    expect(rotaPai("/picking", "/")).toBe("/");
    expect(rotaPai("/picking/onda/9")).toBe("/picking/onda");
  });
});
