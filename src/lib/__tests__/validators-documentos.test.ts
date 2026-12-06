import { describe, it, expect } from "vitest";
import { formatCPF, formatCNPJ, isValidCPF, isValidCNPJ } from "@/lib/validators";

describe("validacao de documentos brasileiros (F363)", () => {
  it("aceita CPF/CNPJ validos com e sem mascara", () => {
    expect(isValidCPF("529.982.247-25")).toBe(true);
    expect(isValidCPF("52998224725")).toBe(true);
    expect(isValidCNPJ("11.222.333/0001-81")).toBe(true);
    expect(isValidCNPJ("11222333000181")).toBe(true);
  });

  it("recusa digito verificador errado, tamanho errado e sequencia repetida", () => {
    expect(isValidCPF("529.982.247-26")).toBe(false);
    expect(isValidCPF("111.111.111-11")).toBe(false);
    expect(isValidCPF("123")).toBe(false);
    expect(isValidCNPJ("11.222.333/0001-82")).toBe(false);
    expect(isValidCNPJ("00000000000000")).toBe(false);
    expect(isValidCNPJ("1122233300018")).toBe(false);
  });

  it("formata progressivamente sem deixar passar do tamanho", () => {
    expect(formatCPF("52998224725")).toBe("529.982.247-25");
    expect(formatCPF("5299822472599")).toBe("529.982.247-25");
    expect(formatCPF("52")).toBe("52");
    expect(formatCNPJ("11222333000181")).toBe("11.222.333/0001-81");
    expect(formatCNPJ("11222")).toBe("11.222");
  });
});
