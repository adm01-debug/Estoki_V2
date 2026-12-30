import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PivotTable } from "../PivotTable";

const posicoes = [
  { id: "a", zona: "A", status: "ocupado" },
  { id: "b", zona: "A", status: "ocupado" },
  { id: "c", zona: "A", status: "livre" },
  { id: "d", zona: "B", status: "livre" },
];

describe("PivotTable", () => {
  it("conta as posicoes por zona e status e soma a linha", () => {
    render(
      <PivotTable
        data={posicoes}
        rowField="zona"
        colField="status"
        valueField="id"
        aggregation="count"
      />
    );

    const linhaA = screen.getByText("A").closest("tr");
    expect(linhaA).not.toBeNull();
    const celulas = Array.from(linhaA!.querySelectorAll("td")).map((td) => td.textContent);
    // A ordem das colunas segue a primeira aparicao nos dados: ocupado, depois livre.
    // Antes da correcao a contagem saia como "2.00"/"1.00"/"3.00".
    expect(celulas).toEqual(["A", "2", "1", "3"]);
  });

  it("usa os rotulos informados no lugar da chave tecnica", () => {
    render(
      <PivotTable
        data={posicoes}
        rowField="zona"
        colField="status"
        valueField="id"
        aggregation="count"
        rowLabel="Zona"
        colLabel="Status"
      />
    );

    expect(screen.getByRole("columnheader", { name: "Zona" })).toBeTruthy();
    expect(screen.queryByRole("columnheader", { name: "zona" })).toBeNull();
  });
});
