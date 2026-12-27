import { describe, it, expect } from "vitest";
import { formatCPF, formatCNPJ } from "@/lib/formatters";
import { cpfValido, cnpjValido } from "@/lib/validations/cadastros";

describe("validacao de documentos brasileiros (F363)", () => {
  it("aceita CPF/CNPJ validos com e sem mascara", () => {
    expect(cpfValido("529.982.247-25")).toBe(true);
    expect(cpfValido("52998224725")).toBe(true);
    expect(cnpjValido("11.222.333/0001-81")).toBe(true);
    expect(cnpjValido("11222333000181")).toBe(true);
  });

  it("recusa digito verificador errado, tamanho errado e sequencia repetida", () => {
    expect(cpfValido("529.982.247-26")).toBe(false);
    expect(cpfValido("111.111.111-11")).toBe(false);
    expect(cpfValido("123")).toBe(false);
    expect(cnpjValido("11.222.333/0001-82")).toBe(false);
    expect(cnpjValido("00000000000000")).toBe(false);
    expect(cnpjValido("1122233300018")).toBe(false);
  });

  it("formata CPF/CNPJ e devolve o valor original quando o tamanho nao fecha", () => {
    expect(formatCPF("52998224725")).toBe("529.982.247-25");
    expect(formatCPF("5299822472599")).toBe("5299822472599");
    expect(formatCNPJ("11222333000181")).toBe("11.222.333/0001-81");
  });
});
