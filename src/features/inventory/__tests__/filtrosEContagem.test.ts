import { describe, expect, it } from "vitest";
import type { PosicaoEstoque } from "@/types/inventory";
import { doFiltroSalvo, paraSalvar } from "../lib/filtrosEstoque";
import { linhasDeContagem } from "../lib/planilhaContagem";

const RUAS = ["A", "B"];
const NIVEIS = ["1", "2"];

describe("filtros salvos do estoque", () => {
  it("guarda 'todas as ruas' sem congelar a lista e devolve as ruas de hoje", () => {
    const salvo = paraSalvar(
      { status: ["ocupado"], ruas: RUAS, niveis: ["1"], search: "x" },
      RUAS,
      NIVEIS
    );
    expect(salvo).toEqual({ status: ["ocupado"], ruas: [], niveis: ["1"], search: "x" });
    expect(doFiltroSalvo(salvo, ["A", "B", "C"], NIVEIS)).toEqual({
      status: ["ocupado"],
      ruas: ["A", "B", "C"],
      niveis: ["1"],
      search: "x",
    });
  });

  it("descarta rua que não existe mais e filtro sem formato conhecido", () => {
    expect(doFiltroSalvo({ ruas: ["Z"], status: "tudo" }, RUAS, NIVEIS)).toEqual({
      status: ["livre", "ocupado", "reservado", "bloqueado"],
      ruas: RUAS,
      niveis: NIVEIS,
      search: "",
    });
  });
});

describe("linhasDeContagem", () => {
  it("gera uma linha por produto e lote, nas colunas que a importação lê", () => {
    const posicao = {
      codigo: "A-01",
      saldos: [
        { quantidade: 5, produto: { sku: "S1" }, lote: { numero_lote: "L1" } },
        { quantidade: 2, produto: { sku: "S1" }, lote: null },
        { quantidade: 9, produto: null, lote: null },
      ],
    } as unknown as PosicaoEstoque;
    const vazia = { codigo: "A-02" } as unknown as PosicaoEstoque;
    const base = { sku: "S1", posicao: "A-01", motivo: "inventario", observacoes: "" };
    expect(linhasDeContagem([posicao, vazia])).toEqual([
      { ...base, lote: "L1", quantidade: 5 },
      { ...base, lote: "", quantidade: 2 },
    ]);
  });
});
