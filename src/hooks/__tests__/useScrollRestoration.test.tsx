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

function App({ habilitado = true }: { habilitado?: boolean }) {
  useScrollRestoration(habilitado);
  return (
    <Routes>
      <Route path="/" element={<Tela nome="lista" />} />
      <Route path="/detalhe" element={<Tela nome="detalhe" />} />
    </Routes>
  );
}

/**
 * O render saiu do `beforeEach` para o teste poder escolher `habilitado`: o
 * parametro vem da versao do lote A e precisa de cobertura propria.
 */
function montar(habilitado = true) {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App habilitado={habilitado} />
    </MemoryRouter>
  );
}

function rolarPara(y: number) {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
}

beforeEach(() => {
  scrollTo.mockClear();
  sessionStorage.clear();
  Object.defineProperty(window, "scrollTo", { value: scrollTo, writable: true });
  Object.defineProperty(window, "scrollY", { value: 0, writable: true, configurable: true });
  // jsdom não implementa history.scrollRestoration; o navegador real sim.
  Object.defineProperty(window.history, "scrollRestoration", {
    value: "auto",
    writable: true,
    configurable: true,
  });
});

/** U-031: PUSH começa no topo; POP devolve a posição da entrada anterior. */
describe("useScrollRestoration", () => {
  it("vai ao topo ao abrir uma tela nova (PUSH)", () => {
    montar();
    scrollTo.mockClear();
    fireEvent.click(screen.getByTestId("ir-detalhe"));
    expect(screen.getByTestId("tela")).toHaveTextContent("detalhe");
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "auto" });
  });

  it("restaura a posição guardada no Voltar (POP)", () => {
    montar();
    rolarPara(540);

    fireEvent.click(screen.getByTestId("ir-detalhe"));
    scrollTo.mockClear();
    fireEvent.click(screen.getByTestId("voltar"));

    expect(screen.getByTestId("tela")).toHaveTextContent("lista");
    expect(scrollTo).toHaveBeenCalledWith({ top: 540, left: 0, behavior: "auto" });
  });

  it("assume o controle do scroll do navegador", () => {
    montar();
    expect(window.history.scrollRestoration).toBe("manual");
  });

  /** U-030: sem sessionStorage a posição morreria no recarregamento da aba. */
  it("persiste a posição no sessionStorage, com o prefixo scroll_pos:", () => {
    montar();
    rolarPara(320);

    fireEvent.click(screen.getByTestId("ir-detalhe"));

    const gravadas = Object.keys(sessionStorage).filter((c) => c.startsWith("scroll_pos:"));
    expect(gravadas.length).toBeGreaterThan(0);
    expect(Object.values(sessionStorage)).toContain("320");
  });

  it("com habilitado=false nao mexe no scroll nem no modo do navegador", () => {
    montar(false);
    scrollTo.mockClear();
    rolarPara(200);

    fireEvent.click(screen.getByTestId("ir-detalhe"));

    expect(screen.getByTestId("tela")).toHaveTextContent("detalhe");
    expect(scrollTo).not.toHaveBeenCalled();
    expect(window.history.scrollRestoration).toBe("auto");
    expect(Object.keys(sessionStorage).filter((c) => c.startsWith("scroll_pos:"))).toHaveLength(0);
  });
});
