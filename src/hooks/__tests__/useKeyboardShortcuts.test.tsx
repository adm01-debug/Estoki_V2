import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { useKeyboardShortcuts } from "../useKeyboardShortcuts";

function Probe() {
  useKeyboardShortcuts();
  const location = useLocation();
  return (
    <div>
      <span data-testid="path">{location.pathname}</span>
      <input aria-label="campo de texto" />
      <div role="textbox" tabIndex={0} data-testid="caixa-rica" />
    </div>
  );
}

function setup(initial = "/estoque") {
  render(
    <MemoryRouter initialEntries={[initial]}>
      <Probe />
    </MemoryRouter>
  );
  return screen.getByTestId("path");
}

/**
 * E-176: atalhos globais não podem sequestrar a digitação nem exigir combinações erradas.
 * U-041: a família Ctrl+letra roubava Ctrl+R/Ctrl+F/Ctrl+T do navegador — agora é Alt+letra.
 */
describe("useKeyboardShortcuts", () => {
  it("navega com Alt+H quando o foco está fora de campos", () => {
    const path = setup();
    fireEvent.keyDown(document.body, { key: "h", altKey: true });
    expect(path).toHaveTextContent("/");
  });

  it("não captura mais Ctrl+letra, que pertence ao navegador", () => {
    const path = setup();
    fireEvent.keyDown(document.body, { key: "r", ctrlKey: true });
    fireEvent.keyDown(document.body, { key: "t", ctrlKey: true });
    fireEvent.keyDown(document.body, { key: "f", ctrlKey: true });
    expect(path).toHaveTextContent("/estoque");
  });

  it("não dispara enquanto o usuário digita em input", () => {
    const path = setup();
    const input = screen.getByLabelText("campo de texto");
    input.focus();
    fireEvent.keyDown(input, { key: "r", altKey: true });
    expect(path).toHaveTextContent("/estoque");
  });

  it("não dispara dentro de área com role=textbox", () => {
    const path = setup();
    fireEvent.keyDown(screen.getByTestId("caixa-rica"), { key: "d", altKey: true });
    expect(path).toHaveTextContent("/estoque");
  });

  it("abre o scanner com Alt+S", () => {
    const path = setup();
    fireEvent.keyDown(document.body, { key: "s" });
    expect(path).toHaveTextContent("/estoque");

    fireEvent.keyDown(document.body, { key: "s", altKey: true });
    expect(path).toHaveTextContent("/scanner");
  });

  it("casa pelo código físico quando o layout muda a tecla com Alt", () => {
    const path = setup();
    fireEvent.keyDown(document.body, { key: "∂", code: "KeyD", altKey: true });
    expect(path).toHaveTextContent("/dashboard");
  });
});
