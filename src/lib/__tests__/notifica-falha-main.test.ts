import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// O `workflow_run` casa pelo `name:` exato e nao da erro quando o nome nao existe: o alarme do CD
// apontava para "CD — Staging & Production" e nunca disparou.

const DIR = resolve(process.cwd(), ".github/workflows");

const nomes = readdirSync(DIR).map((f) =>
  readFileSync(resolve(DIR, f), "utf8")
    .match(/^name: (.+)$/m)?.[1]
    .replace(/^"(.*)"$/, "$1")
    .trim()
);

const fonte = readFileSync(resolve(DIR, "notifica-falha-main.yml"), "utf8");
const bloco = fonte.match(/\n {4}workflows:\n((?: {6}- .+\n)+)/)?.[1] ?? "";
const vigiados = [...bloco.matchAll(/- "(.+)"/g)].map((m) => m[1]);

describe("notifica-falha-main", () => {
  it("so vigia workflow que existe", () => {
    expect(vigiados.length).toBeGreaterThan(0);
    expect(vigiados.filter((v) => !nomes.includes(v))).toEqual([]);
  });

  it("vigia todo workflow agendado, menos o vigia da Vercel", () => {
    const agendados = readdirSync(DIR)
      .map((f) => readFileSync(resolve(DIR, f), "utf8"))
      .filter((y) => /^ {2}schedule:/m.test(y))
      .map((y) => y.match(/^name: (.+)$/m)?.[1].trim());
    expect(agendados.filter((a) => a && !vigiados.includes(a))).toEqual([
      "Vigia de pausa na Vercel",
    ]);
  });
});
