import { describe, expect, it } from "vitest";
import {
  diasParaVencer,
  estrategiaDeConsumo,
  loteSugerido,
  ordenarLotesParaConsumo,
} from "@/lib/sugestaoLote";

const recebido = (id: string, data_recebimento: string, data_validade: string | null = null) => ({
  id,
  data_recebimento,
  data_validade,
});

describe("sugestaoLote — rotacao de consumo", () => {
  it("FEFO traz primeiro o lote que vence antes e joga lote sem validade para o fim", () => {
    const lotes = [
      recebido("depois", "2026-01-01", "2027-06-01"),
      recebido("sem-validade", "2025-01-01", null),
      recebido("antes", "2026-05-01", "2027-01-01"),
    ];
    expect(ordenarLotesParaConsumo(lotes, "FEFO").map((l) => l.id)).toEqual([
      "antes",
      "depois",
      "sem-validade",
    ]);
    expect(loteSugerido(lotes)?.id).toBe("antes");
  });

  it("FIFO pega o recebido primeiro e LIFO o recebido por ultimo", () => {
    const lotes = [recebido("novo", "2026-03-01"), recebido("velho", "2025-03-01")];
    expect(ordenarLotesParaConsumo(lotes, "FIFO").map((l) => l.id)).toEqual(["velho", "novo"]);
    expect(ordenarLotesParaConsumo(lotes, "LIFO").map((l) => l.id)).toEqual(["novo", "velho"]);
  });

  it("escolhe FEFO quando existe validade e FIFO quando nenhum lote vence", () => {
    expect(estrategiaDeConsumo([recebido("a", "2026-01-01", "2026-12-01")])).toBe("FEFO");
    expect(estrategiaDeConsumo([recebido("b", "2026-01-01")])).toBe("FIFO");
    expect(estrategiaDeConsumo([])).toBe("FIFO");
  });

  it("nao altera o array original e devolve null sem lotes", () => {
    const lotes = [
      recebido("x", "2026-02-01", "2027-02-01"),
      recebido("y", "2026-01-01", "2026-09-01"),
    ];
    const copia = [...lotes];
    ordenarLotesParaConsumo(lotes, "FEFO");
    expect(lotes).toEqual(copia);
    expect(loteSugerido([])).toBeNull();
  });

  it("calcula dias para vencer e ignora data invalida", () => {
    const hoje = new Date("2026-01-01T00:00:00Z");
    expect(diasParaVencer("2026-01-11T00:00:00Z", hoje)).toBe(10);
    expect(diasParaVencer(null, hoje)).toBeNull();
    expect(diasParaVencer("nao-e-data", hoje)).toBeNull();
  });
});
