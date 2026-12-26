#!/usr/bin/env node
/**
 * F415/F421 ? componentes e paginas acima do limite de tamanho.
 *
 * Arquivo gigante mistura layout, regra de negocio e chamada de rede: a regra fica
 * impossivel de testar sem montar a tela inteira e qualquer merge vira conflito.
 * Mede as linhas de cada .tsx de `src/components` e `src/features` (fora de
 * __tests__ e de `ui`, que e vendor do shadcn).
 *
 * Nao exige zero: fixa o teto em scripts/ci/f415-arquivos-grandes.json e falha se o
 * numero crescer. Rode com --atualizar quando quebrar um arquivo. Relatorio em
 * .qa-report/arquivos-grandes.md.
 */
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const ARQUIVO_TETO = "scripts/ci/f415-arquivos-grandes.json";
const RAIZES = ["src/components", "src/features"];
const REPORT = ".qa-report/arquivos-grandes.md";
const LIMITE = 150;
const AVISO = 300;

export function arquivos(dir, acc = []) {
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) {
      if (nome === "__tests__" || nome === "node_modules" || nome === "ui") continue;
      arquivos(p, acc);
    } else if (nome.endsWith(".tsx") && !nome.endsWith(".test.tsx")) {
      acc.push(p.split("\\").join("/"));
    }
  }
  return acc;
}

export function linhas(path) {
  return readFileSync(path, "utf8").split("\n").length;
}

function varrer() {
  const achados = [];
  for (const raiz of RAIZES) {
    if (!existsSync(raiz)) continue;
    for (const f of arquivos(raiz)) {
      const n = linhas(f);
      if (n > LIMITE) achados.push({ arquivo: f, linhas: n });
    }
  }
  return achados.sort((a, b) => b.linhas - a.linhas);
}

function principal() {
  const achados = varrer();
  const atual = { total: achados.length, limite: LIMITE, por_arquivo: {} };
  for (const a of achados) atual.por_arquivo[a.arquivo] = a.linhas;

  if (!existsSync(".qa-report")) mkdirSync(".qa-report");
  writeFileSync(
    REPORT,
    [
      "# Componentes e paginas acima de " + LIMITE + " linhas (F415/F421)",
      "",
      `Total: **${atual.total}** (acima de ${AVISO} linhas: **${achados.filter((a) => a.linhas > AVISO).length}**)`,
      "",
      "| Arquivo | Linhas |",
      "| --- | --- |",
      ...achados.map((a) => `| ${a.arquivo} | ${a.linhas} |`),
      "",
    ].join("\n")
  );

  if (process.argv.includes("--atualizar")) {
    writeFileSync(ARQUIVO_TETO, JSON.stringify(atual, null, 2) + "\n");
    console.log(`[f415] teto atualizado: ${atual.total} arquivos acima de ${LIMITE}`);
    return 0;
  }

  let teto;
  try {
    teto = JSON.parse(readFileSync(ARQUIVO_TETO, "utf8"));
  } catch {
    console.log(`[f415] ${ARQUIVO_TETO} ausente; rode com --atualizar`);
    return 1;
  }

  if (atual.total > teto.total) {
    console.error(`[f415] ${atual.total} arquivos acima de ${LIMITE} linhas (teto ${teto.total}).`);
    for (const a of achados.filter((a) => (teto.por_arquivo[a.arquivo] || 0) === 0).slice(0, 10)) {
      console.error(`  ${a.linhas} linhas  ${a.arquivo}`);
    }
    console.error(
      "  Extraia a regra de negocio para `services/` ou um hook proprio antes de crescer a tela."
    );
    return 1;
  }

  console.log(`[f415] ok: ${atual.total} acima de ${LIMITE} (teto ${teto.total})`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(principal());
}
