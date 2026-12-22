// F212: a ponte types/trocas.ts ja declarou enums divergentes do banco
// (pendente/autorizado/cancelado, arrependimento). Este teste garante que ela
// continua espelhando os enums reais status_registro_td e motivo_td.
import { describe, expect, it } from "vitest";
import { mapStatusToUI, mapUIStatusToDB, motivosDefeito } from "../trocas";

describe("types/trocas (ponte de compatibilidade)", () => {
  it("faz ida e volta com todo status do enum status_registro_td", () => {
    const statusBanco = [
      "aberto",
      "em_analise",
      "aprovado",
      "recusado",
      "em_transito",
      "recebido",
      "finalizado",
    ] as const;
    for (const status of statusBanco) {
      expect(mapUIStatusToDB(mapStatusToUI(status))).toBe(status);
    }
  });

  it("lista exatamente os motivos do enum motivo_td", () => {
    expect(motivosDefeito.map((m) => m.value).sort()).toEqual(
      [
        "avaria_transporte",
        "cor_errada",
        "defeito",
        "desistencia",
        "outro",
        "produto_errado",
        "quantidade_errada",
        "tamanho_errado",
      ].sort()
    );
  });
});
