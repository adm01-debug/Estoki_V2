import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { RAIZES_WMS, chaves, ehChaveWms } from "@/lib/queryKeys";

function arquivosTsx(dir: string, out: string[] = []): string[] {
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) {
      if (nome === "node_modules" || nome === "__tests__") continue;
      arquivosTsx(caminho, out);
    } else if (/\.(ts|tsx)$/.test(nome)) {
      out.push(caminho);
    }
  }
  return out;
}

describe("queryKeys (E-189)", () => {
  it("toda raiz de RAIZES_WMS e usada como queryKey literal em src/", () => {
    const literais = new Set<string>();
    for (const arquivo of arquivosTsx("src")) {
      const texto = readFileSync(arquivo, "utf-8");
      for (const m of texto.matchAll(/queryKey:\s*\[\s*["'`]([^"'`]+)["'`]/g)) literais.add(m[1]);
    }
    // Raiz que ninguem usa e chave morta: ela nao invalida nada e parece cobrir um dominio que nao existe.
    const mortas = RAIZES_WMS.filter((r) => !literais.has(r));
    expect(mortas, `raizes sem queryKey literal: ${mortas.join(", ")}`).toEqual([]);
  });

  it("ehChaveWms aceita chave de raiz WMS e recusa dominio de fora", () => {
    expect(ehChaveWms(["estoque-posicoes"])).toBe(true);
    expect(ehChaveWms(["estoque-posicoes", { armazem: "A" }])).toBe(true);
    expect(ehChaveWms(["posicao-detalhe", "abc"])).toBe(true);
    expect(ehChaveWms(["relatorios-agendados"])).toBe(false);
    expect(ehChaveWms([])).toBe(false);
  });

  it("chaves.detalhe inclui o id e chaves.lista aceita filtro", () => {
    expect(chaves.estoquePosicoes.detalhe("abc")).toEqual(["posicao-detalhe", "abc"]);
    expect(chaves.estoquePosicoes.lista({ armazem: "A" })).toEqual([
      "estoque-posicoes",
      { armazem: "A" },
    ]);
  });

  it("invalidateQueries de WMSStatusBadge usa o predicado, nao a invalidacao global", () => {
    const texto = readFileSync("src/components/common/WMSStatusBadge.tsx", "utf-8");
    expect(texto).toContain("predicate:");
    expect(texto).toContain("ehChaveWms");
    // `invalidateQueries()` sem argumento invalida as 203 chaves do app. Olha o codigo, nao o
    // comentario que explica o problema.
    const codigo = texto
      .split("\n")
      .filter((l) => !l.trim().startsWith("//") && !l.trim().startsWith("*"))
      .join("\n");
    expect(/invalidateQueries\(\s*\)/.test(codigo)).toBe(false);
  });

  it("existe um unico HelmetProvider no app", () => {
    const ocorrencias = ["src/main.tsx", "src/components/common/AppProviders.tsx"].map((f) => ({
      arquivo: f,
      n: (readFileSync(f, "utf-8").match(/<HelmetProvider>/g) ?? []).length,
    }));
    const total = ocorrencias.reduce((s, o) => s + o.n, 0);
    // Dois providers mantem dois estados de head e o interno vence; o externo vira contexto orfao.
    expect(total, JSON.stringify(ocorrencias)).toBe(1);
  });
});
