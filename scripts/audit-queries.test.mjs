import { test } from "node:test";
import assert from "node:assert/strict";
import {
  acharQueriesSemLimite,
  contarPorArquivo,
  compararAtualComBaseline,
  limpar,
} from "./audit-queries.mjs";

const com = (corpo) => acharQueriesSemLimite(limpar(corpo), "x.ts");

test("listagem sem .limit() e violacao", () => {
  const achados = com(`const { data } = await supabase.from("movimentacoes").select("*");`);
  assert.equal(achados.length, 1);
  assert.equal(achados[0].tabela, "movimentacoes");
  assert.equal(achados[0].linha, 1);
});

test(".limit() na mesma cadeia libera", () => {
  assert.equal(com(`await supabase.from("movimentacoes").select("*").limit(50);`).length, 0);
});

test(".range() tambem e teto explicito", () => {
  assert.equal(com(`await supabase.from("movimentacoes").select("*").range(0, 99);`).length, 0);
});

test("busca por chave (.single/.maybeSingle) nao precisa de .limit()", () => {
  assert.equal(com(`await supabase.from("produtos").select("*").eq("id", id).single();`).length, 0);
  assert.equal(
    com(`await supabase.from("produtos").select("*").eq("id", id).maybeSingle();`).length,
    0
  );
});

test("contagem (head/count) nao traz linha e nao conta", () => {
  assert.equal(
    com(`await supabase.from("produtos").select("*", { count: "exact", head: true });`).length,
    0
  );
});

test("consulta que nao e select (insert/update/delete) nao conta", () => {
  assert.equal(com(`await supabase.from("produtos").update({ nome }).eq("id", id);`).length, 0);
});

test("comentario citando .from() nao vira achado", () => {
  const codigo = `// nunca faca supabase.from("x").select("*") sem teto\nconst a = 1;`;
  assert.equal(com(codigo).length, 0);
});

test("achado em linha posterior reporta a linha certa", () => {
  const achados = com(`const a = 1;\nconst b = 2;\nawait supabase.from("lotes").select("*");`);
  assert.equal(achados[0].linha, 3);
});

test("regressao: arquivo com query a mais que o baseline reprova", () => {
  const atual = contarPorArquivo(
    com(`await supabase.from("a").select("*");\nawait supabase.from("b").select("*");`)
  );
  assert.deepEqual(compararAtualComBaseline(atual, { "x.ts": 1 }), [
    { arquivo: "x.ts", antes: 1, agora: 2 },
  ]);
});

test("arquivo abaixo ou igual ao baseline passa", () => {
  const atual = contarPorArquivo(com(`await supabase.from("a").select("*");`));
  assert.deepEqual(compararAtualComBaseline(atual, { "x.ts": 5 }), []);
});

test("arquivo novo (nao previsto no baseline) reprova com antes 0", () => {
  const atual = contarPorArquivo(com(`await supabase.from("a").select("*");`));
  assert.deepEqual(compararAtualComBaseline(atual, {}), [{ arquivo: "x.ts", antes: 0, agora: 1 }]);
});
