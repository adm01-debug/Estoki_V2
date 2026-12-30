// E149: a conferencia tem de continuar fiel ao que ela mede. O risco e a leitura da resposta
// publica mudar de ideia (tratar 404 como vivo, 4xx de corpo vazio como ausente) e a conferencia
// passar a mentir verde. Sem rede: so as funcoes puras. Uso: node --test <este arquivo>
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { divergencias, esperado, funcoesDoRepo, lerResposta } from "./conferir-funcoes.mjs";

describe("leitura da porta publica", () => {
  it("404 e a unica resposta que prova ausencia", () => {
    assert.equal(lerResposta(404), "ausente");
  });

  it("guarda de sessao, metodo e corpo recusado provam que a funcao existe", () => {
    for (const c of [200, 401, 403, 405, 422]) assert.equal(lerResposta(c), "viva", `HTTP ${c}`);
  });

  it("5xx e ausencia de resposta ficam como instavel, nunca como vivo", () => {
    assert.equal(lerResposta(502), "instavel");
    assert.equal(lerResposta(0), "instavel");
  });
});

describe("cruzamento com o inventario", () => {
  it("nao-publicada e removido tem de dar 404", () => {
    assert.equal(esperado("nao-publicada"), "ausente");
    assert.equal(esperado("removido"), "ausente");
  });

  it("mantem e publicada tem de responder", () => {
    for (const d of ["mantem", "publicada", "publica-por-design"])
      assert.equal(esperado(d), "viva", d);
  });

  it("so aponta divergencia quando os dois lados respondem", () => {
    const linhas = [
      { slug: "a", estado: "ausente", esperado: "viva" },
      { slug: "b", estado: "viva", esperado: "viva" },
      { slug: "c", estado: "viva", esperado: "ausente" },
      { slug: "d", estado: "instavel", esperado: "viva" },
      { slug: "e", estado: "viva", esperado: "desconhecido" },
    ];
    assert.deepEqual(
      divergencias(linhas).map((l) => l.slug),
      ["a", "c"]
    );
  });
});

describe("inventario do repositorio", () => {
  it("le so pasta com index.ts", () => {
    const slugs = funcoesDoRepo();
    assert.ok(slugs.includes("packing-start"));
    assert.ok(slugs.every((s) => !s.endsWith("_test")));
    assert.ok(slugs.length > 150, `leu ${slugs.length}`);
  });
});
