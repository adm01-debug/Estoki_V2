import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DataTable, type Column } from "../DataTable";

const exportData = vi.fn();

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (chave: string, vars?: Record<string, unknown>) =>
      vars ? `${chave}(${String(vars.count)})` : chave,
  }),
}));

vi.mock("@/hooks/useExportData", () => ({
  useExportData: () => ({ exportData, isExporting: false }),
}));

interface Item {
  id: string;
  nome: string;
  [key: string]: unknown;
}

const dados: Item[] = [
  { id: "1", nome: "Alfa" },
  { id: "2", nome: "Beta" },
  { id: "3", nome: "Gama" },
];

const colunas: Column<Item>[] = [{ key: "nome", header: "Nome" }];

describe("DataTable — exportar selecionadas", () => {
  beforeEach(() => exportData.mockClear());

  it("nao mostra o botao quando nada esta marcado", () => {
    render(
      <DataTable
        data={dados}
        columns={colunas}
        exportable
        selectable
        selectedIds={new Set<string>()}
        onSelectionChange={() => {}}
      />
    );

    expect(screen.queryByTestId("exportar-selecionadas")).toBeNull();
  });

  it("exporta so as linhas marcadas, e nao a tabela inteira", async () => {
    render(
      <DataTable
        data={dados}
        columns={colunas}
        exportable
        selectable
        selectedIds={new Set(["2"])}
        onSelectionChange={() => {}}
      />
    );

    const botao = screen.getByTestId("exportar-selecionadas");
    expect(botao.textContent).toContain("exportSelected(1)");

    await userEvent.setup().click(botao);

    expect(exportData).toHaveBeenCalledTimes(1);
    const [linhasExportadas, formato] = exportData.mock.calls[0];
    expect(linhasExportadas).toEqual([{ id: "2", nome: "Beta" }]);
    expect(formato).toBe("csv");
  });
});
