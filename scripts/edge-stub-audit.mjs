#!/usr/bin/env node
/**
 * Guard de casca (stub) nas edge functions — falha só em REGRESSÃO.
 *
 * Casca = a função devolve o próprio body com selo de sucesso e nunca toca o WMS
 * (`.from(`/`.rpc(`). Quem classifica é o `classificar()`/`medir()` de
 * scripts/edge-functions/medir-stubs.mjs — este script não tem régua própria, para
 * não existirem duas fontes da verdade.
 *
 * Duas regras:
 *   1. casca NOVA (não listada em `.edge-stub-baseline.json`) → exit 1;
 *   2. casca PUBLICADA → exit 1 sempre, sem baseline. Medido em 02/12/2026 o
 *      conjunto está vazio (as duas últimas, auth-session-list e
 *      auth-session-revoke, saíram na #503), então nasce com tolerância zero.
 * Encolher o conjunto nunca falha — e deve ser seguido de `--update`.
 *
 * `_shared/` e `tests/` ficam fora (não são funções): `medir()` já ignora `_*`.
 *
 * Uso:
 *   node scripts/edge-stub-audit.mjs           # verifica vs baseline
 *   node scripts/edge-stub-audit.mjs --update  # regrava o baseline
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { medir } from "./edge-functions/medir-stubs.mjs";

const BASELINE = ".edge-stub-baseline.json";
const REPORT_DIR = ".qa-report";
const REPORT_FILE = `${REPORT_DIR}/edge-stub-audit.md`;
const UPDATE = process.argv.includes("--update");

function publicadas() {
  try {
    const banco = JSON.parse(readFileSync("inventario/estado/banco.json", "utf8"));
    return (banco.edge_functions?.publicadas ?? []).map((f) =>
      typeof f === "string" ? f : f.slug
    );
  } catch {
    // Sem o inventário não há como saber o que está no ar: nenhuma função é
    // tratada como publicada, e a regra 2 não reprova por falta de dado.
    return [];
  }
}

const medicao = medir(undefined, publicadas());
const cascas = Object.entries(medicao.funcoes)
  .filter(([, f]) => f.tipo === "stub")
  .map(([slug, f]) => ({ slug, publicada: Boolean(f.publicada) }));
const slugs = cascas.map((c) => c.slug).sort();
const cascasPublicadas = cascas
  .filter((c) => c.publicada)
  .map((c) => c.slug)
  .sort();

if (UPDATE) {
  writeFileSync(
    BASELINE,
    JSON.stringify(
      { total: slugs.length, generatedAt: new Date().toISOString(), funcoes: slugs },
      null,
      2
    ) + "\n"
  );
  console.log(`[edge-stub] baseline atualizado: ${slugs.length} cascas.`);
  process.exit(0);
}

let baseline = { funcoes: [] };
if (existsSync(BASELINE)) baseline = JSON.parse(readFileSync(BASELINE, "utf8"));
else console.warn(`[edge-stub] sem baseline — nada a comparar (${slugs.length} cascas hoje).`);

const conhecidas = new Set(baseline.funcoes ?? []);
const novas = slugs.filter((s) => !conhecidas.has(s));
const removidas = (baseline.funcoes ?? []).filter((s) => !slugs.includes(s));

mkdirSync(REPORT_DIR, { recursive: true });
const linhas = [
  "# edge-stub-audit",
  "",
  `Gerado em ${medicao.gerado_em}.`,
  "",
  `- funções medidas: ${medicao.total}`,
  `- cascas hoje: ${slugs.length} (baseline: ${conhecidas.size})`,
  `- cascas publicadas: ${cascasPublicadas.length}`,
  "",
  "## Cascas novas (reprovam)",
  "",
  novas.length ? novas.map((s) => `- ${s}`).join("\n") : "_nenhuma_",
  "",
  "## Cascas publicadas (reprovam)",
  "",
  cascasPublicadas.length ? cascasPublicadas.map((s) => `- ${s}`).join("\n") : "_nenhuma_",
  "",
  "## Saíram do baseline (ok — rode --update)",
  "",
  removidas.length ? removidas.map((s) => `- ${s}`).join("\n") : "_nenhuma_",
  "",
];
writeFileSync(REPORT_FILE, linhas.join("\n"));

console.log(
  `[edge-stub] ${slugs.length} cascas em ${medicao.total} funcoes; relatorio em ${REPORT_FILE}`
);
if (removidas.length) {
  console.log(`[edge-stub] ${removidas.length} sairam do baseline: ${removidas.join(", ")}`);
}

if (novas.length || cascasPublicadas.length) {
  if (novas.length) console.error(`[edge-stub] casca NOVA: ${novas.join(", ")}`);
  if (cascasPublicadas.length) {
    console.error(
      `[edge-stub] casca PUBLICADA (no ar devolvendo eco): ${cascasPublicadas.join(", ")}`
    );
  }
  console.error(
    "[edge-stub] implemente a funcao, ou rode `node scripts/edge-stub-audit.mjs --update` se a casca for intencional e NAO estiver publicada."
  );
  process.exit(1);
}

console.log("[edge-stub] sem regressao.");
process.exit(0);
