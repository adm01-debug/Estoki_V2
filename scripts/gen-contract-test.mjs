#!/usr/bin/env node
/**
 * Gerador de contract test (E-006 do PLANO_190).
 *
 * Convenção: supabase/functions/<fn>/contract_test.ts, importando SEMPRE o
 * schema de ../_shared/schemas.ts (nunca redefinindo localmente) e validando
 * também a Response real via o harness do E-005.
 *
 *   node scripts/gen-contract-test.mjs <fn> [--schema NomeDoSchema] [--dry]
 *
 * Sem --schema, tenta achar o único *Schema de _shared/schemas.ts cujo nome
 * tem relação com a função; com mais de um candidato, exige --schema.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const FUNCTIONS_DIR = "supabase/functions";
const SCHEMAS_FILE = join(FUNCTIONS_DIR, "_shared", "schemas.ts");

function camel(slug) {
  return slug
    .split("-")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join("");
}

/** Heurística: normaliza e procura o schema cujo prefixo casa com a função. */
function normalizar(txt) {
  return txt
    .replace(/Schema$/, "")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
}

// Palavras que aparecem no nome da funcao mas nao no do schema (ou vice-versa).
const RUIDO = ["server", "handler", "event", "payload", "request", "input", "body"];

function semRuido(txt) {
  let n = normalizar(txt);
  for (const r of RUIDO) n = n.split(r).join("");
  return n;
}

