import { describe, it, expect } from "vitest";
import { romaneioSchema } from "../index";

const base = {
  codigo: "ROM-001",
  motorista: "João",
  placa_veiculo: "ABC1D23",
  tipo_veiculo: "Truck",
  rota: "Recife",
  data_prevista_entrega: "2099-01-15",
  observacoes: "",
};

describe("romaneioSchema.data_prevista_entrega (F278)", () => {
  it("aceita data futura no formato AAAA-MM-DD", () => {
    expect(romaneioSchema.safeParse(base).success).toBe(true);
  });

  it("recusa data no passado", () => {
    expect(romaneioSchema.safeParse({ ...base, data_prevista_entrega: "2000-01-01" }).success).toBe(
      false
    );
  });

  it("recusa texto que não é data e data de calendário inexistente", () => {
    expect(romaneioSchema.safeParse({ ...base, data_prevista_entrega: "amanhã" }).success).toBe(
      false
    );
    expect(romaneioSchema.safeParse({ ...base, data_prevista_entrega: "2099-02-30" }).success).toBe(
      false
    );
  });
});
