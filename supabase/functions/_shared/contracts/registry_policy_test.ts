/**
 * E-058 do PLANO_190 — "v1 nunca quebra sem Sunset".
 *
 * Este e o teste que impede o resto do time de quebrar contrato em silencio. Ele nao conhece
 * contrato nenhum por nome: varre TODO contrato exportado por `contracts/webhooks/` (via
 * `descobrirContratos`) e reprova a PR se a declaracao violar a politica do
 * `docs/adr/0003-versionamento-contratos.md`:
 *
 *   1. versao `depreciada` tem de ter `sunset`, data valida e no FUTURO — sem isso a depreciacao
 *      nao tem prazo e o emissor antigo quebra sem aviso (ou ja quebrou);
 *   2. o default de um contrato nao pode ser a versao mais nova enquanto houver versao ativa mais
 *      antiga — era o jeito mais facil de quebrar quem nao manda header;
 *   3. a canonica nao pode estar depreciada e toda versao nao canonica tem de ter `upcast`.
 *
 * Sobre o teste passar com zero contratos: `contracts/webhooks/` ainda nao existe (os contratos
 * reais sao das etapas E-054 a E-056), e varrer o vazio passa. Isso NAO e acidental, e a
 * vacuidade e vigiada: se o diretorio existir com arquivo `.ts` dentro e a varredura nao achar
 * contrato nenhum, o teste FALHA — e o sintoma de contrato que nao foi exportado, que deixaria a
 * guarda sem dentes justamente quando ela passa a importar. As regras em si ja tem dentes hoje:
 * sao exercitadas contra os contratos de amostra do fim do arquivo.
 */
import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import {
  type Contrato,
  type ContratoDescoberto,
  defineContract,
  descobrirContratos,
  versaoMaisAntigaAtiva,
} from "./registry.ts";

const DIRETORIO_CONTRATOS = new URL("./webhooks/", import.meta.url);

/**
 * Violacoes de politica de um contrato, em texto. Lista vazia = contrato em conformidade.
 * Separado do `Deno.test` para poder ser exercitado contra amostras propositalmente erradas.
 */
export function violacoesDePolitica(contrato: Contrato, agora: Date = new Date()): string[] {
  const problemas: string[] = [];
  const { nome, versoes, versaoPadrao, versaoCanonica } = contrato;

  const padrao = versoes.find((v) => v.versao === versaoPadrao);
  if (!padrao) {
    problemas.push(`${nome}: default ${versaoPadrao} nao esta entre as versoes declaradas.`);
  } else if (padrao.status !== "ativa") {
    problemas.push(`${nome}: default ${versaoPadrao} esta ${padrao.status}.`);
  }

  // Regra 2, na forma correta: o default e a mais antiga ATIVA. Contrato de versao unica tem
  // default igual a canonica sem quebrar ninguem — nao existe versao mais antiga para apontar.
  const maisAntigaAtiva = versaoMaisAntigaAtiva(contrato);
  if (maisAntigaAtiva && maisAntigaAtiva.versao !== versaoPadrao) {
    problemas.push(
      `${nome}: default e ${versaoPadrao}, mas a versao ativa mais antiga e ${maisAntigaAtiva.versao}; quem nao manda header iria para a versao errada.`,
    );
  }

  const ativas = versoes.filter((v) => v.status === "ativa");
  if (ativas.length > 1 && versaoPadrao === versaoCanonica) {
    problemas.push(
      `${nome}: default ${versaoPadrao} e a versao mais nova, com ${ativas.length} versoes ativas; cliente sem header seria obrigado a falar a versao nova.`,
    );
  }

  for (const versao of versoes) {
    if (versao.status !== "depreciada") continue;

    if (!versao.sunset) {
      problemas.push(`${nome}: versao ${versao.versao} depreciada sem "sunset".`);
      continue;
    }
    const prazo = new Date(versao.sunset);
    if (Number.isNaN(prazo.getTime())) {
      problemas.push(`${nome}: versao ${versao.versao} com "sunset" invalido (${versao.sunset}).`);
      continue;
    }
    if (prazo.getTime() <= agora.getTime()) {
      problemas.push(
        `${nome}: versao ${versao.versao} tem sunset no passado (${versao.sunset}); ou o prazo volta para o futuro ou a versao sai do registry (docs/webhooks/RUNBOOK-SUNSET.md).`,
      );
    }
  }

  const canonica = versoes[versoes.length - 1];
  if (canonica && canonica.versao !== versaoCanonica) {
    problemas.push(`${nome}: canonica declarada (${versaoCanonica}) nao e a ultima da lista.`);
  }
  if (canonica && canonica.status !== "ativa") {
    problemas.push(`${nome}: a canonica ${canonica.versao} esta ${canonica.status}.`);
  }
  for (const versao of versoes.slice(0, -1)) {
    if (typeof versao.upcast !== "function") {
      problemas.push(`${nome}: versao ${versao.versao} nao e canonica e nao tem "upcast".`);
    }
  }

  return problemas;
}

