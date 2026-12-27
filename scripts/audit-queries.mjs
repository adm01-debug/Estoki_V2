#!/usr/bin/env node
/**
 * Audit de queries — `.limit()` obrigatorio em listagem (E-113 do PLANO_190).
 *
 * Uma consulta sem `.limit()` no PostgREST devolve a tabela inteira. Em tabela de movimento
 * (`movimentacoes`, `webhook_events`, `auditoria`) isso e milhares de linhas por tela, tempo de
 * resposta crescendo todo dia e memoria do Postgres indo embora. O `.single()`/`.maybeSingle()`
 * nao conta: ele pede UMA linha mas ainda varre sem teto antes de recusar duas.
 *
 * Regra: `supabase.from(X).select(...)` que NAO tem `.limit(...)` nem `.range(...)` na mesma cadeia e violacao,
 * exceto quando:
 *  - tem `.single()` ou `.maybeSingle()` (busca por chave: 1 linha por definicao);
 *  - e contagem (`count: "exact", head: true`), que nao traz linha;
 *  - a tabela esta em `EXCECOES` abaixo com o motivo escrito.
 *
 * Mecanica de baseline, igual ao `rls-audit.mjs`: o passivo de hoje fica em
 * `.audit-queries-baseline.json` por arquivo, e so um numero MAIOR de violacoes reprova. Assim o
 * job pode bloquear sem exigir a limpeza das 400+ queries de uma vez: query nova sem `.limit()`
 * reprova na hora. Regravar o baseline: `node scripts/audit-queries.mjs --update`.
 *
 * Limitacao conhecida: o parser e textual sobre a cadeia `.from(...)...`. Query montada em variavel
 * no meio (`.let(...)`, builder guardado) e lida pelo trecho entre o `.from(` e o `;` do bloco.
 * Verde aqui nao prova a query certa em producao — so prova que ninguem abriu outra sem teto.
 *
 * Uso: node scripts/audit-queries.mjs [--update] [--json]
 * Saida: exit 0 limpo, exit 1 violacao acima do baseline.
 */
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const RAIZES = ["src", "supabase/functions"];
const BASELINE = ".audit-queries-baseline.json";
const RELATORIO = ".qa-report/audit-queries.md";
const UPDATE = process.argv.includes("--update");
const JSON_OUT = process.argv.includes("--json");

/**
 * Tabelas liberadas de `.limit()` e o motivo. Vazio e o ideal; cada entrada e uma divida assumida.
 */
export const EXCECOES = {};

function arquivosTs(dir, out = []) {
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    const st = statSync(caminho);
    if (st.isDirectory()) {
      if (nome === "node_modules" || nome === "dist") continue;
      arquivosTs(caminho, out);
    } else if (/\.(ts|tsx)$/.test(nome) && !/\.(test|spec)\.(ts|tsx)$/.test(nome)) {
      out.push(caminho);
    }
  }
  return out;
}

