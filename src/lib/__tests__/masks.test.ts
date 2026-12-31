import { describe, expect, it } from "vitest";
import { maskCEP, maskDocumento, maskPhone, variantesDeDocumento } from "@/lib/masks";

describe("maskDocumento", () => {
  it("formata CPF e, passando de 11 dígitos, CNPJ", () => {
    expect(maskDocumento("52998224725")).toBe("529.982.247-25");
    expect(maskDocumento("11222333000181")).toBe("11.222.333/0001-81");
  });
});

describe("maskPhone", () => {
  it.each([
    ["1133334444", "(11) 3333-4444"],
    ["11988887777", "(11) 98888-7777"],
    ["+55 11 98888-7777", "(11) 98888-7777"],
    ["5511988887777", "(11) 98888-7777"],
    ["551133334444", "(11) 3333-4444"],
    ["11", "11"],
    ["119", "(11) 9"],
  ])("%s vira %s", (digitado, esperado) => {
    expect(maskPhone(digitado)).toBe(esperado);
  });
});

describe("maskCEP", () => {
  it("formata e corta o excesso", () => {
    expect(maskCEP("013101009")).toBe("01310-100");
  });
});

describe("variantesDeDocumento", () => {
  it("acha o CNPJ gravado com ou sem pontos, seja qual for a forma digitada", () => {
    for (const digitado of ["11222333000181", "11.222.333/0001-81"]) {
      expect(variantesDeDocumento(digitado)).toEqual(
        expect.arrayContaining(["11222333000181", "11.222.333/0001-81"])
      );
    }
  });

  it("nome de cliente segue como foi digitado", () => {
    expect(variantesDeDocumento("Loja 123")).toEqual(["Loja 123"]);
  });
});