async function arquivosDeContrato(diretorio: URL): Promise<string[]> {
  const arquivos: string[] = [];
  try {
    for await (const entrada of Deno.readDir(diretorio)) {
      if (!entrada.isFile || !entrada.name.endsWith(".ts")) continue;
      if (entrada.name.endsWith("_test.ts") || entrada.name.endsWith(".test.ts")) continue;
      arquivos.push(entrada.name);
    }
  } catch (erro) {
    if (erro instanceof Deno.errors.NotFound) return [];
    throw erro;
  }
  return arquivos.sort();
}

// --- A varredura de verdade -------------------------------------------------------------------

Deno.test("todo contrato de contracts/webhooks/ cumpre a politica de versionamento", async () => {
  const descobertos = await descobrirContratos(DIRETORIO_CONTRATOS);

  const falhas: string[] = [];
  for (const { contrato, arquivo, exportado } of descobertos) {
    for (const problema of violacoesDePolitica(contrato)) {
      falhas.push(`${arquivo} (export ${exportado}) -> ${problema}`);
    }
  }

  assertEquals(falhas, [], `politica de versionamento violada:\n${falhas.join("\n")}`);
});

Deno.test("dois contratos nao podem usar o mesmo nome", async () => {
  const descobertos = await descobrirContratos(DIRETORIO_CONTRATOS);
  const porNome = new Map<string, ContratoDescoberto[]>();
  for (const item of descobertos) {
    porNome.set(item.contrato.nome, [...(porNome.get(item.contrato.nome) ?? []), item]);
  }

  const repetidos = [...porNome.entries()]
    .filter(([, itens]) => itens.length > 1)
    .map(([nome, itens]) => `${nome}: ${itens.map((i) => i.arquivo).join(", ")}`);

  assertEquals(repetidos, [], `nome de contrato repetido:\n${repetidos.join("\n")}`);
});

// Guarda contra guarda vazia: e o que torna "passa com zero contratos" uma decisao, nao um
// acidente. Enquanto nao houver arquivo, a varredura passa de proposito; no dia em que houver
// arquivo e nenhum contrato sair dele, este teste quebra em vez de dar verde falso.
Deno.test("a varredura nao pode ficar vazia depois que os contratos existirem", async () => {
  const arquivos = await arquivosDeContrato(DIRETORIO_CONTRATOS);
  const descobertos = await descobrirContratos(DIRETORIO_CONTRATOS);

  if (arquivos.length === 0) {
    // Estado esperado hoje: E-054 a E-056 ainda nao criaram os contratos reais.
    assertEquals(descobertos.length, 0);
    return;
  }

  assertEquals(
    descobertos.length > 0,
    true,
    `contracts/webhooks/ tem ${arquivos.length} arquivo(s) (${
      arquivos.join(", ")
    }) e nenhum exporta contrato de defineContract — a politica estaria passando sem verificar nada.`,
  );
});

