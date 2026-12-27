import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

test("f415 mede os arquivos grandes e respeita o teto", () => {
  const r = spawnSync(process.execPath, ["scripts/ci/f415-arquivos-grandes.mjs"], {
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.match(r.stdout, /\[f415\] ok: \d+ acima de 150/);
});

test("f415 teto declara um total coerente com por_arquivo", () => {
  const teto = JSON.parse(readFileSync("scripts/ci/f415-arquivos-grandes.json", "utf8"));
  assert.equal(Object.keys(teto.por_arquivo).length, teto.total);
  assert.equal(teto.limite, 150);
});
