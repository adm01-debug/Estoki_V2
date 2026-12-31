import { describe, it, expect } from "vitest";
import { parseNFeXML } from "../parseNFXML";

// A NF-e vai crua para o DOMParser; a barreira recusa DOCTYPE, ENTITY e script em vez de
// tentar limpar (filtrar por regex sempre deixava passar uma variacao — CodeQL 98 a 101).
const corpo =
  '<NFe><infNFe Id="NFe1"><ide><dhEmi>2026-12-01T10:00:00-03:00</dhEmi></ide></infNFe></NFe>';

describe("parseNFeXML — barreira antes do DOMParser", () => {
  it("recusa DOCTYPE", () => {
    expect(() =>
      parseNFeXML(`<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>${corpo}`)
    ).toThrow(/DOCTYPE, ENTITY ou script/);
  });

  it("recusa ENTITY solta", () => {
    expect(() => parseNFeXML(`<!ENTITY xxe SYSTEM "file:///etc/passwd">${corpo}`)).toThrow(
      /DOCTYPE, ENTITY ou script/
    );
  });

  it("recusa script, inclusive com espaco antes do fechamento", () => {
    expect(() => parseNFeXML(`<script>alert(1)</script >${corpo}`)).toThrow(
      /DOCTYPE, ENTITY ou script/
    );
    expect(() => parseNFeXML(`<script src="x.js"/>${corpo}`)).toThrow(/DOCTYPE, ENTITY ou script/);
  });

  it("deixa passar XML de nota sem essas construcoes: a barreira nao interfere", () => {
    // Sem emitente o parse para depois, na validacao do conteudo — e nao na barreira.
    expect(() => parseNFeXML(corpo)).toThrow(/emitente/);
  });
});

describe("parseNFeXML — chave de acesso", () => {
  const nota = (chave: string) =>
    `<NFe><infNFe Id="NFe${chave}"><ide><nNF>10</nNF></ide><emit><xNome>A</xNome></emit>` +
    `<dest><xNome>B</xNome></dest></infNFe></NFe>`;

  it("recusa chave incompleta e aceita a de 44 números", () => {
    const chave = "3".repeat(44);
    expect(() => parseNFeXML(nota(chave.slice(1)))).toThrow(/44 números/);
    expect(parseNFeXML(nota(chave)).chaveAcesso).toBe(chave);
  });
});