// --- As regras tem dentes hoje: amostras propositalmente erradas ------------------------------

const Amostra1 = z.object({ a: z.string() }).strict();
const Amostra2 = z.object({ a: z.string(), b: z.string() }).strict();
const subirAmostra = (dados: z.infer<typeof Amostra1>) => ({ ...dados, b: "x" });

const DIA = 24 * 60 * 60 * 1000;

Deno.test("regra do sunset: data no passado e reprovada", () => {
  const contrato = defineContract({
    nome: "amostra-sunset",
    versoes: [
      {
        versao: "1",
        schema: Amostra1,
        status: "depreciada",
        sunset: new Date(Date.now() + 30 * DIA).toISOString(),
        upcast: subirAmostra,
      },
      { versao: "2", schema: Amostra2, status: "ativa" },
    ],
  });

  // Hoje: em conformidade.
  assertEquals(violacoesDePolitica(contrato), []);

  // Mesmo contrato, 60 dias depois do sunset: reprovado.
  const depois = new Date(Date.now() + 90 * DIA);
  const problemas = violacoesDePolitica(contrato, depois);
  assertEquals(problemas.length, 1);
  assertStringIncludes(problemas[0], "sunset no passado");
});

Deno.test("regra do default: versao mais nova como default e reprovada", () => {
  // `defineContract` nunca produz isto; o objeto e montado na mao justamente para provar que a
  // regra pega o caso, inclusive se alguem trocar o calculo do default amanha.
  const torto: Contrato = {
    ...defineContract({
      nome: "amostra-default",
      versoes: [
        { versao: "1", schema: Amostra1, status: "ativa", upcast: subirAmostra },
        { versao: "2", schema: Amostra2, status: "ativa" },
      ],
    }),
    versaoPadrao: "2",
  };

  const problemas = violacoesDePolitica(torto);
  assertEquals(problemas.length, 2);
  assertStringIncludes(problemas[0], "a versao ativa mais antiga e 1");
  assertStringIncludes(problemas[1], "e a versao mais nova");
});

Deno.test("regra do default: contrato de versao unica e aprovado", () => {
  const unica = defineContract({
    nome: "amostra-unica",
    versoes: [{ versao: "1", schema: Amostra1, status: "ativa" }],
  });
  // Aqui default == canonica e esta correto: nao existe versao ativa mais antiga.
  assertEquals(unica.versaoPadrao, unica.versaoCanonica);
  assertEquals(violacoesDePolitica(unica), []);
});

Deno.test("regra do upcast: versao nao canonica sem upcast e reprovada", () => {
  const torto: Contrato = {
    ...defineContract({
      nome: "amostra-upcast",
      versoes: [
        { versao: "1", schema: Amostra1, status: "ativa", upcast: subirAmostra },
        { versao: "2", schema: Amostra2, status: "ativa" },
      ],
    }),
    versoes: [
      { versao: "1", schema: Amostra1, status: "ativa" },
      { versao: "2", schema: Amostra2, status: "ativa" },
    ],
  };

  const problemas = violacoesDePolitica(torto);
  assertEquals(problemas.length, 1);
  assertStringIncludes(problemas[0], 'nao tem "upcast"');
});

Deno.test("regra da canonica: canonica depreciada e reprovada", () => {
  const torto: Contrato = {
    ...defineContract({
      nome: "amostra-canonica",
      versoes: [
        { versao: "1", schema: Amostra1, status: "ativa", upcast: subirAmostra },
        { versao: "2", schema: Amostra2, status: "ativa" },
      ],
    }),
    versoes: [
      { versao: "1", schema: Amostra1, status: "ativa", upcast: subirAmostra },
      {
        versao: "2",
        schema: Amostra2,
        status: "depreciada",
        sunset: new Date(Date.now() + 30 * DIA).toISOString(),
      },
    ],
  };

  const problemas = violacoesDePolitica(torto);
  assertEquals(problemas.length, 1);
  assertStringIncludes(problemas[0], "a canonica 2 esta depreciada");
});
