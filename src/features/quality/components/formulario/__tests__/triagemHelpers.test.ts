import { describe, expect, it } from "vitest";
import { getStatus } from "../triagemHelpers";

describe("getStatus — F299: resultado desconhecido nao vira aprovado", () => {
  it("triagem sem data_fim esta em andamento", () => {
    expect(getStatus({ resultado: "aprovado", data_fim: null })).toBe("em_andamento");
  });

  it("mapeia os resultados oficiais", () => {
    expect(getStatus({ resultado: "aprovado", data_fim: "2026-12-23T10:00:00Z" })).toBe("aprovado");
    expect(getStatus({ resultado: "reprovado", data_fim: "2026-12-23T10:00:00Z" })).toBe(
      "reprovado"
    );
    expect(getStatus({ resultado: "ressalva", data_fim: "2026-12-23T10:00:00Z" })).toBe("ressalva");
    expect(getStatus({ resultado: "aprovado_parcial", data_fim: "2026-12-23T10:00:00Z" })).toBe(
      "ressalva"
    );
  });

  it("resultado desconhecido ou vazio em triagem finalizada cai em ressalva, nunca em aprovado", () => {
    for (const resultado of ["reprovad0", "texto livre antigo", "", null, undefined]) {
      const status = getStatus({ resultado, data_fim: "2026-12-23T10:00:00Z" });
      expect(status).toBe("ressalva");
      expect(status).not.toBe("aprovado");
    }
  });
});
