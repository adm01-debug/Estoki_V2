#!/usr/bin/env node
/**
 * Ensaia TODAS as migrations de supabase/migrations/ num Postgres descartavel,
 * em ordem de nome, e diz exatamente em qual arquivo cada uma aborta.
 *
 * Por que isso existe: as migrations deste repo nunca foram reexecutadas num banco
 * vazio. Sem isso, "a pasta reconstroi o banco" e so uma hipotese — e e a hipotese
 * em que a etapa 002 do plano das 300 (baseline) se apoia. Aqui ela e medida.
 *
 * NUNCA aponta para producao: o alvo vem de PGDATABASE/PGHOST e o script recusa
 * rodar se a string de conexao mencionar supabase.co ou pooler.supabase.com.
 *
 * Uso:
 *   node scripts/ci/migrations-replay.mjs                   # para no 1o erro
 *   node scripts/ci/migrations-replay.mjs --continuar        # tenta todas e lista
 *   node scripts/ci/migrations-replay.mjs --json             # saida para CI
 *   node scripts/ci/migrations-replay.mjs --continuar --check # falha so em REGRESSAO
 *   node scripts/ci/migrations-replay.mjs --continuar --write-baseline
 *
 * O modo `--check` compara com `.migrations-replay-baseline.json`. Depois da etapa 202
 * (baseline do schema de producao) `supabase/migrations/` tem um arquivo so — o dump
 * — e o historico fica em `_history/`, que NAO e reexecutado de proposito: ele criou
 * o schema que o dump ja descreve. O gate protege duas coisas: o baseline continua
 * aplicando no zero, e toda migration NOVA precisa aplicar em cima dele. Migration
 * nova que nao replaya derruba o CI, e arquivo que sai da lista exige atualizar o
 * baseline — do mesmo jeito que o `i18n:hardcoded`.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const DIR = "supabase/migrations"; // `_history/` fica fora: o historico nao e reexecutado (etapa 202)
const BOOTSTRAP = "scripts/ci/pg-bootstrap.sql";
const RELATORIO = ".qa-report/migrations-replay.md";

const args = process.argv.slice(2);
const continuar = args.includes("--continuar");
const comoJson = args.includes("--json");
const checar = args.includes("--check");
const gravarBaseline = args.includes("--write-baseline");
const BASELINE = ".migrations-replay-baseline.json";

const alvo = [process.env.PGHOST, process.env.PGDATABASE, process.env.DATABASE_URL]
  .filter(Boolean)
  .join(" ");
if (/supabase\.co|pooler\.supabase\.com/i.test(alvo)) {
  console.error(
    "[replay] RECUSADO: a conexao aponta para um projeto Supabase. Este script so roda em Postgres descartavel."
  );
  process.exit(2);
}

const psql = (sqlFile, extra = []) =>
  execFileSync(
    "psql",
    ["-v", "ON_ERROR_STOP=1", "-X", "-q", "--no-psqlrc", ...extra, "-f", sqlFile],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
  );

const arquivos = readdirSync(DIR)
  .filter((f) => f.endsWith(".sql"))
  .sort();

if (!arquivos.length) {
  console.error(`[replay] nenhuma migration em ${DIR}`);
  process.exit(1);
}

process.stdout.write(`[replay] bootstrap do ambiente (${BOOTSTRAP})\n`);
try {
  psql(BOOTSTRAP);
} catch (e) {
  console.error(
    "[replay] o bootstrap falhou — o ambiente de ensaio esta errado, nao as migrations"
  );
  console.error(String(e.stderr || e.message).trim());
  process.exit(2);
}

const falhas = [];
let aplicadas = 0;

for (const nome of arquivos) {
  try {
    psql(join(DIR, nome));
    aplicadas++;
  } catch (e) {
    const bruto = String(e.stderr || e.message).trim();
    // Primeira linha de erro do psql: `psql:arquivo:LINHA: ERROR:  <mensagem>`
    const linha =
      bruto.split("\n").find((l) => /ERROR:/.test(l)) ?? bruto.split("\n")[0] ?? "(sem saida)";
    const codigo = /ERROR:\s+([^\n]+)/.exec(linha)?.[1] ?? linha;
    falhas.push({ arquivo: nome, erro: codigo.slice(0, 400) });
    if (!continuar) break;
  }
}

const resumo = {
  total: arquivos.length,
  aplicadas,
  falhas: falhas.length,
  primeiraFalha: falhas[0]?.arquivo ?? null,
  detalhe: falhas,
};

mkdirSync(".qa-report", { recursive: true });
const md = [
  "# Replay das migrations num Postgres descartavel",
  "",
  `- Migrations em \`${DIR}\`: **${resumo.total}**`,
  `- Aplicadas sem erro: **${resumo.aplicadas}**`,
  `- Abortaram: **${resumo.falhas}**`,
  "",
];
/**
 * Deixa a mensagem do Postgres segura dentro de uma celula de tabela Markdown.
 * A ordem importa: escapar `|` antes da barra invertida transformaria o `\\|`
 * recem-criado em `\\\\|`, que renderiza a barra e volta a quebrar a celula.
 * Quebra de linha vira espaco porque uma linha de tabela nao pode conter `\n`.
 */
