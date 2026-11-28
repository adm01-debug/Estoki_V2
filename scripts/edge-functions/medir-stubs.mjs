#!/usr/bin/env node
/**
 * Classifica as edge functions pelo que elas REALMENTE fazem, não pelo que importam.
 *
 * O audit-zod contava GenericPayloadSchema como cobertura de contrato; ele aceita
 * qualquer objeto, então 96 funções apareciam "validadas". Aqui a régua é outra:
 *
 *  - real       → executa .from()/.rpc() (lê ou escreve o WMS)
 *  - stub       → devolve o próprio body com selo de sucesso ("...v.data")
 *  - auth       → guarda de sessão e responde sem eco (endpoint sensível)
 *  - indefinido → não toca banco e não casa com nenhum padrão conhecido
 *
 * Uso: node scripts/edge-functions/medir-stubs.mjs [--json]
 * Saída: inventario/estado/edges-por-tipo.json (E-014 / E-069..E-118)
 */
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";

const RAIZ = "supabase/functions";
const DESTINO = "inventario/estado/edges-por-tipo.json";

export function usaEnvelope(codigo) {
  return /from "\.\.\/_shared\/envelope\.ts"/.test(codigo);
}

export function classificar(codigo) {
  // "codigo real" = le/escreve o WMS. Chamar API externa (fetch) com o body que
  // chegou e eco sem validacao (cte-import, report-daily...), nao e funcionalidade.
  const usaBanco = /\.from\(|\.rpc\(/.test(codigo);
  // exigirSessao NAO classifica: quase toda funcao passou a usa-la na mesma rodada.
  const usaAuth =
    /_shared\/rate-limit|auth\.admin\.|auth\.getUser|verifyOtp|createUser|signInWith/.test(codigo);
  const usaGenerico = /GenericPayloadSchema/.test(codigo);
  const validaProprio =
    /(\.safeParse\(|validateInput\(\s*[A-Z]\w*Schema)/.test(codigo) && !usaGenerico;
  // eco = devolve o proprio body recebido com um selo de sucesso
  const eco = /\.\.\.\s*(v|__v|validation)\.data|\.\.\.\s*body\b|\{\s*ok:\s*true,\s*fn:/.test(
    codigo
  );

  let tipo;
  if (usaBanco) tipo = "real";
  else if (eco) tipo = "stub";
  else if (usaAuth) tipo = "auth";
  else tipo = "indefinido";

  return {
    tipo,
    eco,
    usa_banco: usaBanco,
    usa_auth: usaAuth,
    schema_generico: usaGenerico,
    schema_proprio: validaProprio,
    envelope: usaEnvelope(codigo),
    linhas: codigo.split("\n").length,
  };
}

export function medir(raiz = RAIZ, publicadas = []) {
  const funcoes = {};
  for (const slug of readdirSync(raiz).sort()) {
    if (slug.startsWith("_")) continue;
    const arquivo = join(raiz, slug, "index.ts");
    let codigo;
    try {
      if (!statSync(join(raiz, slug)).isDirectory()) continue;
      codigo = readFileSync(arquivo, "utf8");
    } catch {
      continue;
    }
    funcoes[slug] = { ...classificar(codigo), publicada: publicadas.includes(slug) };
  }
  const total = Object.keys(funcoes).length;
  const contar = (campo) => Object.values(funcoes).filter((f) => f[campo]).length;
  const porTipo = { real: 0, stub: 0, auth: 0, indefinido: 0 };
  const comEnvelope = Object.values(funcoes).filter((f) => f.envelope);
  for (const f of Object.values(funcoes)) porTipo[f.tipo]++;

  return {
    gerado_em: new Date().toISOString(),
    total,
    por_tipo: porTipo,
    com_schema_generico: contar("schema_generico"),
    com_schema_proprio: contar("schema_proprio"),
    com_envelope_422: comEnvelope.length,
    com_envelope_422_publicadas: comEnvelope.filter((f) => f.publicada).length,
    funcoes,
  };
}

function carregarPublicadas() {
  try {
    const banco = JSON.parse(readFileSync("inventario/estado/banco.json", "utf8"));
    return (banco.edge_functions?.publicadas ?? []).map((f) =>
      typeof f === "string" ? f : f.slug
    );
  } catch {
    return [];
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const resultado = medir(RAIZ, carregarPublicadas());
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(resultado, null, 2));
  } else {
    mkdirSync(dirname(DESTINO), { recursive: true });
    writeFileSync(DESTINO, JSON.stringify(resultado, null, 2) + "\n");
    console.log(`total=${resultado.total}`);
    console.log(
      `real=${resultado.por_tipo.real} auth=${resultado.por_tipo.auth} stub=${resultado.por_tipo.stub}`
    );
    console.log(
      `schema generico=${resultado.com_schema_generico} proprio=${resultado.com_schema_proprio}`
    );
    console.log(
      `envelope 422: ${resultado.com_envelope_422} funcoes (${resultado.com_envelope_422_publicadas} publicadas)`
    );
    console.log(`escrito em ${DESTINO}`);
  }
}
