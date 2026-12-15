#!/usr/bin/env node
/**
 * Inventario executavel: funcao de Edge x estado do contrato (etapa E-091 do PLANO_190).
 *
 * O que existia: dois inventarios pela metade. `inventario/estado/edges.json` (246 entradas) sabe
 * quem chama e que segredo a funcao usa; `scripts/edge-functions/decisao-edges.json` sabe se a
 * funcao esta publicada e se guarda sessao. Nenhum dos dois sabe NADA sobre contrato — qual funcao
 * versiona o payload, em que versao, se a versao esta ativa ou depreciada, e qual esta em `sunset`.
 * Com o registry de contratos no ar (ADR 0003), essa e a pergunta que decide se endurecer um schema
 * quebra alguem.
 *
 * Gera `docs/contratos/INVENTARIO.md` e REPROVA quando:
 *  - um contrato declara um `nome` que nao corresponde a nenhuma pasta em `supabase/functions/`
 *    (contrato orfao: declarado, validado em teste, e nunca usado por ninguem);
 *  - um contrato tem duas versoes com o mesmo identificador.
 *
 * Uso: node scripts/contract-inventory.mjs [--check] [--json]
 *   sem flag  escreve docs/contratos/INVENTARIO.md e imprime o resumo
 *   --check   nao escreve; exit 1 se houver inconsistencia (e o modo do CI)
 *   --json    imprime o inventario como JSON
 */
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";

const FUNCOES_DIR = "supabase/functions";
const CONTRATOS_DIR = "supabase/functions/_shared/contracts";
const DECISOES = "scripts/edge-functions/decisao-edges.json";
const SAIDA = "docs/contratos/INVENTARIO.md";
const CHECK = process.argv.includes("--check");
const JSON_OUT = process.argv.includes("--json");

/** Pastas de `supabase/functions` que nao sao funcao publicavel. */
const IGNORAR = new Set(["_shared", "node_modules"]);

export function funcoesNoRepo(raiz = FUNCOES_DIR) {
  if (!existsSync(raiz)) return [];
  return readdirSync(raiz)
    .filter((n) => !IGNORAR.has(n) && !n.startsWith("."))
    .filter((n) => statSync(join(raiz, n)).isDirectory())
    .filter((n) => existsSync(join(raiz, n, "index.ts")))
    .sort();
}

function arquivosTs(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) arquivosTs(caminho, out);
    else if (nome.endsWith(".ts") && !nome.endsWith("_test.ts")) out.push(caminho);
  }
  return out;
}

/**
 * Le `defineContract({...})` de um texto. Textual de proposito: o `.mjs` roda em Node puro e nao
 * pode importar `.ts` de Deno. Extrai o nome e, do bloco `versoes`, cada `{ versao, status, sunset }`.
 */
