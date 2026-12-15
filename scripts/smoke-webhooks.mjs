#!/usr/bin/env node
/**
 * Smoke pos-deploy dos webhooks (E-046 do PLANO_190).
 *
 * Depois de publicar uma edge de webhook, o que dava para verificar era abrir o codigo. Este script
 * bate na URL publica e confere que a porta continua de pe e que a guarda de assinatura recusa o
 * que tem de recusar — sem precisar de segredo nem de mandar evento real.
 *
 * Nao substitui o teste de contrato (deno test): ele prova o codigo local; aqui o alvo e o deploy.
 *
 * Uso:
 *   node scripts/smoke-webhooks.mjs                       # usa https://<REF>.supabase.co (produção)
 *   node scripts/smoke-webhooks.mjs --url http://localhost:54321 --chave <anon>
 *   node scripts/smoke-webhooks.mjs --json                # saida para maquina
 *
 * Saida: exit 0 = tudo conforme; 1 = alguma verificacao falhou; 2 = erro de uso.
 */

const REF_PADRAO = "ookjbflsnoefnsixrspc";
const CHAVE_PADRAO = process.env.SUPABASE_ANON_KEY ?? "";

/** Cada caso: metodo, caminho no /functions/v1 e o que a resposta precisa ter. */
export const CASOS = [
  {
    nome: "webhook-receiver recusa POST sem assinatura",
    funcao: "webhook-receiver",
    metodo: "POST",
    headers: { "Content-Type": "application/json" },
    corpo: JSON.stringify({ ping: true }),
    esperaStatus: [400, 401],
  },
  {
    nome: "stripe-webhook recusa POST sem stripe-signature",
    funcao: "stripe-webhook",
    metodo: "POST",
    headers: { "Content-Type": "application/json" },
    corpo: JSON.stringify({ id: "evt_smoke", type: "ping" }),
    esperaStatus: [400],
  },
  {
    nome: "carrier-webhooks recusa POST sem assinatura",
    funcao: "carrier-webhooks",
    metodo: "POST",
    headers: { "Content-Type": "application/json" },
    corpo: JSON.stringify({ ping: true }),
    esperaStatus: [400, 401, 422],
  },
  {
    nome: "stripe-webhook recusa versao que nao existe",
    funcao: "stripe-webhook",
    metodo: "POST",
    headers: { "Content-Type": "application/json", "X-Estoki-Contract-Version": "999" },
    corpo: JSON.stringify({ id: "evt_smoke", type: "ping" }),
    esperaStatus: [400],
    esperaCorpo: "UNSUPPORTED_VERSION",
  },
];

function argumentos(argv) {
  const out = { url: `https://${REF_PADRAO}.supabase.co`, chave: CHAVE_PADRAO, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--url") out.url = argv[++i];
    else if (a === "--chave") out.chave = argv[++i];
    else if (a === "--json") out.json = true;
    else if (a === "--help" || a === "-h") out.ajuda = true;
    else {
      console.error(`argumento desconhecido: ${a}`);
      process.exit(2);
    }
  }
  return out;
}

/**
 * Uma verificacao isolada. Erro de rede nao e "falso positivo": sem resposta nao ha prova de que a
 * funcao esta publicada, entao o caso falha.
 */
export async function verificarCaso(caso, base, chave, fetchImpl = fetch) {
  const url = `${base.replace(/\/$/, "")}/functions/v1/${caso.funcao}`;
  const inicio = Date.now();
  let resposta;
  try {
    resposta = await fetchImpl(url, {
      method: caso.metodo,
      headers: {
        ...caso.headers,
        ...(chave ? { apikey: chave, Authorization: `Bearer ${chave}` } : {}),
      },
      body: caso.corpo,
      signal: AbortSignal.timeout(15000),
    });
  } catch (e) {
    return { nome: caso.nome, ok: false, motivo: `sem resposta: ${e.message}` };
  }
  const ms = Date.now() - inicio;
  const texto = await resposta.text().catch(() => "");

  // 404 da plataforma nao e a funcao recusando: e a funcao que nao foi publicada. Merece frase
  // propria, senao vira "status 404, esperado 400" e ninguem entende que falta deploy.
  if (resposta.status === 404) {
    return {
      nome: caso.nome,
      ok: false,
      status: 404,
      ms,
      motivo: `funcao ${caso.funcao} nao publicada em ${base} (404 da plataforma)`,
      corpo: texto.slice(0, 200),
    };
  }

  if (!caso.esperaStatus.includes(resposta.status)) {
    return {
      nome: caso.nome,
      ok: false,
      status: resposta.status,
      ms,
      motivo: `status ${resposta.status}, esperado ${caso.esperaStatus.join(" ou ")}`,
      corpo: texto.slice(0, 200),
    };
  }
  if (caso.esperaCorpo && !texto.includes(caso.esperaCorpo)) {
    return {
      nome: caso.nome,
      ok: false,
      status: resposta.status,
      ms,
      motivo: `corpo sem "${caso.esperaCorpo}"`,
      corpo: texto.slice(0, 200),
    };
  }
  return { nome: caso.nome, ok: true, status: resposta.status, ms };
}

export async function executarSmoke({ base, chave, fetchImpl = fetch } = {}) {
  const url = base ?? `https://${REF_PADRAO}.supabase.co`;
  const resultados = [];
  for (const caso of CASOS) {
    resultados.push(await verificarCaso(caso, url, chave, fetchImpl));
  }
  return resultados;
}

function imprimirTexto(resultados, base) {
  console.log(`smoke de webhooks em ${base}\n`);
  for (const r of resultados) {
    const marca = r.ok ? "ok  " : "FALHA";
    const detalhe = r.ok
      ? `${r.status} em ${r.ms}ms`
      : `${r.motivo}${r.corpo ? ` — ${r.corpo}` : ""}`;
    console.log(`  ${marca} ${r.nome} — ${detalhe}`);
  }
  const falhas = resultados.filter((r) => !r.ok).length;
  console.log(`\n${resultados.length - falhas}/${resultados.length} conforme`);
}

const ePrincipal = import.meta.url === `file://${process.argv[1]}`;
if (ePrincipal) {
  const args = argumentos(process.argv.slice(2));
  if (args.ajuda) {
    console.log("uso: node scripts/smoke-webhooks.mjs [--url URL] [--chave ANON] [--json]");
    process.exit(0);
  }
  const resultados = await executarSmoke({ base: args.url, chave: args.chave });
  if (args.json) console.log(JSON.stringify({ base: args.url, resultados }, null, 2));
  else imprimirTexto(resultados, args.url);
  process.exit(resultados.every((r) => r.ok) ? 0 : 1);
}
