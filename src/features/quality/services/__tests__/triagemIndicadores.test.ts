import { describe, expect, it } from "vitest";
import { filtroDeTravados, nivelDoCronometro } from "../triagemIndicadores";

const fim = "2026-12-24T12:00:00Z";

describe("filtroDeTravados", () => {
  it("mostra reprovados primeiro e conta só o que o filtro vai mostrar", () => {
    expect(
      filtroDeTravados([
        { resultado: "reprovado", data_fim: fim },
        { resultado: "aprovado_parcial", data_fim: fim },
      ])
    ).toEqual({ status: "reprovado", total: 1 });
  });

  it("sem reprovado, aprovado parcial conta como travado", () => {
    expect(filtroDeTravados([{ resultado: "aprovado_parcial", data_fim: fim }])).toEqual({
      status: "ressalva",
      total: 1,
    });
  });

  it("aprovado e em andamento não travam", () => {
    expect(
      filtroDeTravados([{ resultado: "aprovado", data_fim: fim }, { data_fim: null }])
    ).toBeNull();
  });
});

describe("nivelDoCronometro", () => {
  it.each([
    ["00:07:59", "8:00", "normal"],
    ["00:08:00", "8:00", "atencao"],
    ["16:00", "8:00", "atraso"],
    ["04:59", "---", "normal"],
    ["05:00", "---", "atencao"],
    ["01:00:00", "---", "atraso"],
  ])("%s contra %s: %s", (decorrido, estimativa, esperado) => {
    expect(nivelDoCronometro(decorrido, estimativa)).toBe(esperado);
  });
});
