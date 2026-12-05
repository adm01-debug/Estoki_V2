import { describe, it, expect } from "vitest";
import { parseCsv, csvParaObjetos, type ProdutoImportado } from "./csv";

describe("parseCsv", () => {
  it("quebra CSV simples", () => {
    expect(parseCsv("a,b,c\n1,2,3")).toEqual([
      ["a", "b", "c"],
      ["1", "2", "3"],
    ]);
  });

  it("mantem virgula dentro de campo entre aspas", () => {
    expect(parseCsv('nome,cor\n"Camiseta, azul",azul')).toEqual([
      ["nome", "cor"],
      ["Camiseta, azul", "azul"],
    ]);
  });

  it("trata aspas escapadas como aspas literal", () => {
    expect(parseCsv('a\n"diz ""oi"""')).toEqual([["a"], ['diz "oi"']]);
  });

  it("preserva quebra de linha dentro de campo entre aspas", () => {
    expect(parseCsv('a,b\n"linha1\nlinha2",x')).toEqual([
      ["a", "b"],
      ["linha1\nlinha2", "x"],
    ]);
  });

  it("aceita CRLF do Excel como um separador so", () => {
    expect(parseCsv("a,b\r\n1,2\r\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("descarta BOM no inicio do arquivo", () => {
    expect(parseCsv("\uFEFFa,b\n1,2")[0]).toEqual(["a", "b"]);
  });

  it("detecta ponto-e-virgula do Excel pt-BR", () => {
    expect(parseCsv("nome;preco\nCamiseta;19,90")).toEqual([
      ["nome", "preco"],
      ["Camiseta", "19,90"],
    ]);
  });

  it("apara espacos em campo sem aspas e preserva em campo com aspas", () => {
    expect(parseCsv('a,b\n  x  ,"  y  "')[1]).toEqual(["x", "  y  "]);
  });

  it("nao perde a ultima linha quando o arquivo nao termina com quebra", () => {
    expect(parseCsv("a\n1")).toEqual([["a"], ["1"]]);
  });

  it("nao perde campo vazio no fim da linha", () => {
    expect(parseCsv("a,b,c\n1,2,")).toEqual([
      ["a", "b", "c"],
      ["1", "2", ""],
    ]);
  });
});

describe("csvParaObjetos", () => {
  it("usa o cabecalho como chave e numera a linha real", () => {
    const r = csvParaObjetos("Nome,Preco\nCamiseta,19.90");
    expect(r).toHaveLength(1);
    expect(r[0].nome).toBe("Camiseta");
    expect(r[0].preco).toBe("19.90");
    expect((r[0] as unknown as { __linha: number }).__linha).toBe(2);
  });

  it("descarta linha totalmente vazia sem deslocar a numeracao", () => {
    const r = csvParaObjetos("a,b\n1,2\n\n3,4\n");
    expect(r).toHaveLength(2);
    expect((r[1] as unknown as { __linha: number }).__linha).toBe(4);
  });

  it("aplica o conversor por coluna", () => {
    const r = csvParaObjetos<ProdutoImportado>('nome,preco\nCamiseta,"19,90"', (campo, valor) =>
      campo === "preco" ? Number(String(valor).replace(",", ".")) : valor
    );
    expect(r[0].preco).toBe(19.9);
  });

  it("rejeita cabecalho com coluna sem nome", () => {
    expect(() => csvParaObjetos("a,,c\n1,2,3")).toThrow(/sem nome/);
  });

  it("rejeita cabecalho com coluna repetida", () => {
    expect(() => csvParaObjetos("a,b,a\n1,2,3")).toThrow(/repete/i);
  });

  it("devolve vazio para arquivo sem conteudo", () => {
    expect(csvParaObjetos("")).toEqual([]);
    expect(csvParaObjetos("\n\n")).toEqual([]);
  });
});
