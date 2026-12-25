#!/usr/bin/env node
/**
 * F153 ? controles de formulario sem nome acessivel.
 *
 * Leitor de tela anuncia "caixa de edicao" quando o campo nao tem <label>,
 * aria-label nem aria-labelledby: quem usa teclado ou leitor nao sabe o que
 * preencher. Varre <Input>, <Textarea>, <Select> (inclusive os crus) sem nenhuma
 * dessas tres fontes de nome.
 *
 * Nao exige zero (muitos campos dependem de retrabalho da tela): fixa o teto em
 * scripts/ci/f153-controles-sem-nome.json e falha se o numero crescer. Rode com
 * --atualizar quando corrigir campos. Relatorio em .qa-report/a11y-formularios.md.
 */
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const ARQUIVO_TETO = "scripts/ci/f153-controles-sem-nome.json";
const RAIZ = "src";
const REPORT = ".qa-report/a11y-formularios.md";

export function arquivos(dir, acc = []) {
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) {
      if (nome === "__tests__" || nome === "node_modules" || nome === "ui") continue;
      arquivos(p, acc);
    } else if (nome.endsWith(".tsx") && !nome.endsWith(".test.tsx")) {
      acc.push(p);
    }
  }
  return acc;
}

// O ">" dentro de expressao JSX ({a ? b : c > d}) fecha a tag cedo. Conta chaves e
// aspas para achar o ">" que de fato encerra a abertura.
export function fimDaTag(s, ini) {
  let chaves = 0;
  let aspas = null;
  for (let i = ini; i < s.length; i++) {
    const c = s[i];
    if (aspas) {
      if (c === "\\") i++;
      else if (c === aspas) aspas = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") aspas = c;
    else if (c === "{") chaves++;
    else if (c === "}") chaves--;
    else if (c === ">" && chaves === 0) return i;
  }
  return -1;
}

// Comentario que cita "<input>" nao e controle: troca por espacos preservando as
// quebras de linha, para o numero da linha e o indice continuarem validos.
export function semComentarios(s) {
  const branco = (m) => m.replace(/[^\n]/g, " ");
  return s
    .replace(/\/\*[\s\S]*?\*\//g, branco)
    .replace(/(^|[^:])\/\/[^\n]*/g, (m, p1) => p1 + branco(m.slice(p1.length)));
}

export function tags(s) {
  const out = [];
  s = semComentarios(s);
  const re = /<(Input|Textarea|Select|input|textarea|select)\b/g;
  let m;
  while ((m = re.exec(s))) {
    const ini = m.index;
    const fim = fimDaTag(s, ini);
    if (fim === -1) continue;
    let texto = s.slice(ini, fim + 1);
    // No shadcn o <Select> nao recebe id: o rotulo entra no <SelectTrigger id>.
    if (m[1] === "Select") {
      const fecha = s.indexOf("</Select>", fim);
      if (fecha !== -1) texto = s.slice(ini, fecha);
    }
    out.push({ tag: m[1], texto, linha: s.slice(0, ini).split("\n").length });
    re.lastIndex = fim;
  }
  return out;
}

export function temNome(tag, arquivo) {
  if (/aria-label\s*=/.test(tag)) return true;
  if (/aria-labelledby\s*=/.test(tag)) return true;
  const m = tag.match(/\bid=\{?["'`]([\w.-]+)["'`]/);
  if (!m) return false;
  const alvo = m[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // <Label htmlFor={uid}> so da nome quando a prop label existe: nome condicional nao conta.
  if (new RegExp(`htmlFor\\s*=\\s*\\{[^}]*\\b${alvo}\\b[^}]*\\}`).test(arquivo)) return false;
  return new RegExp(`htmlFor=(\\{)?["'\`]${alvo}["'\`]`).test(arquivo);
}

function varrer() {
  const achados = [];
  for (const f of arquivos(RAIZ)) {
    const s = readFileSync(f, "utf8");
    for (const t of tags(s)) {
      if (temNome(t.texto, s)) continue;
      achados.push({
        arquivo: f,
        linha: t.linha,
        tag: t.tag,
        trecho: t.texto.replace(/\s+/g, " ").slice(0, 110),
      });
    }
  }
  return achados;
}

function principal() {
  const achados = varrer();
  const atual = { total: achados.length, por_arquivo: {} };
  for (const a of achados) atual.por_arquivo[a.arquivo] = (atual.por_arquivo[a.arquivo] || 0) + 1;

  if (!existsSync(".qa-report")) mkdirSync(".qa-report");
  writeFileSync(
    REPORT,
    [
      "# Controles de formulario sem nome acessivel (F153)",
      "",
      `Total: **${atual.total}**`,
      "",
      "| Arquivo | Linha | Controle | Trecho |",
      "| --- | --- | --- | --- |",
      ...achados.map(
        (a) =>
          `| ${a.arquivo} | ${a.linha} | \`<${a.tag}>\` | \`${a.trecho.replace(/\\/g, "\\\\").replace(/\|/g, "\\|")}\` |`
      ),
      "",
    ].join("\n")
  );

  if (process.argv.includes("--atualizar")) {
    writeFileSync(ARQUIVO_TETO, JSON.stringify(atual, null, 2) + "\n");
    console.log(`[f153] teto atualizado: ${atual.total} controles sem nome`);
    return 0;
  }

  let teto;
  try {
    teto = JSON.parse(readFileSync(ARQUIVO_TETO, "utf8"));
  } catch {
    console.log(`[f153] ${ARQUIVO_TETO} ausente; rode com --atualizar`);
    return 1;
  }

  if (atual.total > teto.total) {
    console.error(`[f153] ${atual.total} controles sem nome acessivel (teto ${teto.total}).`);
    for (const [f, n] of Object.entries(atual.por_arquivo)
      .filter(([f, n]) => n > (teto.por_arquivo[f] || 0))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)) {
      console.error(`  ${n} (era ${teto.por_arquivo[f] || 0})  ${f}`);
    }
    console.error("  Use <Label htmlFor> com id no controle, ou aria-label quando nao ha espaco.");
    return 1;
  }

  console.log(`[f153] ok: ${atual.total} sem nome (teto ${teto.total})`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(principal());
}
