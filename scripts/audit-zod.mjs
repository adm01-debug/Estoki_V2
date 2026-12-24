#!/usr/bin/env node
/**
 * Audit Zod — varre supabase/functions/*//*index.ts e lista quais Edge
 * Functions recebem body (via `req.json()` ou POST/PUT/PATCH) mas NÃO
 * usam Zod para validar. Alimenta o item P0 #2 do plano.
 *
 * Saída: relatório em .qa-report/zod-coverage.md
 * Exit 0 sempre (informativo — não bloqueia CI até P0 #2 concluir).
 */
import { readdirSync, readFileSync, existsSync, mkdirSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";

const FUNCTIONS_DIR = "supabase/functions";
const REPORT_DIR = ".qa-report";

if (!existsSync(FUNCTIONS_DIR)) {
  console.log("[audit-zod] Diretório não encontrado — pulando.");
  process.exit(0);
}

const dirs = readdirSync(FUNCTIONS_DIR).filter((d) => {
  const p = join(FUNCTIONS_DIR, d);
  return statSync(p).isDirectory() && !d.startsWith("_") && d !== "tests";
});

let total = 0;
let withBody = 0;
let withZod = 0;
const missing = [];
const genericos = [];

for (const name of dirs) {
  const file = join(FUNCTIONS_DIR, name, "index.ts");
  if (!existsSync(file)) continue;
  const src = readFileSync(file, "utf8");
  total++;
  // F1 do plano 190: corpoValidado/parseBody/parseMultipart (_shared/http.ts) leem o corpo
  // e validam com Zod numa chamada só, no lugar do antigo `await req.json()` + validateInput.
  // Sem reconhecê-los aqui, cada função migrada sai da conta de `comBody` e derruba o
  // baseline como se tivesse perdido contrato — o inverso do que o refactor fez.
  const hasBody =
    /req\.json\(\)|await\s+req\.text\(\)/.test(src) ||
    /\b(corpoValidado|parseBody|parseMultipart)\s*(<|\()/.test(src);
  if (!hasBody) continue;
  withBody++;
  // Direct zod import OR use of shared validator that internally uses zod.
  // E-008: GenericPayloadSchema (z.record(z.unknown())) aceita qualquer objeto; contá-lo
  // como cobertura fechava o relatório em 100% com dezenas de funções sem contrato.
  // Só import/uso real conta: o comentário "antes usava GenericPayloadSchema" da migração
  // F181 fazia a edge parecer sem contrato e derrubava o baseline inteiro.
  const usaGenerico =
    /import\s*\{[^}]*\bGenericPayloadSchema\b[^}]*\}\s*from/.test(src) ||
    /\bGenericPayloadSchema\s*[,)]/.test(src);
  const hasZod =
    (/from\s+["']https?:\/\/[^"']*zod[^"']*["']/i.test(src) ||
      /from\s+["'][^"']*_shared\/(schemas|validation|http|envelope)[^"']*["']/i.test(src) ||
      /validateInput\s*\(/.test(src) ||
      /\b(corpoValidado|parseBody|parseMultipart)\s*(<|\()/.test(src)) &&
    (!usaGenerico || /\.safeParse\(/.test(src));
  if (hasZod) withZod++;
  else if (usaGenerico) genericos.push(name);
  else missing.push(name);
}

mkdirSync(REPORT_DIR, { recursive: true });
const lines = [
  "# Zod Coverage — Edge Functions",
  "",
  `- Total de functions: **${total}**`,
  `- Com leitura de corpo (req.json/text ou corpoValidado/parseBody/parseMultipart): **${withBody}**`,
  `- Com Zod: **${withZod}**`,
  `- **Schema genérico (GenericPayloadSchema — não valida campo): ${genericos.length}**`,
  `- **Faltando Zod: ${missing.length}**`,
  "",
];
if (genericos.length) {
  lines.push("## Functions com GenericPayloadSchema (contrato vazio)", "");
  lines.push(...genericos.slice(0, 30).map((n) => `- \`${n}\``), "");
  if (genericos.length > 30) lines.push(`_...e mais ${genericos.length - 30}._`, "");
}
if (missing.length) {
  lines.push("## Functions sem validação Zod (top 30)", "");
  lines.push(...missing.slice(0, 30).map((n) => `- \`${n}\``), "");
  if (missing.length > 30) lines.push(`_...e mais ${missing.length - 30}._`, "");
}
writeFileSync(join(REPORT_DIR, "zod-coverage.md"), lines.join("\n").replace(/\n*$/, "") + "\n");
console.log(lines.join("\n"));

// E-008: baseline impede regressao — nenhuma funcao pode passar a usar
// GenericPayloadSchema nem perder Zod sem que o arquivo seja atualizado.
const BASELINE = ".zod-audit-baseline.json";
const atual = {
  functions: total,
  comBody: withBody,
  comZod: withZod,
  genericos: genericos.length,
  faltandoZod: missing.length,
};
if (process.argv.includes("--write-baseline")) {
  writeFileSync(BASELINE, JSON.stringify(atual, null, 2) + "\n");
  console.log(`\n[audit-zod] baseline gravado em ${BASELINE}`);
  process.exit(0);
}
if (!existsSync(BASELINE)) {
  console.log(`\n[audit-zod] baseline ausente — rode com --write-baseline`);
  process.exit(0);
}
const base = JSON.parse(readFileSync(BASELINE, "utf8"));
const pior = [];
if (atual.comZod < base.comZod) pior.push(`comZod caiu ${base.comZod} -> ${atual.comZod}`);
if (atual.genericos > base.genericos)
  pior.push(`GenericPayloadSchema subiu ${base.genericos} -> ${atual.genericos}`);
if (atual.faltandoZod > base.faltandoZod)
  pior.push(`sem Zod subiu ${base.faltandoZod} -> ${atual.faltandoZod}`);
if (pior.length) {
  console.error(`\n[audit-zod] REGRESSAO DE CONTRATO:\n  - ` + pior.join("\n  - "));
  process.exit(1);
}
console.log("\n[audit-zod] baseline respeitado (sem regressao).");
