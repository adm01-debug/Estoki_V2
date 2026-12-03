import { useRef } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { useRouteFocus } from "../useRouteFocus";

function Probe({ habilitado = true }: { habilitado?: boolean }) {
  const mainRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  useRouteFocus(mainRef, habilitado);
  return (
    <div>
      <button onClick={() => navigate("/estoque")}>ir</button>
      <main id="main-content" ref={mainRef} tabIndex={-1} data-testid="main">
        <Routes>
          <Route path="/" element={<span data-testid="tela">viewA</span>} />
          <Route path="/estoque" element={<span data-testid="tela">viewB</span>} />
        </Routes>
      </main>
    </div>
  );
}

/** U-086/U-160: trocar de rota tem de levar o foco para o conteúdo principal. */
describe("useRouteFocus", () => {
  it("não rouba o foco no primeiro render", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Probe />
      </MemoryRouter>
    );
    expect(document.activeElement).toBe(document.body);
  });

  it("foca o container na troca de rota", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Probe />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByText("ir"));
    expect(screen.getByTestId("tela")).toHaveTextContent("viewB");
    expect(document.activeElement).toBe(screen.getByTestId("main"));
  });

  it("respeita o flag de desabilitado (instância aninhada do layout)", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Probe habilitado={false} />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByText("ir"));
    expect(document.activeElement).not.toBe(screen.getByTestId("main"));
  });
});
