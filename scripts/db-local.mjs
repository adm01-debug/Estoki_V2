#!/usr/bin/env node
/**
 * Alvos `db:*:local` — aplica DDL apenas em um Postgres descartavel.
 *
 * O projeto linkado do repo (supabase/config.toml) e PRODUCAO. Por isso o alvo
 * `db:*` cru saiu do package.json: aqui o host e conferido antes de qualquer
 * chamada a CLI, e sem `SUPABASE_DB_URL` nada roda.
 */
import { spawnSync } from "node:child_process";

const REF_PRODUCAO = "ookjbflsnoefnsixrspc";

const subcomandos = {
  migrate: ["db", "push"],
  seed: ["db", "seed"],
  reset: ["db", "reset"],
};

export function hostDeProducao(url) {
  if (!url) return false;
  let host;
  try {
    host = new URL(url).hostname;
  } catch {
    return true;
  }
  return host.includes(REF_PRODUCAO);
}

export function validarAlvo(url) {
  if (!url) {
    return "SUPABASE_DB_URL nao definida. Aponte para um Postgres descartavel (ex.: supabase start).";
  }
  if (hostDeProducao(url)) {
    return `SUPABASE_DB_URL aponta para o projeto de PRODUCAO (${REF_PRODUCAO}). DDL em producao entra por migration na PR, nunca por este script.`;
  }
  return null;
}

function main(argv) {
  const acao = argv[0];
  const flags = subcomandos[acao];
  if (!flags) {
    console.error(`Uso: node scripts/db-local.mjs <${Object.keys(subcomandos).join("|")}>`);
    return 1;
  }

  const problema = validarAlvo(process.env.SUPABASE_DB_URL);
  if (problema) {
    console.error(`\u274c ${problema}`);
    return 1;
  }

  const resultado = spawnSync(
    "npx",
    ["--yes", "supabase", ...flags, "--db-url", process.env.SUPABASE_DB_URL],
    { stdio: "inherit" }
  );
  return resultado.status ?? 1;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"))) {
  process.exit(main(process.argv.slice(2)));
}