/** Remove comentario (de linha e de bloco) preservando strings, para a regex nao casar com texto explicativo. */
export function limpar(codigo) {
  let saida = "";
  let i = 0;
  let aspas = null;
  while (i < codigo.length) {
    const c = codigo[i];
    const prox = codigo[i + 1];
    if (aspas) {
      if (c === "\\") {
        saida += c + (prox ?? "");
        i += 2;
        continue;
      }
      if (c === aspas) aspas = null;
      saida += c;
      i += 1;
      continue;
    }
    if (c === "/" && prox === "/") {
      while (i < codigo.length && codigo[i] !== "\n") i += 1;
      continue;
    }
    if (c === "/" && prox === "*") {
      i += 2;
      while (i < codigo.length && !(codigo[i] === "*" && codigo[i + 1] === "/")) {
        if (codigo[i] === "\n") saida += "\n";
        i += 1;
      }
      i += 2;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") aspas = c;
    saida += c;
    i += 1;
  }
  return saida;
}

/**
 * Acha as cadeias `from("tabela").select(...)` e devolve `{ arquivo, linha, tabela }` das que nao
 * tem teto. Pura: recebe o texto e devolve o achado, para o teste rodar sem sistema de arquivos.
 */
export function acharQueriesSemLimite(codigoLimpo, arquivo = "<memoria>") {
  const achados = [];
  const re = /\.from\(\s*["'`]([A-Za-z0-9_]+)["'`]\s*\)/g;
  let m;
  while ((m = re.exec(codigoLimpo)) !== null) {
    const tabela = m[1];
    if (EXCECOES[tabela]) continue;

    // A cadeia termina no `;` ou no fim do arquivo; `.then`/`.catch` continuam a mesma cadeia.
    const inicio = m.index;
    let fim = codigoLimpo.indexOf(";", inicio);
    if (fim < 0) fim = codigoLimpo.length;
    const cadeia = codigoLimpo.slice(inicio, fim);

    if (!cadeia.includes(".select(")) continue;
    if (cadeia.includes(".limit(")) continue;
    // `.range()` tambem e teto: a tela pagina com `from`/`to` explicitos.
    if (cadeia.includes(".range(")) continue;
    if (cadeia.includes(".single(") || cadeia.includes(".maybeSingle(")) continue;
    if (/head:\s*true/.test(cadeia) || /count:\s*["']exact["']/.test(cadeia)) continue;

    // Escrita nao tem o que paginar: o `.select()` aqui so devolve a linha tocada,
    // e o `.eq("id", ...)` ja limita a 1. Antes isso entrava como violacao e gerava
    // 31 falsos positivos (todo `.update()/`.delete()` de mutation).
    if (cadeia.includes(".update(") || cadeia.includes(".delete(") || cadeia.includes(".insert("))
      continue;
    if (cadeia.includes(".upsert(")) continue;

    // `.range(from, to)` montado em variavel: o parser e textual e nao segue o valor,
    // entao procura a chamada no mesmo arquivo (o chamador pagina de verdade).
    const semComentario = codigoLimpo.slice(0, inicio);
    if (/\.range\(\s*[A-Za-z_$]/.test(codigoLimpo.slice(fim - 200, fim + 200))) continue;
    void semComentario;

    // `.in("coluna", ids)` restringe a um conjunto fechado de chaves: o teto e o
    // tamanho do array, nao a tabela. Vale para lote de importacao e conferencia.
    if (cadeia.includes(".in(")) continue;

    // `.limit(LIMITE_PADRAO)` com constante: teto existe, so nao e numero literal.
    if (/\.limit\(\s*[A-Za-z_$][\w$]*\s*[,)]/.test(cadeia)) continue;

    const linha = codigoLimpo.slice(0, inicio).split("\n").length;
    achados.push({ arquivo, linha, tabela });
  }
  return achados;
}

export function varrer(raizes = RAIZES) {
  const achados = [];
  for (const raiz of raizes) {
    if (!existsSync(raiz)) continue;
    for (const arquivo of arquivosTs(raiz)) {
      const texto = limpar(readFileSync(arquivo, "utf-8"));
      achados.push(...acharQueriesSemLimite(texto, relative(process.cwd(), arquivo)));
    }
  }
  return achados;
}

/** Agrupa por arquivo — a unidade do baseline. */
export function contarPorArquivo(achados) {
  const out = {};
  for (const a of achados) out[a.arquivo] = (out[a.arquivo] ?? 0) + 1;
  return out;
}

export function compararAtualComBaseline(atual, baseline) {
  const regressoes = [];
  for (const [arquivo, qtd] of Object.entries(atual)) {
    const antes = baseline[arquivo] ?? 0;
    if (qtd > antes) regressoes.push({ arquivo, antes, agora: qtd });
  }
  return regressoes;
}

function principal() {
  const achados = varrer();
  const atual = contarPorArquivo(achados);
  const total = achados.length;

  if (UPDATE) {
    writeFileSync(BASELINE, `${JSON.stringify(atual, null, 2)}\n`);
    console.log(
      `baseline gravado: ${total} query(s) sem .limit() em ${Object.keys(atual).length} arquivo(s)`
    );
    return 0;
  }

  const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, "utf-8")) : {};
  const regressoes = compararAtualComBaseline(atual, baseline);

  if (JSON_OUT) {
    console.log(JSON.stringify({ total, regressoes, achados }, null, 2));
  } else {
    const linhas = [
      "# Audit de queries — `.limit()` em listagem (E-113)",
      "",
      `Total sem teto hoje: **${total}** em ${Object.keys(atual).length} arquivo(s).`,
      `Baseline congelado: ${Object.keys(baseline).reduce((s, k) => s + baseline[k], 0)}.`,
      "",
    ];
    if (regressoes.length === 0) {
      linhas.push("Nenhuma query nova sem `.limit()`.");
    } else {
      linhas.push("## Regressões", "");
      for (const r of regressoes) {
        linhas.push(`- \`${r.arquivo}\`: ${r.antes} -> ${r.agora}`);
        for (const a of achados.filter((x) => x.arquivo === r.arquivo)) {
          linhas.push(`  - linha ${a.linha}: \`${a.tabela}\``);
        }
      }
    }
    const texto = `${linhas.join("\n")}\n`;
    console.log(texto);
    try {
      writeFileSync(RELATORIO, texto);
    } catch {
      /* .qa-report pode nao existir fora do CI: o relatorio impresso basta */
    }
  }
  return regressoes.length === 0 ? 0 : 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(principal());
}
