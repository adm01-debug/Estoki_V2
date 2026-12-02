#!/usr/bin/env node
/**
 * E-019 do PLANO_190: troca o 400 genérico da validacao pelo 422 do envelope.
 *
 * Antes (145 funcoes):
 *   if (!v.success) return new Response(JSON.stringify(v), { status: 400, headers });
 * Depois:
 *   if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
 *
 * Por que 422 e nao 400: JSON legivel que viola o schema e erro de campo, nao
 * requisicao malformada. Com 400 o front nao consegue marcar o input errado.
 *
 * Aplica so quando o bloco casa 100% com um dos padroes conhecidos; todo o
 * resto e listado como recusa, com motivo, em vez de ser reescrito no escuro.
 *
 *   node scripts/codemod-422.mjs            # lista o que faria
 *   node scripts/codemod-422.mjs --apply    # grava
 *   node scripts/codemod-422.mjs --json     # saida legivel por maquina
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const RAIZ = "supabase/functions";
const IMPORT_ENVELOPE = 'import { semValidacao } from "../_shared/envelope.ts";';
const IMPORT_HTTP = 'import { semValidacao } from "../_shared/http.ts";';

const PADROES = [
  {
    nome: "v-uma-linha",
    re: /if \(!v\.success\) return new Response\(JSON\.stringify\(v\), \{ status: 400, headers \}\);/g,
  },
  {
    nome: "v-multilinha",
    re: /if \(!v\.success\) \{\s*return new Response\(JSON\.stringify\(v\), \{\s*status: 400,\s*headers: \{\s*(?:[^}]|\{[^{}]*\})*,?\s*\}\s*\);\s*\}/g,
  },
  {
    // { error: v.error, details: v.details } multilinha
    nome: "v-erro-details-multilinha",
    re: /if \(!v\.success\) \{\s*return new Response\(JSON\.stringify\(\{ error: v\.error, details: v\.details \}\), \{\s*status: 400,\s*headers: \{\s*(?:[^}]|\{[^{}]*\})*,?\s*\}\s*\);\s*\}/g,
  },
  {
    // { error: v.error, details: v.details } em uma linha
    nome: "v-erro-details-uma-linha",
    re: /if \(!v\.success\)\s*return new Response\(JSON\.stringify\(\{ error: v\.error, details: v\.details \}\), \{(?:[^}]|\{[^{}]*\})*status: 400(?:[^}]|\{[^{}]*\})*\}\);/g,
  },
  {
    // if (!v.success) quebrado em duas linhas
    nome: "v-if-quebrado-multilinha",
    re: /if \(!v\.success\)\s*return new Response\(JSON\.stringify\(v\), \{\s*status: 400,\s*headers: \{\s*(?:[^}]|\{[^{}]*\})*,?\s*\}\s*\);/g,
  },
  {
    // mesma variante para __v
    nome: "__v-if-quebrado-multilinha",
    re: /if \(!__v\.success\)\s*return new Response\(JSON\.stringify\(__v\), \{\s*status: 400,\s*headers: \{\s*(?:[^}]|\{[^{}]*\})*,?\s*\}\s*\);/g,
  },
  {
    nome: "__v-uma-linha",
    re: /if \(!__v\.success\) return new Response\(JSON\.stringify\(__v\), \{ status: 400, headers: \{(?:[^}]|\{[^{}]*\})*\} \}\);/g,
  },
];

function corpo(valor) {
  return `if (!${valor}.success) return semValidacao(req, ${valor}.details ?? {}, "Dados invalidos");`;
}

/** Substitui todos os padroes conhecidos. Devolve o texto e quantos casaram. */
export function converter(texto) {
  let saida = texto;
  let trocas = 0;
  for (const { re } of PADROES) {
    saida = saida.replace(re, (m) => {
      trocas += 1;
      return corpo(m.includes("__v") ? "__v" : "v");
    });
  }
  return { texto: saida, trocas };
}

/** Garante um import unico, reaproveitando o de http.ts quando existir. */
export function garantirImport(texto) {
  if (/from "\.\.\/_shared\/http\.ts"/.test(texto)) return texto;
  if (texto.includes(IMPORT_ENVELOPE)) return texto;
  const linhas = texto.split("\n");
  let ultimo = -1;
  for (let i = 0; i < linhas.length; i++) {
    if (/^import .* from "\.\.\/_shared\/[a-z-]+\.ts";$/.test(linhas[i])) ultimo = i;
  }
  if (ultimo === -1) {
    const primeiro = linhas.findIndex((l) => /^import /.test(l));
    if (primeiro === -1) return `${IMPORT_ENVELOPE}\n${texto}`;
    linhas.splice(primeiro, 0, IMPORT_ENVELOPE);
    return linhas.join("\n");
  }
  linhas.splice(ultimo + 1, 0, IMPORT_ENVELOPE);
  return linhas.join("\n");
}

function funcoes() {
  return readdirSync(RAIZ, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
    .map((d) => d.name)
    .filter((n) => existsSync(join(RAIZ, n, "index.ts")))
    .sort();
}

function motivoRecusa(texto) {
  if (!/validateInput/.test(texto)) return "nao usa validateInput";
  if (!/JSON\.stringify\((v|__v)\)/.test(texto)) return "sem o bloco canonico";
  return "bloco com formato fora dos 3 padroes (revisar a mao)";
}

function principal() {
  const aplicar = process.argv.includes("--apply");
  const json = process.argv.includes("--json");
  const convertidas = [];
  const recusadas = [];
  let totalTrocas = 0;

  for (const fn of funcoes()) {
    const caminho = join(RAIZ, fn, "index.ts");
    const original = readFileSync(caminho, "utf8");
    const { texto, trocas } = converter(original);

    if (trocas === 0) {
      if (/validateInput/.test(original) || /JSON\.stringify\((v|__v)\)/.test(original)) {
        recusadas.push({ funcao: fn, motivo: motivoRecusa(original) });
      }
      continue;
    }

    const final = garantirImport(texto);
    convertidas.push({ funcao: fn, trocas });
    totalTrocas += trocas;
    if (aplicar) writeFileSync(caminho, final);
  }

  if (json) {
    console.log(JSON.stringify({ aplicar, convertidas, recusadas, totalTrocas }, null, 2));
    return;
  }

  console.log(
    `${aplicar ? "APLICADO" : "SIMULACAO"} — ${trocas_fmt(totalTrocas)} em ${convertidas.length} funcoes`
  );
  console.log(`recusadas: ${recusadas.length}`);
  for (const r of recusadas) console.log(`  - ${r.funcao}: ${r.motivo}`);
  if (!aplicar) console.log("\nuse --apply para gravar");
}

function trocas_fmt(n) {
  return `${n} bloco${n === 1 ? "" : "s"}`;
}

if (process.argv[1] && process.argv[1].endsWith("codemod-422.mjs")) principal();
