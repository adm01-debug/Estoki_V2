/**
 * Trava o par codigo <-> status do envelope.
 *
 * O front so trata 422 como erro de campo (`src/lib/edge/invoke.ts`): um `VALIDATION_ERROR`
 * devolvido com 400 ou 401 chega na UI como falha generica e o campo nao fica marcado. Em 25/12/2026
 * havia 9 pontos assim -- 6 com 400 (`informe user_id ou user_ids`) e 3 com 401 anunciando recusa de
 * sessao como erro de validacao. Este teste e estatico de proposito: a varredura HTTP
 * (`contrato_universal_test.ts`) so alcanca o ramo que a sonda percorre, e esses ficavam fora.
 */
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

const RAIZ = new URL("../../", import.meta.url);

/**
 * Unica excecao sancionada: 413 e limite de tamanho da requisicao, nao violacao de schema, e nao
 * existe codigo melhor no catalogo. Lista congelada -- entrada nova aqui so com motivo.
 */
const EXCECOES_413: ReadonlyMap<string, string> = new Map([
  ["_shared/rate-limit.ts", "413 corpo grande demais: limite de requisicao, nao schema"],
  ["_shared/http.ts", "413 arquivo de upload acima do limite: tamanho, nao schema"],
  ["stripe-webhook/handler.ts", "413 corpo grande demais: limite de requisicao, nao schema"],
]);

async function arquivosTs(dir: URL, prefixo = ""): Promise<string[]> {
  const achados: string[] = [];
  for await (const entrada of Deno.readDir(dir)) {
    const rel = prefixo ? `${prefixo}/${entrada.name}` : entrada.name;
    if (entrada.isDirectory) {
      achados.push(...await arquivosTs(new URL(`${entrada.name}/`, dir), rel));
    } else if (entrada.name.endsWith(".ts")) {
      achados.push(rel);
    }
  }
  return achados;
}

Deno.test("contrato: VALIDATION_ERROR so sai com status 422", async () => {
  const arquivos = await arquivosTs(RAIZ);
  const fora: string[] = [];

  for (const rel of arquivos) {
    if (rel === "_shared/envelope.ts") continue; // e quem define o par
    if (/(_test|\.test)\.ts$/.test(rel) || rel.includes("/testing/")) continue;

    const fonte = await Deno.readTextFile(new URL(rel, RAIZ));
    // `erro(req, <status>, CODIGOS.VALIDATION_ERROR` em uma linha ou quebrado em varias.
    const re = /\berro\(\s*\w+\s*,\s*(\d{3})\s*,\s*CODIGOS\.VALIDATION_ERROR/g;
    for (const m of fonte.matchAll(re)) {
      const status = m[1];
      if (status === "422") continue;
      if (status === "413" && EXCECOES_413.has(rel)) continue;
      const linha = fonte.slice(0, m.index).split("\n").length;
      fora.push(`${rel}:${linha}: VALIDATION_ERROR com status ${status}`);
    }
  }

  assertEquals(fora, [], `codigo e status divergentes:\n${fora.join("\n")}`);
});

Deno.test("contrato: toda excecao de 413 ainda existe e tem motivo", async () => {
  const sumidas: string[] = [];
  for (const [rel, motivo] of EXCECOES_413) {
    assertEquals(motivo.length > 10, true, `excecao sem motivo: ${rel}`);
    try {
      const fonte = await Deno.readTextFile(new URL(rel, RAIZ));
      if (!fonte.includes("CODIGOS.VALIDATION_ERROR")) sumidas.push(`${rel} nao usa mais o codigo`);
    } catch {
      sumidas.push(`${rel} nao existe mais`);
    }
  }
  assertEquals(sumidas, [], `EXCECOES_413 com entrada morta: ${sumidas.join(", ")}`);
});
