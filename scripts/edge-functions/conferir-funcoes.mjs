#!/usr/bin/env node
/**
 * E149: confere funcao a funcao se o que esta no repositorio esta mesmo publicado em producao.
 *
 * A decisao de cada funcao (mantem / nao-publicada / removido ...) sai de decisao-edges.json,
 * medido com a Management API. Aqui a regua e outra e nao depende de token: bate na porta publica
 * de cada funcao com a chave publica do site. Funcao que existe responde (401 da guarda de sessao,
 * 405 de metodo, 200 do health); funcao que nao esta publicada devolve 404 da plataforma.
 *
 * Uso: node scripts/edge-functions/conferir-funcoes.mjs [--json] [--base URL] [--chave CHAVE]
 * Sai com 1 quando ha divergencia (funcao viva marcada como nao-publicada, ou o contrario).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const RAIZ = "supabase/functions";
const DECISOES = "scripts/edge-functions/decisao-edges.json";
const BASE_PADRAO = "https://ookjbflsnoefnsixrspc.supabase.co";
const CHAVE_PADRAO = "sb_publishable_lBoxcGwOv0lccSjiahKbng_0XD1m9RO";
const CONCORRENCIA = 8;
const TENTATIVAS = 3;

export function funcoesDoRepo(raiz = RAIZ) {
  return readdirSync(raiz)
    .filter((nome) => {
      try {
        return statSync(join(raiz, nome, "index.ts")).isFile();
      } catch {
        return false;
      }
    })
    .sort();
}

/** Leitura da resposta: 404 e a unica que prova ausencia. 401/405/200 provam que a funcao existe. */
export function lerResposta(codigo) {
  // codigo 0 = sem resposta apos as tentativas: nao sei, nunca "ausente".
  if (codigo === 0) return "instavel";
  if (codigo === 404) return "ausente";
  if (codigo === 401 || codigo === 403 || codigo === 405 || codigo === 200) return "viva";
  if (codigo >= 500) return "instavel";
  // 400/422 e a funcao viva recusando corpo vazio: existe e responde.
  if (codigo >= 400) return "viva";
  return "outro";
}

/** O que o inventario espera de cada funcao medido pela Management API em 2026-12-22. */
export function esperado(decisao) {
  if (decisao === "nao-publicada" || decisao === "removido") return "ausente";
  if (decisao === "mantem" || decisao === "publicada" || decisao === "publica-por-design")
    return "viva";
  return "desconhecido";
}

/** Divergencia e resposta conclusiva que nao bate. Instavel (5xx/sem resposta) e "nao sei", nao "divergente". */
export function divergencias(linhas) {
  return linhas.filter(
    (l) => l.esperado !== "desconhecido" && l.estado !== "instavel" && l.estado !== l.esperado
  );
}

async function sondar(base, chave, slug) {
  let codigo = 0;
  for (let i = 0; i < TENTATIVAS; i++) {
    try {
      // POST com corpo vazio: funcao que so aceita GET responde 405, e isso tambem prova que existe.
      const r = await fetch(`${base}/functions/v1/${slug}`, {
        method: "POST",
        headers: { apikey: chave, "content-type": "application/json" },
        body: "{}",
        signal: AbortSignal.timeout(15000),
      });
      codigo = r.status;
      if (codigo !== 429 && codigo < 500) return codigo;
    } catch {
      codigo = 0;
    }
    await new Promise((ok) => setTimeout(ok, 500 * (i + 1)));
  }
  return codigo;
}

async function principal() {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const valor = (nome, padrao) => {
    const i = args.indexOf(nome);
    return i >= 0 && args[i + 1] ? args[i + 1] : padrao;
  };
  const base = valor("--base", process.env.ESTOKI_BASE ?? BASE_PADRAO);
  const chave = valor("--chave", process.env.ESTOKI_CHAVE_PUBLICA ?? CHAVE_PADRAO);

  const decisao = new Map(
    JSON.parse(readFileSync(DECISOES, "utf8")).funcoes.map((f) => [f.slug, f.decisao])
  );
  const slugs = funcoesDoRepo();
  const linhas = new Array(slugs.length);
  let proximo = 0;
  await Promise.all(
    Array.from({ length: CONCORRENCIA }, async () => {
      while (proximo < slugs.length) {
        const i = proximo++;
        const slug = slugs[i];
        const codigo = await sondar(base, chave, slug);
        linhas[i] = {
          slug,
          codigo,
          estado: lerResposta(codigo),
          decisao: decisao.get(slug) ?? "fora-do-inventario",
          esperado: esperado(decisao.get(slug) ?? "fora-do-inventario"),
        };
      }
    })
  );

  const fora = divergencias(linhas);
  const instaveis = linhas.filter((l) => l.estado === "instavel");
  if (json) {
    console.log(JSON.stringify({ base, total: linhas.length, divergentes: fora }, null, 2));
  } else {
    const porEstado = linhas.reduce((a, l) => ({ ...a, [l.estado]: (a[l.estado] ?? 0) + 1 }), {});
    console.log(`base: ${base}`);
    console.log(`funcoes no repositorio: ${linhas.length}`);
    console.log(`estado: ${JSON.stringify(porEstado)}`);
    if (fora.length === 0) {
      console.log(
        "SEM DIVERGENCIA: cada funcao do repositorio esta no estado que o inventario diz."
      );
    } else {
      console.log(`DIVERGENCIA: ${fora.length}`);
      for (const l of fora) {
        console.log(
          `  ${l.slug}: inventario diz ${l.esperado} (${l.decisao}), porta publica diz ${l.estado} (HTTP ${l.codigo})`
        );
      }
    }
    if (instaveis.length) {
      console.log(
        `instavel (5xx ou sem resposta apos ${TENTATIVAS} tentativas): ${instaveis.map((l) => l.slug).join(", ")}`
      );
    }
  }
  return fora.length;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const fora = await principal();
  process.exit(fora > 0 ? 1 : 0);
}
