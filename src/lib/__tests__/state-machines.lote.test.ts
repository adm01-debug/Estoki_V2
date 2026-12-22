// F221: Lotes.tsx mexia em lotes.status sem consultar a maquina de estados, e o mapa de
// `lote` nao conhecia o fluxo real (liberar quarentena -> conferido; bloquear qualquer ativo).
import { describe, expect, it } from "vitest";
import { assertTransition, canTransition, isTerminal, type StatusOf } from "../state-machines";

type StatusLote = StatusOf<"lote">;

describe("maquina de estados do lote", () => {
  it("mantem o fluxo de recebimento intacto", () => {
    expect(canTransition("lote", "aguardando", "em_transito")).toBe(true);
    expect(canTransition("lote", "em_transito", "recebido")).toBe(true);
    expect(canTransition("lote", "recebido", "em_conferencia")).toBe(true);
    expect(canTransition("lote", "em_conferencia", "conferido")).toBe(true);
    expect(canTransition("lote", "em_conferencia", "divergencia")).toBe(true);
    expect(canTransition("lote", "em_conferencia", "cancelado")).toBe(false);
    expect(canTransition("lote", "recebido", "conferido")).toBe(false);
  });

  it("permite bloquear em quarentena a partir de qualquer status ativo", () => {
    const ativos: StatusLote[] = [
      "aguardando",
      "em_transito",
      "recebido",
      "em_conferencia",
      "conferido",
      "divergencia",
    ];
    for (const status of ativos) {
      expect(canTransition("lote", status, "quarentena")).toBe(true);
    }
  });

  it("libera a quarentena devolvendo o lote para conferido (fluxo da tela de Lotes)", () => {
    expect(canTransition("lote", "quarentena", "conferido")).toBe(true);
    expect(canTransition("lote", "quarentena", "recebido")).toBe(true);
    expect(canTransition("lote", "quarentena", "cancelado")).toBe(true);
    expect(canTransition("lote", "quarentena", "aguardando")).toBe(false);
  });

  it("trata cancelado como terminal e nao deixa quarentenar", () => {
    expect(isTerminal("lote", "cancelado")).toBe(true);
    expect(canTransition("lote", "cancelado", "quarentena")).toBe(false);
    expect(canTransition("lote", "cancelado", "conferido")).toBe(false);
    expect(() => assertTransition("lote", "cancelado", "quarentena")).toThrow(/Invalid lote/);
  });
});