export function lerContratos(texto, arquivo = "<memoria>") {
  const out = [];
  const reNome = /nome:\s*["'`]([^"'`]+)["'`]/g;
  let m;
  while ((m = reNome.exec(texto)) !== null) {
    const nome = m[1];
    // O bloco `versoes: [...]` do mesmo contrato termina no proximo `});` ou no fim.
    const idxVersoes = texto.indexOf("versoes:", m.index);
    const fimBloco = texto.indexOf("});", m.index);
    if (idxVersoes < 0 || (fimBloco >= 0 && idxVersoes > fimBloco)) continue;
    const bloco = texto.slice(idxVersoes, fimBloco >= 0 ? fimBloco : texto.length);

    const versoes = [];
    const reVersao = /versao:\s*["'`]([^"'`]+)["'`]/g;
    let v;
    while ((v = reVersao.exec(bloco)) !== null) {
      const trecho = bloco.slice(v.index, v.index + 400);
      const status = /status:\s*["'`]([^"'`]+)["'`]/.exec(trecho)?.[1] ?? "ativa";
      const sunset = /sunset:\s*["'`]([^"'`]+)["'`]/.exec(trecho)?.[1] ?? null;
      versoes.push({ versao: v[1], status, sunset });
    }
    if (versoes.length) out.push({ nome, arquivo, versoes });
  }
  return out;
}

export function contratosNoRepo(dir = CONTRATOS_DIR) {
  const out = [];
  for (const arquivo of arquivosTs(dir)) {
    out.push(...lerContratos(readFileSync(arquivo, "utf-8"), arquivo));
  }
  return out;
}

export function inconsistenciaDe(contratos) {
  const problemas = [];
  for (const c of contratos) {
    const ids = c.versoes.map((v) => v.versao);
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (dup.length) problemas.push(`${c.nome}: versao duplicada (${[...new Set(dup)].join(", ")})`);
    if (c.versoes.some((v) => v.status === "depreciada" && !v.sunset)) {
      problemas.push(`${c.nome}: versao depreciada sem sunset`);
    }
  }
  return problemas;
}

export function inventariar() {
  const funcoes = funcoesNoRepo();
  const contratos = contratosNoRepo();
  const porNome = new Map(contratos.map((c) => [c.nome, c]));

  const decisoes = existsSync(DECISOES)
    ? (JSON.parse(readFileSync(DECISOES, "utf-8")).funcoes ?? [])
    : [];
  const estadoPorSlug = new Map(decisoes.map((d) => [d.slug, d]));

  const linhas = funcoes.map((fn) => {
    const c = porNome.get(fn) ?? null;
    const d = estadoPorSlug.get(fn) ?? null;
    const ativa = c?.versoes.find((v) => v.status === "ativa") ?? null;
    return {
      funcao: fn,
      temContrato: !!c,
      versoes: c ? c.versoes.map((v) => v.versao) : [],
      versaoAtiva: ativa?.versao ?? null,
      deprimidas: c ? c.versoes.filter((v) => v.status === "depreciada").length : 0,
      semSunset: c ? c.versoes.filter((v) => v.status === "depreciada" && !v.sunset).length : 0,
      publicada: d ? d.decisao === "mantem" : null,
      guarda: d?.verify_jwt ?? null,
    };
  });

  const orfaos = contratos.filter((c) => !funcoes.includes(c.nome)).map((c) => c.nome);
  return {
    totalFuncoes: funcoes.length,
    totalContratos: contratos.length,
    comContrato: linhas.filter((l) => l.temContrato).length,
    orfaos,
    problemas: [
      ...inconsistenciaDe(contratos),
      ...orfaos.map((o) => `${o}: contrato sem funcao em supabase/functions/`),
    ],
    linhas,
  };
}

export function renderMarkdown(inv, agora = new Date().toISOString().slice(0, 10)) {
  const com = inv.linhas.filter((l) => l.temContrato);
  const sem = inv.linhas.filter((l) => !l.temContrato);

  const l = [
    "# Inventario de contratos das Edge Functions",
    "",
    `Gerado por \`node scripts/contract-inventory.mjs\` em ${agora}. **Nao edite a mao.**`,
    "",
    `**${inv.comContrato} de ${inv.totalFuncoes}** funcoes versionam o proprio payload.`,
    `${inv.totalContratos} contrato(s) declarado(s) no registry (\`_shared/contracts/registry.ts\`, ADR 0003).`,
    "",
  ];

  if (inv.problemas.length) {
    l.push("## Inconsistencias", "");
    for (const p of inv.problemas) l.push(`- ${p}`);
    l.push("");
  }

  l.push("## Funcoes com contrato", "");
  l.push("| Funcao | Versoes | Ativa | Depreciadas | Publicada | Guarda de sessao |");
  l.push("|---|---|---|---|---|---|");
  for (const r of com) {
    l.push(
      `| \`${r.funcao}\` | ${r.versoes.join(", ")} | ${r.versaoAtiva ?? "-"} | ${r.deprimidas} | ${
        r.publicada === null ? "?" : r.publicada ? "sim" : "nao"
      } | ${r.guarda === null ? "?" : r.guarda ? "sim" : "nao"} |`
    );
  }
  l.push("");

  l.push(`## Funcoes sem contrato (${sem.length})`, "");
  l.push(
    "Sem contrato = o formato do payload nao e declarado nem testado contra arquivo dourado.",
    "Uma funcao interna de uma so chamada pode viver assim; uma rota publica de webhook nao.",
    ""
  );
  l.push("<details><summary>listar</summary>", "");
  l.push(sem.map((r) => `\`${r.funcao}\``).join(", "));
  l.push("", "</details>", "");
  return l.join("\n");
}

function principal() {
  const inv = inventariar();
  if (JSON_OUT) {
    console.log(JSON.stringify(inv, null, 2));
    return inv.problemas.length ? 1 : 0;
  }
  const md = renderMarkdown(inv);
  if (!CHECK) {
    mkdirSync("docs/contratos", { recursive: true });
    writeFileSync(SAIDA, md);
    console.log(`escrito ${SAIDA}`);
  }
  console.log(
    `${inv.comContrato}/${inv.totalFuncoes} funcoes com contrato · ${inv.totalContratos} contrato(s) · ${inv.problemas.length} inconsistencia(s)`
  );
  for (const p of inv.problemas) console.log(`  - ${p}`);
  return inv.problemas.length ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(principal());
}
