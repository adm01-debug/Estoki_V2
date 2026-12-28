import { describe, expect, it } from "vitest";
import { chegadasPrevistas, grupoDaPrevisao, type LotePrevisto } from "../chegadasPrevistas";

// Quarta-feira, 30/12/2026, perto da meia-noite: o dia vale pelo relógio local, não pelo UTC.
const QUARTA = new Date(2026, 11, 30, 23, 30);

const lote = (numero_lote: string, resto: Partial<LotePrevisto> = {}): LotePrevisto => ({
  id: numero_lote,
  numero_lote,
  status: "aguardando",
  nf_entrada: null,
  previsao_chegada: "2026-12-30",
  quantidade_pedida: 10,
  quantidade_inicial: 0,
  fornecedor: null,
  supply_pedido_compra_id: "oc",
  ...resto,
});

describe("chegadasPrevistas", () => {
  it.each([
    ["2026-12-29", "atrasadas"],
    ["2026-12-30", "hoje"],
    ["2026-12-31", "estaSemana"],
    ["2027-01-02", "estaSemana"],
    ["2027-01-03", "depois"],
    [null, "semPrevisao"],
  ])("previsão %s fica em %s", (previsao, grupo) => {
    expect(grupoDaPrevisao(previsao, QUARTA)).toBe(grupo);
  });

  it("no sábado a semana acaba no próprio dia", () => {
    expect(grupoDaPrevisao("2027-01-03", new Date(2027, 0, 2, 9))).toBe("depois");
  });

  it("só o que ainda não chegou entra, na ordem do prazo, com a soma das peças", () => {
    const { grupos, total } = chegadasPrevistas(
      [
        lote("OC-10", { previsao_chegada: "2026-12-28" }),
        lote("OC-9", { previsao_chegada: "2026-12-28", quantidade_pedida: 5 }),
        lote("OC-1", { previsao_chegada: "2026-12-20", status: "em_transito" }),
        lote("OC-2", { status: "recebido" }),
        lote("OC-3", { status: "cancelado" }),
        lote("OC-4", { previsao_chegada: null }),
      ],
      QUARTA
    );
    expect(grupos.map((g) => [g.grupo, g.lotes.map((l) => l.numero_lote), g.pecas])).toEqual([
      ["atrasadas", ["OC-1", "OC-9", "OC-10"], 25],
      ["semPrevisao", ["OC-4"], 10],
    ]);
    expect(total).toBe(4);
  });

  it("lote sem compra ligada fica à parte e não conta como atrasado", () => {
    const { grupos, semCompra, total } = chegadasPrevistas(
      [
        lote("CONF-1", { supply_pedido_compra_id: null, previsao_chegada: "2026-07-19" }),
        lote("MANUAL", { supply_pedido_compra_id: null, pedido_compra: "OC-77" }),
      ],
      QUARTA
    );
    expect(semCompra.map((l) => l.numero_lote)).toEqual(["CONF-1"]);
    expect(grupos.map((g) => g.grupo)).toEqual(["hoje"]);
    expect(total).toBe(1);
  });
});