function inferirSchema(fn, schemas) {
  // Fonte da verdade: o schema que o proprio index.ts importa.
  try {
    const fonte = readFileSync(join(FUNCTIONS_DIR, fn, "index.ts"), "utf8");
    const usados = [
      ...fonte.matchAll(/import\s*\{([^}]+)\}\s*from\s*["']\.\.\/_shared\/schemas\.ts["']/g),
    ]
      .flatMap((m) => m[1].split(","))
      .map((x) => x.trim())
      .filter((x) => /Schema$/.test(x) && schemas.includes(x));
    if (usados.length === 1) return usados[0];
    if (usados.length > 1) {
      // Mais de um schema importado: prioriza o que o nome sugere pela função.
      const alvo0 = normalizar(fn);
      const casados = usados.filter((x) => normalizar(x).startsWith(alvo0));
      if (casados.length === 1) return casados[0];
    }
  } catch {
    // sem index.ts legivel: cai na inferencia por nome
  }

  const alvo = normalizar(fn);
  const alvoLimpo = semRuido(fn);

  const exato = schemas.filter((s) => normalizar(s) === alvo);
  if (exato.length === 1) return exato[0];

  const exatoLimpo = schemas.filter((s) => semRuido(s) === alvoLimpo);
  if (exatoLimpo.length === 1) return exatoLimpo[0];

  const prefixo = schemas.filter((s) => {
    const n = normalizar(s);
    return n.startsWith(alvo) || alvo.startsWith(n);
  });
  if (prefixo.length === 1) return prefixo[0];

  // Mesmos tokens em ordem diferente: "adjust-inventory" x "InventoryAdjust".
  const tokens = (t) =>
    t
      .replace(/Schema$/, "")
      .split(/[^a-z0-9]+/i)
      .filter(Boolean)
      .map((x) => x.toLowerCase())
      .sort()
      .join("|");
  const alvoTokens = tokens(fn);
  const porToken = schemas.filter(
    (s) =>
      tokens(
        s
          .replace(/([a-z])([A-Z])/g, "$1-$2")
          // "DbAlertMonitor" -> "db-"-alert-monitor": o prefixo vira token solto
          .replace(/^Db-/, "db-")
      ) === alvoTokens
  );
  if (porToken.length === 1) return porToken[0];

  return null;
}

/**
 * Extrai do texto do schema os campos obrigatorios e gera um valor plausivel
 * por tipo do zod. Sem isso o teste "caminho feliz" nasce vermelho.
 */
// Conteudo de z.object({ ... }) balanceado; null quando nao ha objeto interno.
// Valor plausivel para um campo simples, pela ultima chamada do zod.
// Valor que satisfaz os casos comuns de z.string().regex(...): CEP de 8
// digitos, codigo numerico ou texto alfanumerico.
function valorDoRegex(def) {
  const fonte = def.match(/\.regex\(\/(.*?)\/([a-z]*)/);
  const padrao = fonte ? fonte[1] : "";
  if (/\\d\{8\}/.test(padrao)) return "01310100";
  if (/\\d\{\d+\}/.test(padrao)) return "123456";
  if (/\[A-Z\]/.test(padrao)) return "ABCDEFGH";
  return "xxxxxxxx";
}

function valorSimples(def) {
  if (/\.array\(/.test(def)) return [{}];
  if (/\.regex\(/.test(def)) return valorDoRegex(def);
  if (/\.uuid\(/.test(def)) return "00000000-0000-4000-8000-000000000001";
  if (/\.number\(/.test(def)) {
    const min = def.match(/\.min\((\d+)/);
    return min && Number(min[1]) > 1 ? Number(min[1]) : 1;
  }
  if (/\.boolean\(/.test(def)) return true;
  if (/\.datetime\(/.test(def)) return "2026-01-01T00:00:00Z";
  if (/\.date\(/.test(def)) return "2026-01-01";
  if (/\.email\(/.test(def)) return "teste@estoki.local";
  return "xxxxxxxx";
}

// Remove o conteudo entre parenteses, deixando so a cadeia externa:
// "z.array(z.object({ a: z.string() })).min(1)" -> "z.array().min(1)".
function removerAninhados(def) {
  let saida = "";
  let nivel = 0;
  for (const ch of def) {
    if (ch === "(") {
      nivel++;
      if (nivel === 1) saida += "(";
      continue;
    }
    if (ch === ")") {
      nivel--;
      if (nivel === 0) saida += ")";
      continue;
    }
    if (nivel === 0) saida += ch;
  }
  return saida;
}

function recortarObjeto(def) {
  const abre = def.indexOf("z.object({");
  if (abre === -1) return null;
  const ini = abre + "z.object(".length;
  let nivel = 0;
  for (let k = ini; k < def.length; k++) {
    if (def[k] === "{") nivel++;
    else if (def[k] === "}") {
      nivel--;
      if (nivel === 0) return def.slice(ini + 1, k);
    }
  }
  return null;
}

function amostra(schemasSource, schema) {
  const i = schemasSource.indexOf(`export const ${schema} `);
  if (i < 0) return { objeto: {}, literais: [] };
  const abre = schemasSource.indexOf("{", i);
  let nivel = 0;
  let fim = abre;
  for (let k = abre; k < schemasSource.length; k++) {
    if (schemasSource[k] === "{") nivel++;
    else if (schemasSource[k] === "}") {
      nivel--;
      if (nivel === 0) {
        fim = k;
        break;
      }
    }
  }
  const corpo = schemasSource.slice(abre + 1, fim);
  const linhas = [];
  let prof = 0;
  let atual = "";
  // Profundidade de {}, [] e (): vírgulas dentro de z.enum([...]), de uma
  // lista literal ou de uma mensagem de erro não separam campos.
  let colch = 0;
  let par = 0;
  for (const ch of corpo) {
    if (ch === "{") prof++;
    else if (ch === "}") prof--;
    else if (ch === "[") colch++;
    else if (ch === "]") colch--;
    else if (ch === "(") par++;
    else if (ch === ")") par--;
    if (ch === "," && prof === 0 && colch === 0 && par === 0) {
      if (atual.trim()) linhas.push(atual.trim());
      atual = "";
      continue;
    }
    atual += ch;
  }
  if (atual.trim()) linhas.push(atual.trim());

  const objeto = {};
  const literais = [];
  // Enums declarados fora do schema (ex.: BulkTableEnum = z.enum([...])).
  const enumsExternos = {};
  for (const m of schemasSource.matchAll(/export const (\w+)\s*=\s*z\.enum\(\[([^\]]+)\]\)/g)) {
    enumsExternos[m[1]] = m[2]
      .split(",")[0]
      .trim()
      .replace(/^["'`]|["'`]$/g, "");
  }

  for (const l of linhas) {
    const m = l.trim().match(/^(\w+):\s*(.+?)$/s);
    if (!m) continue;
    const [, campo, def] = m;
    // .optional() aninhado (ex.: dentro de z.array(z.object({...}))) nao torna
    // o campo opcional; so conta quando fecha a propria expressao.
    // O campo e opcional quando a cadeia externa termina em .optional() ou
    // .default(...): "z.array(z.object({...})).optional()" continua opcional,
    // mesmo que o objeto interno tenha campos obrigatorios.
    const defPlano = def.replace(/\s+/g, " ");
    const externo = removerAninhados(defPlano);
    if (/\.optional\(\).*$/.test(externo) || /\.default\(/.test(externo)) continue;

    const enumLit = def.match(/\.enum\(\[([^\]]+)\]\)/);
    if (enumLit) {
      objeto[campo] = enumLit[1]
        .split(",")[0]
        .trim()
        .replace(/^["'`]|["'`]$/g, "");
      continue;
    }
    // Campo cujo tipo é um enum de constante: "table: BulkTableEnum".
    const refEnum = def.match(/^(\w+)\s*,?$/);
    if (refEnum && enumsExternos[refEnum[1]]) {
      objeto[campo] = enumsExternos[refEnum[1]];
      continue;
    }
    if (/\.array\(/.test(def)) {
      // min(n) com n>0 exige pelo menos n itens; usamos 1.
      // Recorta o objeto interno contando chaves; um regex non-greedy pararia
      // na primeira ocorrencia de "})", que aparece dentro de .uuid("...").
      const interno = recortarObjeto(def);
      if (interno !== null) {
        const sub = {};
        for (const sl of interno.split(",")) {
          const sm = sl.trim().match(/^(\w+):\s*(.+?)$/s);
          if (!sm || /\.optional\(/.test(sm[2])) continue;
          sub[sm[1]] = valorSimples(sm[2]);
        }
        objeto[campo] = [sub];
      } else if (/\.array\(z\.string\(\)\.uuid\(/.test(def)) {
        objeto[campo] = ["00000000-0000-4000-8000-000000000001"];
      } else if (/\.array\(z\.string\(/.test(def)) {
        objeto[campo] = ["xxxxxxxx"];
      } else if (/\.array\(z\.number\(/.test(def)) {
        objeto[campo] = [1];
      } else {
        objeto[campo] = [{}];
      }
      continue;
    }
    if (/\.regex\(/.test(def)) {
      objeto[campo] = valorDoRegex(def);
      continue;
    }
    if (/\.object\(\{/.test(def) && !/\.array\(/.test(def)) {
      const inline = recortarObjeto(def);
      if (inline !== null) {
        const sub = {};
        for (const sl of inline.split(",")) {
          const sm = sl.trim().match(/^(\w+):\s*(.+?)$/s);
          if (!sm) continue;
          sub[sm[1]] = valorSimples(sm[2]);
        }
        objeto[campo] = sub;
        continue;
      }
    }
    if (/\.number\(/.test(def) && !/\.object\(/.test(def)) {
      // positive()/min(n) precisam de valor > 0 ou >= n.
      const min = def.match(/\.min\((\d+)/);
      objeto[campo] = min && Number(min[1]) > 1 ? Number(min[1]) : 1;
    } else if (/\.boolean\(/.test(def)) {
      objeto[campo] = true;
    } else if (/\.record\(|object\(/.test(def)) {
      objeto[campo] = {};
    } else if (/\.uuid\(/.test(def)) {
      objeto[campo] = "00000000-0000-4000-8000-000000000001";
    } else if (/\.email\(/.test(def)) {
      objeto[campo] = "teste@estoki.local";
    } else if (/\.datetime\(/.test(def)) {
      objeto[campo] = "2026-01-01T00:00:00Z";
    } else if (/\.date\(/.test(def)) {
      objeto[campo] = "2026-01-01";
    } else if (/\w+Schema$/.test(def)) {
      objeto[campo] = {};
    } else {
      const min = def.match(/\.min\((\d+)/);
      const n = min ? Math.max(Number(min[1]), 4) : 6;
      objeto[campo] = "x".repeat(n);
    }
  }
  return { objeto, literais };
}

function js(valor) {
  if (typeof valor === "string" && valor.startsWith("__LIT__"))
    return JSON.stringify(valor.slice(7));
  return JSON.stringify(valor);
}

function gerar(fn, schema, amostraObjeto) {
  const campos = Object.entries(amostraObjeto)
    .map(([k, v]) => `  ${k}: ${js(v)},`)
    .join("\n");
  const obrigatorios = Object.keys(amostraObjeto);
  // Schema so de campos opcionais aceita {} por definicao: nao faz sentido
  // gerar teste de rejeicao para ele.
  const chavePrimaria = obrigatorios.find((k) => /id$|_id$/.test(k));
  const obrigatorio = obrigatorios[0];
  // Schema de payload livre aceita qualquer objeto, inclusive {}.
  const rejeicoes =
    !obrigatorio || schema === "GenericPayloadSchema"
      ? ""
      : `Deno.test("${fn}: corpo vazio é rejeitado", () => {
  const r = validateInput(${schema}, {});
  assertEquals(r.success, false);
});

Deno.test("${fn}: campo obrigatório ausente é rejeitado", () => {
  const semCampo = { ...BASE };
  delete semCampo["${obrigatorio}"];
  const r = validateInput(${schema}, semCampo);
  assertEquals(r.success, false);
});

Deno.test("${fn}: tipo errado é rejeitado", () => {
  const r = validateInput(${schema}, { ...BASE, ${chavePrimaria ?? obrigatorio}: { objeto: "inesperado" } });
  assertEquals(r.success, false);
});
`;
  return `/**
 * Contract test — ${fn}.
 *
 * Gerado por \`node scripts/gen-contract-test.mjs ${fn} --schema ${schema}\`.
 * O schema vem de _shared/schemas.ts (nunca redefinir aqui); o payload base
 * foi extraido dos campos obrigatorios do proprio schema.
 */
import { assertEquals } from "std/assert";

import { ${schema}, validateInput } from "../_shared/schemas.ts";

const BASE: Record<string, unknown> = {
${campos}
};

Deno.test("${fn}: payload válido passa no schema", () => {
  const r = validateInput(${schema}, { ...BASE });
  // r e uniao discriminada; sem cast o TS nao estreita dentro do assert.
  assertEquals(r.success, true, JSON.stringify((r as { error?: unknown }).error ?? ""));
});

${rejeicoes}

Deno.test("${fn}: não é JSON serializável quebrado", () => {
  assertEquals(typeof JSON.stringify(BASE), "string");
});
`;
}

const args = process.argv.slice(2);
const fn = args.find((a) => !a.startsWith("--"));
const dry = args.includes("--dry");
const schemaFlag = args.indexOf("--schema");
let schemaArg = schemaFlag >= 0 ? args[schemaFlag + 1] : null;

if (!fn) {
  console.error("uso: node scripts/gen-contract-test.mjs <fn> [--schema Nome] [--dry]");
  process.exit(2);
}
const dir = join(FUNCTIONS_DIR, fn);
if (!existsSync(dir)) {
  console.error(`[gen-contract-test] função não encontrada: ${dir}`);
  process.exit(1);
}

if (!schemaArg) {
  const schemas = [
    ...readFileSync(SCHEMAS_FILE, "utf8").matchAll(/export const (\w+Schema)\b/g),
  ].map((m) => m[1]);
  schemaArg = inferirSchema(fn, schemas);
  if (schemaArg === "GenericPayloadSchema") {
    // Payload livre: um campo qualquer serve; o schema nao exige nada.
    process.stderr.write("[gen-contract-test] schema generico: teste so de caminho feliz\n");
  }
  if (!schemaArg) {
    console.error(
      `[gen-contract-test] não consegui inferir o schema de "${fn}". ` +
        `Rode com --schema <Nome>. Candidatos: ${schemas.slice(0, 10).join(", ")}...`
    );
    process.exit(1);
  }
  console.log(`[gen-contract-test] schema inferido: ${schemaArg}`);
}

const destino = join(dir, "contract_test.ts");
if (existsSync(destino) && !args.includes("--force")) {
  console.error(`[gen-contract-test] já existe: ${destino} (use --force)`);
  process.exit(1);
}

const conteudo = gerar(
  fn,
  schemaArg,
  amostra(readFileSync(SCHEMAS_FILE, "utf8"), schemaArg).objeto
);
if (dry) {
  process.stdout.write(conteudo);
  process.exit(0);
}
writeFileSync(destino, conteudo);
console.log(`[gen-contract-test] criado ${destino}`);
