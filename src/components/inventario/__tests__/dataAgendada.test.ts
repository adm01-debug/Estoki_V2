import { describe, it, expect } from "vitest";
import { dataAgendadaLocal } from "@/components/inventario/dataAgendada";

describe("dataAgendadaLocal (F281)", () => {
  it("preserva o dia de calendario escolhido, sem hora do dia", () => {
    const escolhida = new Date(2026, 11, 23, 18, 42, 7);
    const iso = dataAgendadaLocal(escolhida);
    const d = new Date(iso);
    expect(d.getDate()).toBe(23);
    expect(d.getMonth()).toBe(11);
    expect(d.getFullYear()).toBe(2026);
    expect([d.getHours(), d.getMinutes(), d.getSeconds()]).toEqual([0, 0, 0]);
  });
});
