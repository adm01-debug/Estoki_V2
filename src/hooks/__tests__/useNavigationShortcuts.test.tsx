import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { ATALHOS_NAVEGACAO, useNavigationShortcuts } from "../useNavigationShortcuts";

function Probe() {
  useNavigationShortcuts();
  const location = useLocation();
  return (
    <div>
      <span data-testid="path">{location.pathname}</span>
      <input data-testid="campo-texto" />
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
 * E-176 + U-042: a navegacao global migrou do hook fixo para dados + hook
 * generico. O contrato herdado continua valendo: nao sequestrar a digitacao e
 * nao aceitar combinacao errada.
 * U-041 (lote E): o modificador e Alt. Os casos abaixo vieram do teste
 * homonimo do lote E (`useKeyboardShortcuts.test.tsx`, apagado junto com o
 * hook fixo), reescritos para esta API.
 */
describe("useNavigationShortcuts", () => {
  it("navega com Alt+H quando o foco esta fora de campos", () => {
    const path = setup();
    fireEvent.keyDown(window, { key: "h", altKey: true });
    expect(path).toHaveTextContent("/");
  });

  it("nao captura mais Ctrl+letra nem Cmd+letra, que pertencem ao navegador", () => {
    const path = setup();
    fireEvent.keyDown(window, { key: "r", ctrlKey: true });
    fireEvent.keyDown(window, { key: "t", ctrlKey: true });
    fireEvent.keyDown(window, { key: "f", ctrlKey: true });
    fireEvent.keyDown(window, { key: "h", metaKey: true });
    expect(path).toHaveTextContent("/estoque");
  });

  it("nao dispara enquanto o usuario digita em input", () => {
    const path = setup();
    const input = screen.getByTestId("campo-texto");
    input.focus();
    fireEvent.keyDown(input, { key: "r", altKey: true });
    expect(path).toHaveTextContent("/estoque");
  });

  it("nao dispara dentro de area com role=textbox", () => {
    const path = setup();
    fireEvent.keyDown(screen.getByTestId("caixa-rica"), { key: "d", altKey: true });
    expect(path).toHaveTextContent("/estoque");
  });

  it("abre o scanner com Alt+S, e nao com S sozinho", () => {
    const path = setup();
    fireEvent.keyDown(window, { key: "s" });
    expect(path).toHaveTextContent("/estoque");

    fireEvent.keyDown(window, { key: "s", altKey: true });
    expect(path).toHaveTextContent("/scanner");
  });

  it("casa pelo codigo fisico quando o layout muda a tecla com Alt", () => {
    const path = setup();
    fireEvent.keyDown(window, { key: "∂", code: "KeyD", altKey: true });
    expect(path).toHaveTextContent("/dashboard");
  });

  it("Alt+F emite o evento de busca global em vez de navegar", () => {
    const path = setup();
    const ouvinte = vi.fn();
    window.addEventListener("open-global-search", ouvinte);
    fireEvent.keyDown(window, { key: "f", altKey: true });
    window.removeEventListener("open-global-search", ouvinte);

    expect(ouvinte).toHaveBeenCalledTimes(1);
    expect(path).toHaveTextContent("/estoque");
  });

  /** U-044: Alt+seta, Alt+/ e o gesto de voltar precisam estar na lista exibida. */
  it("lista Alt+seta esquerda, Alt+/ e o gesto de voltar como documentacao", () => {
    const documentados = ATALHOS_NAVEGACAO.filter((a) => a.apenasDocumentacao);
    expect(documentados.map((a) => a.key)).toEqual(["ArrowLeft", "/", "swipe-direita"]);
    expect(ATALHOS_NAVEGACAO.some((a) => a.categoria === "gestos")).toBe(true);
  });

  /** U-044: atalho apenas documentado nao pode ter listener nem acao. */
  it("atalho apenas documentado nao navega", () => {
    const path = setup();
    fireEvent.keyDown(window, { key: "ArrowLeft", altKey: true });
    expect(path).toHaveTextContent("/estoque");
  });
});
