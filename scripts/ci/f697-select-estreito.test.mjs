import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { achados } from "./f697-select-estreito.mjs";

test("f697 pega select(*) nas tres aspas e ignora select de colunas", () => {
  const fonte = [
    'const a = await db.from("x").select("*");',
    "const b = await db.from('y').select('*').eq('id', 1);",
    "const c = await db.from(`z`).select(`*`);",
    'const ok = await db.from("w").select("id, nome");',
  ].join("\n");
  const r = achados(fonte, "teste.ts");
  assert.equal(r.length, 3);
  assert.equal(r[0].linha, 1);
  assert.equal(r[2].linha, 3);
});

test("f697 respeita o teto do arquivo", () => {
  const run = spawnSync(process.execPath, ["scripts/ci/f697-select-estreito.mjs"], {
    encoding: "utf8",
  });
  assert.equal(run.status, 0, run.stderr || run.stdout);
  assert.match(run.stdout, /\[f697\] ok: \d+ select\("\*"\)/);
});

test("f697 teto bate com por_arquivo", () => {
  const teto = JSON.parse(readFileSync("scripts/ci/f697-select-estreito.json", "utf8"));
  const soma = Object.values(teto.por_arquivo).reduce((a, b) => a + b, 0);
  assert.equal(soma, teto.total);
});
