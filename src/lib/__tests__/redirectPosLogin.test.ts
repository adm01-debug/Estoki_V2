import { describe, it, expect } from "vitest";
import { caminhoInterno, destinoPosLogin } from "../redirectPosLogin";

describe("U-036 - destino pos-login", () => {
  it("usa o redirectTo interno que o guard montou", () => {
    expect(destinoPosLogin("?redirectTo=%2Fpedidos%3Fstatus%3Daberto")).toBe(
      "/pedidos?status=aberto"
    );
  });

  it("sem redirectTo cai na raiz", () => {
    expect(destinoPosLogin("")).toBe("/");
    expect(destinoPosLogin("?outra=coisa")).toBe("/");
  });

  it("recusa destino externo (open redirect)", () => {
    expect(destinoPosLogin("?redirectTo=https%3A%2F%2Fsite-falso.example")).toBe("/");
    expect(caminhoInterno("https://site-falso.example")).toBeNull();
  });

  it("recusa protocolo-relativo e barra invertida", () => {
    expect(caminhoInterno("//site-falso.example")).toBeNull();
    expect(caminhoInterno("/\\site-falso.example")).toBeNull();
  });

  it("aceita caminho interno simples e com query", () => {
    expect(caminhoInterno("/dashboard")).toBe("/dashboard");
    expect(caminhoInterno("/lotes?page=2")).toBe("/lotes?page=2");
  });

  it("valor vazio ou nulo nao vira destino", () => {
    expect(caminhoInterno("")).toBeNull();
    expect(caminhoInterno(null)).toBeNull();
    expect(caminhoInterno(undefined)).toBeNull();
  });

  it("a propria tela de entrada nao vira destino (sem laco)", () => {
    for (const rota of ["/auth", "/auth/login", "/auth?redirectTo=%2Fx", "/2fa"]) {
      expect(caminhoInterno(rota)).toBeNull();
    }
    expect(caminhoInterno("/authorizacoes")).toBe("/authorizacoes");
  });

  it("devolve endereco com parametros e ancora exatamente como pedido", () => {
    const pedido = "/pedidos/abc?aba=itens#linha-2";
    expect(destinoPosLogin(`?redirectTo=${encodeURIComponent(pedido)}`)).toBe(pedido);
  });
});
