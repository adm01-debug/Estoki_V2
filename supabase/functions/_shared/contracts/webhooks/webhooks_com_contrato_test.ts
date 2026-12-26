/**
 * Toda funcao de webhook tem contrato versionado E o usa.
 *
 * O buraco que este teste fecha: `registry_policy_test.ts` audita os contratos que EXISTEM. Um
 * webhook publicado sem contrato nenhum nao aparecia em lugar nenhum da auditoria -- era o caso de
 * `shipping-track-webhook`, `webhook-receiver` e `webhook-replay`, medido em 26/12/2026, tres das
 * seis rotas de webhook. Declarar o contrato tambem nao basta: se o handler nao chama
 * `resolveVersion`, o header de versao e ignorado e o contrato vira documentacao.
 */
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

import { CONTRATOS_WEBHOOK, contratoDeWebhook } from "./index.ts";

const RAIZ_FUNCOES = new URL("../../../", import.meta.url);

/**
 * O que conta como "funcao de webhook": diretorio cujo nome tem `webhook`. Regra de nome, e nao
 * lista escrita a mao, para que webhook novo entre na auditoria sem ninguem lembrar de inscrever.
 */
function ehFuncaoDeWebhook(nome: string): boolean {
  return nome.includes("webhook");
}

async function funcoesDeWebhook(): Promise<string[]> {
  const nomes: string[] = [];
  for await (const entrada of Deno.readDir(RAIZ_FUNCOES)) {
    if (!entrada.isDirectory || entrada.name.startsWith("_")) continue;
    if (!ehFuncaoDeWebhook(entrada.name)) continue;
    try {
      await Deno.stat(new URL(`${entrada.name}/index.ts`, RAIZ_FUNCOES));
      nomes.push(entrada.name);
    } catch {
      // diretorio sem index.ts nao e funcao servida
    }
  }
  return nomes.sort();
}

/** Lê todo `.ts` da funcao: o wiring pode estar num modulo ao lado (webhook-replay/reprocessar.ts). */
async function fonteDaFuncao(nome: string): Promise<string> {
  const dir = new URL(`${nome}/`, RAIZ_FUNCOES);
  let tudo = "";
  for await (const entrada of Deno.readDir(dir)) {
    if (!entrada.isFile || !entrada.name.endsWith(".ts")) continue;
    if (/(_test|\.test|^contract_test)\.ts$/.test(entrada.name)) continue;
    tudo += await Deno.readTextFile(new URL(entrada.name, dir));
  }
  return tudo;
}

Deno.test("webhooks: toda funcao de webhook tem contrato registrado", async () => {
  const funcoes = await funcoesDeWebhook();
  assertEquals(
    funcoes.length >= 6,
    true,
    `varredura achou so ${funcoes.length} funcoes de webhook -- caminho da raiz errado?`,
  );

  const semContrato = funcoes.filter((nome) => !contratoDeWebhook(nome));
  assertEquals(semContrato, [], `funcao de webhook sem contrato: ${semContrato.join(", ")}`);
});

Deno.test("webhooks: todo contrato declarado aponta para uma funcao que existe", async () => {
  const funcoes = new Set(await funcoesDeWebhook());
  const orfaos = CONTRATOS_WEBHOOK.map((c) => c.nome).filter((nome) => !funcoes.has(nome));
  assertEquals(orfaos, [], `contrato sem funcao correspondente: ${orfaos.join(", ")}`);
});

Deno.test("webhooks: toda funcao de webhook resolve a versao em tempo de execucao", async () => {
  const semWiring: string[] = [];
  for (const nome of await funcoesDeWebhook()) {
    const fonte = await fonteDaFuncao(nome);
    if (!fonte.includes("resolveVersion(")) semWiring.push(`${nome}: nao chama resolveVersion`);
    else if (!fonte.includes("comHeadersDeVersao(")) {
      semWiring.push(`${nome}: resolve a versao mas nao anuncia na resposta`);
    }
  }
  assertEquals(semWiring, [], `contrato declarado e nao usado:\n${semWiring.join("\n")}`);
});

/**
 * Quem exige header para pedir versao, e por que. Emissor externo preso a um endpoint que nao
 * deixa mandar header customizado (transportadora, Stripe) precisa do sufixo `-v<N>` no path; sem
 * isso fica travado na versao padrao para sempre. Lista congelada: contrato novo so entra aqui com
 * motivo escrito.
 */
const SO_POR_HEADER: ReadonlyMap<string, string> = new Map([
  ["webhook-handler", "entrada interna autenticada por sessao, nao emissor externo"],
  ["webhook-replay", "quem chama e a operacao autenticada como admin, nao emissor externo"],
]);

Deno.test("webhooks: so quem tem motivo exige header para pedir a versao", () => {
  const soHeader = CONTRATOS_WEBHOOK
    .filter((c) => c.origemDaVersao === "header")
    .map((c) => c.nome)
    .sort();
  assertEquals(
    soHeader,
    [...SO_POR_HEADER.keys()].sort(),
    `origemDaVersao "header" sem motivo em SO_POR_HEADER: ${soHeader.join(", ")}`,
  );
  for (const [nome, motivo] of SO_POR_HEADER) {
    assertEquals(motivo.length > 20, true, `motivo curto demais para ${nome}`);
  }
});
