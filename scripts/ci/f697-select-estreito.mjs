#!/usr/bin/env node
/**
 * F697 ? select("*") traz a tabela inteira.
 *
 * `.select("*")` devolve todas as colunas de uma linha, inclusive blob/Json de
 * anexo e o que a tela nunca mostra: peso de trafego no PostgREST, cache do
 * cliente maior e mudanca de schema quebra o contrato sem ninguem notar. O certo
 * e listar as colunas que a funcao realmente usa.
 *
 * Nao exige zero (68 chamadas ainda trazem a tabela inteira): fixa o teto em
 * scripts/ci/f697-select-estreito.json e falha se o numero crescer. Rode com
 * --atualizar quando estreitar uma consulta. Relatorio em .qa-report/select-estreito.md.
 */
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const ARQUIVO_TETO = "scripts/ci/f697-select-estreito.json";
const RAIZ = "src";
const REPORT = ".qa-report/select-estreito.md";

export function arquivos(dir, acc = []) {
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) {
      if (nome === "__tests__" || nome === "node_modules") continue;
      arquivos(p, acc);
    } else if (/\.(ts|tsx)$/.test(nome) && !/\.test\.(ts|tsx)$/.test(nome)) {
      acc.push(p.split("\\").join("/"));
    }
  }
  return acc;
}

const RE = /\.select\(\s*["'`]\*\s*["'`]\s*[,)]/g;

export function achados(s, arquivo) {
  const out = [];
  let m;
  RE.lastIndex = 0;
  while ((m = RE.exec(s))) {
    const linha = s.slice(0, m.index).split("\n").length;
    out.push({ arquivo, linha });
  }
  return out;
}

function principal() {
  const lista = [];
  for (const f of arquivos(RAIZ)) lista.push(...achados(readFileSync(f, "utf8"), f));

  const atual = { total: lista.length, por_arquivo: {} };
  for (const a of lista) atual.por_arquivo[a.arquivo] = (atual.por_arquivo[a.arquivo] || 0) + 1;

  if (!existsSync(".qa-report")) mkdirSync(".qa-report");
  writeFileSync(
    REPORT,
    [
      "# Consultas que trazem a tabela inteira (F697)",
      "",
      `Total: **${atual.total}**`,
      "",
      "| Arquivo | Linha |",
      "| --- | --- |",
      ...lista.map((a) => `| ${a.arquivo} | ${a.linha} |`),
      "",
    ].join("\n")
  );

  if (process.argv.includes("--atualizar")) {
    writeFileSync(ARQUIVO_TETO, JSON.stringify(atual, null, 2) + "\n");
    console.log(`[f697] teto atualizado: ${atual.total} select("*")`);
    return 0;
  }

  let teto;
  try {
    teto = JSON.parse(readFileSync(ARQUIVO_TETO, "utf8"));
  } catch {
    console.log(`[f697] ${ARQUIVO_TETO} ausente; rode com --atualizar`);
    return 1;
  }

  if (atual.total > teto.total) {
    console.error(`[f697] ${atual.total} chamadas trazem a tabela inteira (teto ${teto.total}).`);
    for (const [f, n] of Object.entries(atual.por_arquivo)
      .filter(([f, n]) => n > (teto.por_arquivo[f] || 0))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)) {
      console.error(`  ${n} (era ${teto.por_arquivo[f] || 0})  ${f}`);
    }
    console.error('  Troque por .select("id, nome, status") com as colunas que a tela usa.');
    return 1;
  }

  console.log(`[f697] ok: ${atual.total} select("*") (teto ${teto.total})`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(principal());
}
