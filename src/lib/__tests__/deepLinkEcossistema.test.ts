import { describe, expect, it } from "vitest";

import { normalizarTelefone } from "@/lib/formatters";
import { buildHelloChamadaUrl, helloBaseUrl } from "@/lib/helloWeb";
import { buildZappConversaUrl, zappBaseUrl } from "@/lib/zappWeb";

describe("normalizarTelefone", () => {
  it("aceita celular e fixo com mascara e devolve digitos com DDI", () => {
    expect(normalizarTelefone("(11) 98888-7777")).toBe("5511988887777");
    expect(normalizarTelefone("11 3333-4444")).toBe("551133334444");
  });

  it("nao duplica o 55 de um numero que ja veio com DDI", () => {
    expect(normalizarTelefone("5511988887777")).toBe("5511988887777");
  });

  it("recusa numero incompleto, vazio ou nulo", () => {
    expect(normalizarTelefone("11988")).toBeNull();
    expect(normalizarTelefone("")).toBeNull();
    expect(normalizarTelefone(null)).toBeNull();
    expect(normalizarTelefone(undefined)).toBeNull();
  });
});

describe("buildHelloChamadaUrl", () => {
  it("monta a rota /calls do Hello com origem estoki", () => {
    const url = buildHelloChamadaUrl("(11) 98888-7777", { ref: "cli-1", nome: "Acme" });
    expect(url).not.toBeNull();
    const u = new URL(url as string);
    expect(`${u.protocol}//${u.host}`).toBe(helloBaseUrl());
    expect(u.pathname).toBe("/calls");
    expect(u.searchParams.get("tel")).toBe("5511988887777");
    expect(u.searchParams.get("origem")).toBe("estoki");
    expect(u.searchParams.get("ref")).toBe("cli-1");
    expect(u.searchParams.get("nome")).toBe("Acme");
  });

  it("omite ref e nome quando nao vierem", () => {
    const u = new URL(buildHelloChamadaUrl("11988887777") as string);
    expect(u.searchParams.has("ref")).toBe(false);
    expect(u.searchParams.has("nome")).toBe(false);
  });

  it("devolve null para telefone invalido, para o botao nao aparecer", () => {
    expect(buildHelloChamadaUrl("123")).toBeNull();
    expect(buildHelloChamadaUrl(null)).toBeNull();
  });
});

describe("buildZappConversaUrl", () => {
  it("monta a entrada de inbox do Zapp com origem estoki", () => {
    const u = new URL(buildZappConversaUrl("(11) 98888-7777", { ref: "cli-1" }) as string);
    expect(`${u.protocol}//${u.host}`).toBe(zappBaseUrl());
    expect(u.searchParams.get("view")).toBe("inbox");
    expect(u.searchParams.get("telefone")).toBe("5511988887777");
    expect(u.searchParams.get("origem")).toBe("estoki");
    expect(u.searchParams.get("ref")).toBe("cli-1");
    expect(u.searchParams.has("texto")).toBe(false);
  });

  it("corta o rascunho no limite que o Zapp aceita", () => {
    const u = new URL(buildZappConversaUrl("11988887777", { texto: "a".repeat(2500) }) as string);
    expect(u.searchParams.get("texto")).toHaveLength(2000);
  });

  it("ignora rascunho so com espaco", () => {
    const u = new URL(buildZappConversaUrl("11988887777", { texto: "   " }) as string);
    expect(u.searchParams.has("texto")).toBe(false);
  });

  it("devolve null para telefone invalido", () => {
    expect(buildZappConversaUrl("123")).toBeNull();
    expect(buildZappConversaUrl(undefined)).toBeNull();
  });
});