const celula = (texto) =>
  texto.replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();

if (falhas.length) {
  md.push("## Onde aborta", "", "| Arquivo | Erro |", "| --- | --- |");
  for (const f of falhas) md.push(`| \`${celula(f.arquivo)}\` | ${celula(f.erro)} |`);
  md.push("");
} else {
  md.push("A pasta reconstroi o schema do zero sem erro.", "");
}
writeFileSync(RELATORIO, `${md.join("\n").replace(/\n*$/, "")}\n`);

if (comoJson) console.log(JSON.stringify(resumo, null, 2));
else {
  console.log(md.join("\n"));
  console.log(`relatorio em ${RELATORIO}`);
}

const atual = { total: resumo.total, falhas: falhas.map((f) => f.arquivo).sort() };

if (gravarBaseline) {
  if (!continuar) {
    console.error("[replay] --write-baseline exige --continuar (senao a lista para no 1o erro)");
    process.exit(2);
  }
  writeFileSync(BASELINE, `${JSON.stringify(atual, null, 2)}\n`);
  console.log(`[replay] baseline gravado em ${BASELINE} (${atual.falhas.length} arquivos)`);
  process.exit(0);
}

if (checar) {
  if (!continuar) {
    console.error("[replay] --check exige --continuar");
    process.exit(2);
  }
  let base;
  try {
    base = JSON.parse(readFileSync(BASELINE, "utf8"));
  } catch {
    console.error(`[replay] ${BASELINE} ausente — rode com --continuar --write-baseline`);
    process.exit(2);
  }
  const conhecidas = new Set(base.falhas ?? []);
  const novas = atual.falhas.filter((f) => !conhecidas.has(f));
  const corrigidas = [...conhecidas].filter((f) => !atual.falhas.includes(f));
  if (novas.length) {
    console.error(`[replay] REGRESSAO: ${novas.length} migration(s) nova(s) que nao replayam:`);
    for (const f of novas) console.error(`  - ${f}`);
    process.exit(1);
  }
  if (corrigidas.length) {
    console.error(
      `[replay] ${corrigidas.length} migration(s) do baseline agora replayam. Atualize o baseline:`
    );
    for (const f of corrigidas) console.error(`  - ${f}`);
    console.error("  node scripts/ci/migrations-replay.mjs --continuar --write-baseline");
    process.exit(1);
  }
  console.log(
    `[replay] sem regressao (${atual.falhas.length} falhas conhecidas, iguais ao baseline)`
  );
  process.exit(0);
}

process.exit(falhas.length ? 1 : 0);
