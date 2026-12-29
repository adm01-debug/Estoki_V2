import { describe, it, expect } from "vitest";
import { minutosEmTexto } from "@/features/wms/services/temposService";
import { gerarCodigoVolume } from "@/features/wms/services/volumesService";

describe("temposService.minutosEmTexto", () => {
  it("mostra horas cheias como a regra R160 escreve", () => {
    expect(minutosEmTexto(240)).toBe("4 h");
    expect(minutosEmTexto(480)).toBe("8 h");
    expect(minutosEmTexto(1440)).toBe("1 dia");
  });

  it("mostra dias quando passa de 24 h", () => {
    expect(minutosEmTexto(43200)).toBe("30 dias");
  });

  it("cai para minutos quando nao fecha hora", () => {
    expect(minutosEmTexto(90)).toBe("90 min");
  });
});

describe("volumesService.gerarCodigoVolume", () => {
  it("gera codigo estavel e legivel para o leitor", () => {
    const codigo = gerarCodigoVolume("a22f5924-4ab3-43c4-92fd-1e5c3f979044", 3);
    expect(codigo).toBe("VOL-A22F5924-003");
  });

  it("nao muda de formato entre volumes do mesmo lote", () => {
    const lote = "a22f5924-4ab3-43c4-92fd-1e5c3f979044";
    expect(gerarCodigoVolume(lote, 1)).toMatch(/^VOL-[A-Z0-9]{8}-\d{3}$/);
    expect(gerarCodigoVolume(lote, 12)).toBe("VOL-A22F5924-012");
  });
});
