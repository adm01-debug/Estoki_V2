import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { beforeEach, describe, it, expect, vi } from "vitest";
import { useScrollRestoration } from "../useScrollRestoration";

const scrollTo = vi.fn();

function Tela({ nome }: { nome: string }) {
  const navigate = useNavigate();
  return (
    <div>
      <span data-testid="tela">{nome}</span>
      {/* Sem rótulo textual de propósito: o gate i18n varre texto PT em JSX. */}
      <button data-testid="ir-detalhe" onClick={() => navigate("/detalhe")} />
      <button data-testid="voltar" onClick={() => navigate(-1)} />
    </div>
  );
}

function App() {
  useScrollRestoration();
  return (
    <Routes>
      <Route path="/" element={<Tela nome="lista" />} />
      <Route path="/detalhe" element={<Tela nome="detalhe" />} />
    </Routes>
  );
}

beforeEach(() => {
  scrollTo.mockClear();
  Object.defineProperty(window, "scrollTo", { value: scrollTo, writable: true });
  Object.defineProperty(window, "scrollY", { value: 0, writable: true, configurable: true });
  // jsdom não implementa history.scrollRestoration; o navegador real sim.
  Object.defineProperty(window.history, "scrollRestoration", {
    value: "auto",
    writable: true,
    configurable: true,
  });
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>
  );
});

/** U-031: PUSH começa no topo; POP devolve a posição da entrada anterior. */
describe("useScrollRestoration", () => {
  it("vai ao topo ao abrir uma tela nova (PUSH)", () => {
    scrollTo.mockClear();
    fireEvent.click(screen.getByTestId("ir-detalhe"));
    expect(screen.getByTestId("tela")).toHaveTextContent("detalhe");
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "auto" });
  });

  it("restaura a posição guardada no Voltar (POP)", () => {
    Object.defineProperty(window, "scrollY", { value: 540, configurable: true });
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });

    fireEvent.click(screen.getByTestId("ir-detalhe"));
    scrollTo.mockClear();
    fireEvent.click(screen.getByTestId("voltar"));

    expect(screen.getByTestId("tela")).toHaveTextContent("lista");
    expect(scrollTo).toHaveBeenCalledWith({ top: 540, left: 0, behavior: "auto" });
  });

  it("assume o controle do scroll do navegador", () => {
    expect(window.history.scrollRestoration).toBe("manual");
  });
});
