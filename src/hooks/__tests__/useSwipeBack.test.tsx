import { render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { useSwipeBack } from "../useSwipeBack";

interface PontoToque {
  clientX: number;
  clientY: number;
}

function dispararToque(
  tipo: "touchstart" | "touchend",
  ponto: PontoToque,
  alvo: Element = document.body
) {
  const evento = new Event(tipo, { bubbles: true });
  Object.defineProperty(evento, "touches", { value: [ponto] });
  Object.defineProperty(evento, "changedTouches", { value: [ponto] });
  alvo.dispatchEvent(evento);
}

function Probe({ enabled = true, guard }: { enabled?: boolean; guard?: () => boolean }) {
  useSwipeBack(enabled, guard);
  const location = useLocation();
  return (
    <div>
      <span data-testid="path">{location.pathname}</span>
      <div data-no-swipe-back="" data-testid="lista">
        <span data-testid="item" />
      </div>
    </div>
  );
}

function setup(enabled = true, guard?: () => boolean) {
  render(
    <MemoryRouter initialEntries={["/estoque/abc123"]}>
      <Probe enabled={enabled} guard={guard} />
    </MemoryRouter>
  );
  return screen.getByTestId("path");
}

/** U-158/U-083: o gesto de borda volta, mas não pode roubar o swipe das listas. */
describe("useSwipeBack", () => {
  beforeEach(() => {
    window.history.replaceState(null, "");
  });

  it("volta ao arrastar da borda esquerda além do limiar", () => {
    const path = setup();
    dispararToque("touchstart", { clientX: 10, clientY: 200 });
    dispararToque("touchend", { clientX: 150, clientY: 210 });
    expect(path).toHaveTextContent("/estoque");
  });

  it("ignora o gesto que começa longe da borda", () => {
    const path = setup();
    dispararToque("touchstart", { clientX: 120, clientY: 200 });
    dispararToque("touchend", { clientX: 300, clientY: 205 });
    expect(path).toHaveTextContent("/estoque/abc123");
  });

  it("ignora arrasto curto ou muito vertical", () => {
    const path = setup();
    dispararToque("touchstart", { clientX: 5, clientY: 100 });
    dispararToque("touchend", { clientX: 60, clientY: 110 });
    expect(path).toHaveTextContent("/estoque/abc123");

    dispararToque("touchstart", { clientX: 5, clientY: 100 });
    dispararToque("touchend", { clientX: 200, clientY: 300 });
    expect(path).toHaveTextContent("/estoque/abc123");
  });

  it("não dispara quando o toque nasce dentro de [data-no-swipe-back]", () => {
    const path = setup();
    const item = screen.getByTestId("item");
    dispararToque("touchstart", { clientX: 10, clientY: 200 }, item);
    dispararToque("touchend", { clientX: 200, clientY: 205 }, item);
    expect(path).toHaveTextContent("/estoque/abc123");
  });

  it("não registra listener quando desabilitado", () => {
    const path = setup(false);
    dispararToque("touchstart", { clientX: 5, clientY: 100 });
    dispararToque("touchend", { clientX: 200, clientY: 105 });
    expect(path).toHaveTextContent("/estoque/abc123");
  });

  it("U-013: guard() true bloqueia o gesto", () => {
    const path = setup(true, () => true);
    dispararToque("touchstart", { clientX: 10, clientY: 200 });
    dispararToque("touchend", { clientX: 150, clientY: 210 });
    expect(path).toHaveTextContent("/estoque/abc123");
  });

  it("U-013: guard() false não bloqueia o gesto", () => {
    const path = setup(true, () => false);
    dispararToque("touchstart", { clientX: 10, clientY: 200 });
    dispararToque("touchend", { clientX: 150, clientY: 210 });
    expect(path).toHaveTextContent("/estoque");
  });
});
