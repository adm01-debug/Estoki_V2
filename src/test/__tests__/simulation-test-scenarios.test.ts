import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { classificar } from "../../../scripts/edge-functions/medir-stubs.mjs";

// simulation-test/index.ts roda em Deno (imports esm.sh, Deno.env) e não pode ser
// importado aqui — os slugs de `scenarios` são extraídos do código-fonte por regex.
const SIMULATION_TEST_PATH = resolve(
  __dirname,
  "../../../supabase/functions/simulation-test/index.ts"
);

function slugsDosScenarios(): string[] {
  const codigo = readFileSync(SIMULATION_TEST_PATH, "utf8");
  const matches = codigo.matchAll(/fn:\s*"([^"]+)"/g);
  return [...new Set([...matches].map((m) => m[1]))];
}

describe("simulation-test scenarios não apontam para casca", () => {
  const slugs = slugsDosScenarios();

  it("extraiu ao menos um cenário do arquivo-fonte", () => {
    expect(slugs.length).toBeGreaterThan(0);
  });

  it.each(slugs)("%s não é classificada como stub", (slug) => {
    const codigo = readFileSync(
      resolve(__dirname, "../../../supabase/functions", slug, "index.ts"),
      "utf8"
    );
    expect(classificar(codigo).tipo).not.toBe("stub");
  });
});
