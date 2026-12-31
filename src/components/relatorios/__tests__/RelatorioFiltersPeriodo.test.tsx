import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RelatorioFilters } from "../RelatorioFilters";

vi.mock("@/components/ui/calendar", () => ({
  Calendar: ({ onSelect }: { onSelect: (d?: Date) => void }) => (
    <button onClick={() => onSelect(new Date(2026, 11, 20))}>dia 20</button>
  ),
}));

function abrir(inicio: Date, fim: Date) {
  const setDataInicio = vi.fn();
  const setDataFim = vi.fn();
  render(
    <RelatorioFilters
      searchTerm=""
      setSearchTerm={vi.fn()}
      tipoFiltro="todos"
      setTipoFiltro={vi.fn()}
      dataInicio={inicio}
      setDataInicio={setDataInicio}
      dataFim={fim}
      setDataFim={setDataFim}
      operadorFiltro="todos"
      setOperadorFiltro={vi.fn()}
      operadores={[]}
      metaDiaria={0}
      setMetaDiaria={vi.fn()}
    />
  );
  return { setDataInicio, setDataFim };
}
const DIA_20 = new Date(2026, 11, 20);

describe("RelatorioFilters — período", () => {
  it("início depois do fim leva o fim junto", () => {
    const m = abrir(new Date(2026, 11, 1), new Date(2026, 11, 10));
    fireEvent.click(screen.getByRole("button", { name: /Data Início/ }));
    fireEvent.click(screen.getByText("dia 20"));
    expect(m.setDataInicio).toHaveBeenCalledWith(DIA_20);
    expect(m.setDataFim).toHaveBeenCalledWith(DIA_20);
  });

  it("fim depois do início não mexe no início", () => {
    const m = abrir(new Date(2026, 11, 1), new Date(2026, 11, 10));
    fireEvent.click(screen.getByRole("button", { name: /Data Fim/ }));
    fireEvent.click(screen.getByText("dia 20"));
    expect(m.setDataFim).toHaveBeenCalledWith(DIA_20);
    expect(m.setDataInicio).not.toHaveBeenCalled();
  });
});
