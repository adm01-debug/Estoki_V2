#!/usr/bin/env node
/**
 * F068: nenhuma query de lista pode crescer sem limite.
 *
 * O PostgREST devolve no maximo 1000 linhas por request e nao avisa: uma tela que
 * filtra no cliente recebe um recorte silencioso e mostra numero errado. A regra
 * aqui nao exige .limit() em tudo (parte das queries e de tabela de configuracao,
 * com poucas dezenas de linhas), ela proibe AUMENTAR o numero de queries sem
 * limite: o teto abaixo e o medido no commit que introduziu a guarda.
 *
 * Quando alguem corrigir queries, rode com --atualizar para baixar o teto.
 * Usa somente node (sem ts-morph) para rodar no job de contratos, que nao instala
 * dependencias.
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ARQUIVO_TETO = "scripts/ci/f068-queries-sem-limite.json";
const RAIZ = "src";

function arquivos(dir, acc = []) {
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (nome === "__tests__" || nome === "node_modules") continue;
      arquivos(p, acc);
    } else if (/\.(ts|tsx)$/.test(nome) && !/\.test\.(ts|tsx)$/.test(nome)) {
      acc.push(p);
    }
  }
  return acc;
}

// Recorta a janela entre o .from('x') e o fim da cadeia (proximo .from/, ; ou }).
// `.from()` de escrita (`insert`/`update`/`upsert`/`delete`) nao e' query de lista: sem o
// `continue` o laco seguia e capturava o `.from()` de escrita seguinte, e o bloco sem
// `.select()` era contado como leitura sem limite (falso positivo que inflava o teto).
function queries(s) {
  const out = [];
  const re = /\.from\(\s*['"]([a-z_]+)['"]\s*\)/g;
  let m;
  while ((m = re.exec(s))) {
    const abre = s.indexOf("(", m.index);
    let nivel = 0;
    let fecha = abre;
    for (let i = abre; i < s.length; i++) {
      if (s[i] === "(") nivel++;
      else if (s[i] === ")") {
        nivel--;
        if (nivel === 0) {
          fecha = i;
          break;
        }
      }
    }
    const resto = s.slice(fecha + 1, fecha + 601);
    const fim = resto.search(/\.from\(|;\s*\n|\n\s*\}/);
    // `.from(...).insert/update/upsert/delete(...)` nao e' leitura, mesmo com `.select()` depois
    // (o `select("id")` final so confere a linha afetada). Sem este corte o `.from()` de escrita
    // abria uma janela que engolia a leitura seguinte — falso positivo que inflava o teto.
    if (/^\s*\.\s*(insert|update|upsert|delete)\s*\(/.test(resto)) continue;
    // Comentario entre o `.from()` e a escrita empurra o `.update(` para fora do teste acima.
    const semComentario = resto.replace(/\/\/[^\n]*\n/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
    if (/^\s*\.\s*(insert|update|upsert|delete)\s*\(/.test(semComentario)) continue;
    const bloco = fim === -1 ? resto : resto.slice(0, fim);
    // `select("*", { count: "exact" })` e' a marca de leitura paginada por tela: o `.range()`
    // costuma vir num `query` reatribuido depois, fora da janela de 600 caracteres.
    if (/\.select\(\s*["'`][^"'`]*["'`]\s*,\s*\{\s*count:/.test(bloco)) continue;
    out.push({ tabela: m[1], bloco, posicao: m.index });
  }
  return out;
}

// `buscarPaginado((de, ate) => ...)` pagina por dentro do callback: o `.range(de, ate)` fica
// no fim do bloco, que pode estar a mais de 600 caracteres do `.from()`. Sem esta checagem
// toda lista paginada pela casa continuava contada como sem limite e o teto nunca chegava a zero.
/** A consulta e' passada a `buscarPaginado`, que aplica `.range()` por dentro. */
function alimentaPaginado(s, posicao) {
  const abre = s.lastIndexOf("buscarPaginado", posicao);
  if (abre === -1) return false;
  const fecha = s.indexOf(");", posicao);
  return fecha === -1 || abre < fecha;
}

const semLimite = [];
for (const f of arquivos(RAIZ)) {
  const s = readFileSync(f, "utf8");
  for (const q of queries(s)) {
    if (!q.bloco.includes(".select(")) continue;
    if (q.bloco.includes(".limit(") || q.bloco.includes(".range(")) continue;
    // `.in("id", ids)` le um conjunto que a chamada ja fechou: nao cresce com o tempo.
    if (q.bloco.includes(".in(")) continue;
    if (alimentaPaginado(s, q.posicao)) continue;
    if (q.bloco.includes("single()") || q.bloco.includes("maybeSingle()")) continue;
    if (q.bloco.includes("csv()") || q.bloco.includes("count:")) continue;
    semLimite.push(`${f}::${q.tabela}`);
  }
}

const atual = { total: semLimite.length, por_arquivo: {} };
for (const chave of semLimite) {
  const f = chave.split("::")[0];
  atual.por_arquivo[f] = (atual.por_arquivo[f] || 0) + 1;
}

if (process.argv.includes("--atualizar")) {
  writeFileSync(ARQUIVO_TETO, JSON.stringify(atual, null, 2) + "\n");
  console.log(`[f068] teto atualizado: ${atual.total} queries sem limite`);
  process.exit(0);
}

let teto;
try {
  teto = JSON.parse(readFileSync(ARQUIVO_TETO, "utf8"));
} catch {
  console.log(`[f068] ${ARQUIVO_TETO} ausente; rode com --atualizar`);
  process.exit(1);
}

const piores = Object.entries(atual.por_arquivo)
  .filter(([f, n]) => n > (teto.por_arquivo[f] || 0))
  .sort((a, b) => b[1] - a[1]);

if (atual.total > teto.total) {
  console.error(
    `[f068] ${atual.total} queries de lista sem .limit()/.range() (teto ${teto.total}).`
  );
  for (const [f, n] of piores.slice(0, 10)) {
    console.error(`  ${n} (era ${teto.por_arquivo[f] || 0})  ${f}`);
  }
  console.error(
    "  Corrija com .limit(n) quando a tela filtra no cliente, ou .range() na paginacao."
  );
  process.exit(1);
}

const ganho = teto.total - atual.total;
console.log(
  `[f068] ok: ${atual.total} sem limite (teto ${teto.total}` +
    (ganho > 0 ? `, reducao de ${ganho} - rode --atualizar para baixar o teto` : "") +
    ")"
);
