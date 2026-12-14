// Etapa 160: o simulador de stress dispara cada cenario contra uma edge real. Quando o slug
// aponta para funcao que nao existe no repo (ou que o inventario mediu como removida), o
// relatorio mostra "falha" que nao e do sistema: e o cenario apontando para o vazio.
//
// A classificacao vem de `scripts/edge-functions/decisao-edges.json` (medido pelo
// `medir-decisoes.mjs`); este teste so cobra coerencia entre as duas fontes.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const RAIZ = join(__dirname, "../../..");
const PAGINA = join(RAIZ, "src/pages/admin/SimulationPage.tsx");
const INVENTARIO = join(RAIZ, "scripts/edge-functions/decisao-edges.json");

interface Entrada {
  slug: string;
  decisao: string;
}

/** Decisoes em que a funcao responde de verdade em producao. */
const RESPONDE = new Set(["mantem", "publica-por-design"]);

function slugsDoSimulador(): string[] {
  const fonte = readFileSync(PAGINA, "utf8");
  return [...fonte.matchAll(/\bfn:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
}

function inventario(): Map<string, string> {
  const { funcoes } = JSON.parse(readFileSync(INVENTARIO, "utf8")) as { funcoes: Entrada[] };
  return new Map(funcoes.map((e) => [e.slug, e.decisao]));
}

describe("cenarios do simulador apontam para edge que existe", () => {
  const slugs = slugsDoSimulador();
  const decisoes = inventario();

  it("tem pelo menos um cenario para conferir", () => {
    expect(slugs.length).toBeGreaterThan(0);
  });

  it("cada slug tem index.ts em supabase/functions", () => {
    const semFonte = [...new Set(slugs)].filter(
      (slug) => !existsSync(join(RAIZ, "supabase/functions", slug, "index.ts"))
    );
    expect(semFonte).toEqual([]);
  });

  it("cada slug esta no inventario e nao foi classificado como removido", () => {
    const problemas = [...new Set(slugs)].flatMap((slug) => {
      const d = decisoes.get(slug);
      if (!d) return [`${slug}: fora do inventario`];
      if (!RESPONDE.has(d)) return [`${slug}: decisao "${d}"`];
      return [];
    });
    expect(problemas).toEqual([]);
  });
});
