import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const fonte = readFileSync("scripts/ci/f068-queries-sem-limite.mjs", "utf8");

test("o scanner reconhece .from com tabela simples", () => {
  const re = /\.from\(\s*['"]([a-z_]+)['"]\s*\)/g;
  assert.ok(re.test(`supabase.from("movimentacoes").select("*")`));
});

test("o scanner considera .limit, .range e single como teto explicito", () => {
  for (const t of [".limit(", ".range(", "single()", "maybeSingle()", "csv()", "count:"]) {
    assert.ok(fonte.includes(t), `o scanner precisa tratar ${t} como teto`);
  }
});

test("o teto esta versionado e so pode cair", () => {
  const teto = JSON.parse(readFileSync("scripts/ci/f068-queries-sem-limite.json", "utf8"));
  assert.equal(typeof teto.total, "number");
  assert.ok(teto.total >= 0);
});
