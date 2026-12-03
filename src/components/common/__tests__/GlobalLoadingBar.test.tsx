import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { GlobalLoadingBar } from "../GlobalLoadingBar";

const buscas = { fetching: 0, mutating: 0 };

vi.mock("@tanstack/react-query", () => ({
  useIsFetching: () => buscas.fetching,
  useIsMutating: () => buscas.mutating,
}));

function Palco() {
  const navigate = useNavigate();
  return (
    <>
      <GlobalLoadingBar />
      <button data-testid="navegar" onClick={() => navigate("/outra")} />
      <Routes>
        <Route path="/" element={<span data-testid="tela">a</span>} />
        <Route path="/outra" element={<span data-testid="tela">b</span>} />
      </Routes>
    </>
  );
}

function montar() {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Palco />
    </MemoryRouter>
  );
}

beforeEach(() => {
  buscas.fetching = 0;
  buscas.mutating = 0;
});

/**
 * U-061/U-062: a barra distingue navegação (primary) de refetch de dados
 * (muted) e não existe quando nada está em voo.
 */
describe("GlobalLoadingBar", () => {
  it("fica fora do DOM quando não há busca nem navegação", () => {
    montar();
    expect(screen.queryByTestId("barra-carregamento")).toBeNull();
  });

  it("usa o tom discreto quando só há refetch de dados", () => {
    buscas.fetching = 1;
    montar();
    const barra = screen.getByTestId("barra-carregamento");
    expect(barra.className).toContain("muted-foreground");
    expect(barra.className).not.toContain("via-primary");
  });

  it("usa o tom primary quando a rota muda", () => {
    montar();
    fireEvent.click(screen.getByTestId("navegar"));
    expect(screen.getByTestId("tela")).toHaveTextContent("b");
    const barra = screen.getByTestId("barra-carregamento");
    expect(barra.className).toContain("via-primary");
  });
});
