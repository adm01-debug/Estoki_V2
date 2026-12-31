import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { DataImporter } from "../DataImporter";

const gerarModelo = vi.hoisted(() => vi.fn(() => Promise.resolve()));
vi.mock("@/lib/excelImporter", () => ({ generateExcelTemplate: gerarModelo }));

const schema = z.object({ sku: z.string().min(1) });
const onImport = vi.fn();

async function abrirComArquivo() {
  const usuario = userEvent.setup();
  render(
    <DataImporter
      schema={schema}
      onImport={onImport}
      entityName="itens"
      modelo={{ arquivo: "itens", colunas: ["sku"], exemplo: { sku: "SKU-001" } }}
      trigger={<button>open</button>}
    />
  );
  await usuario.click(screen.getByText("open"));
  const campo = document.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(campo, {
    target: { files: [new File(["sku,obs\nCAN,a\n,b\nCOPO,c\n"], "x.csv", { type: "text/csv" })] },
  });
  await screen.findByText("CAN");
  return usuario;
}

beforeEach(() => vi.clearAllMocks());

describe("DataImporter", () => {
  it("mostra a prévia e entrega a linha certa de cada registro", async () => {
    onImport.mockResolvedValue(undefined);
    const usuario = await abrirComArquivo();
    expect(screen.getByText("COPO")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: /Importar 2/ }));
    expect(onImport).toHaveBeenCalledWith([{ sku: "CAN" }, { sku: "COPO" }], [2, 4]);
  });

  it("linha recusada na gravação aparece na tela e não dá para importar de novo", async () => {
    onImport.mockResolvedValue({
      mensagem: "1 recusado",
      erros: [{ row: 4, message: "sem saldo" }],
    });
    const usuario = await abrirComArquivo();
    await usuario.click(screen.getByRole("button", { name: /Importar 2/ }));
    expect(await screen.findByText("sem saldo")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Importar \d/ })).not.toBeInTheDocument();
  });

  it("baixa o modelo Excel", async () => {
    const usuario = await abrirComArquivo();
    await usuario.click(screen.getByRole("button", { name: /modelo/i }));
    expect(gerarModelo).toHaveBeenCalledWith(["sku"], "itens", [{ sku: "SKU-001" }]);
  });
});
