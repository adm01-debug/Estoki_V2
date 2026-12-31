// F175: o achado dizia "65 funcoes deployadas e vivas sem nenhum chamador". Medido na main
// atual (13/12/2026) sobre 224 pastas com `index.ts`: nenhuma das sem consumidor esta publicada
// em producao — nao existe funcao viva sem consumidor hoje. O que existe e codigo morto no repo:
// funcoes que nunca foram implantadas e que o app nao chama.
//
// A fonte da verdade da classificacao e `scripts/edge-functions/decisao-edges.json`, medido pelo
// outro agente via `medir-decisoes.mjs`. Esta guarda nao repete a lista: ela cobra que a lista
// continue completa e que o app nao chame funcao que nao esta publicada.
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const RAIZ = join(__dirname, "../../..");
const ESTE_ARQUIVO = "funcoes-edge-sem-chamador.test.ts";

/** Chamadas do app para funcao que o inventario mediu como nunca publicada. Sao defeito vivo:
 *  o botao existe, o endpoint responde 404. Ficam listadas para a guarda nao acusar o mesmo
 *  problema todo dia — e porque consertar exige publicar a funcao (ou trocar o botao), decisao
 *  que depende de liberar slot no plano Supabase.
 *
 *  Vazia desde 19/12/2026: as duas entradas anteriores eram isencao morta. Medido em producao,
 *  `POST /functions/v1/admin-convidar-usuario` e `/wave-optimize` respondem **401** (funcao
 *  publicada recusando sessao), nao 404 — as duas foram implantadas e o inventario as classifica
 *  como `mantem`. Isencao que nao corresponde a `nao-publicada` nunca falha, entao mascara a
 *  proxima regressao em vez de sinalizar. Um item so entra aqui com o 404 medido.
 *
 *  `webhook-replay` (E-043) entra na excecao por ser funcao nova da mesma entrega: o botao de
 *  reenvio (`useWebhookEvents.ts:54`) e a edge foram criados juntos e sobem no deploy do merge.
 *  Antes do deploy o endpoint responde 404 por nao existir, nao por regressao.
 *
 *  `eventos-painel` segue o mesmo caso: o painel da malha de eventos (`/admin/eventos`) e a edge
 *  nasceram juntos na mesma entrega, e o deploy das edges roda depois do merge. */
const APP_CHAMA_NAO_PUBLICADA: string[] = [
  "webhook-replay",
  "eventos-painel",
  // integration-credenciais (F081): a tela /admin/integracoes e a edge nasceram juntas; o deploy
  // das edges sobe depois do merge, entao ate la o endpoint responde 404 por nao existir.
  "integration-credenciais",
  // E149 (30/12/2026): conferido na porta publica com a chave do site - POST responde 404, a
  // funcao nao esta em producao. Entraram aqui para a guarda nao acusar o mesmo furo todo dia;
  // a lista do que esta quebrado e a prova ficam em scripts/edge-functions/conferir-funcoes.mjs,
  // que cobra do inventario o estado real. Publicadas, saem desta lista.
  "push-subscribe",
  "wave-merge",
  "wave-split",
];

type Decisao = "mantem" | "publica-por-design" | "nao-publicada" | "removido" | string;

interface Entrada {
  slug: string;
  decisao: Decisao;
}

function ler(caminho: string): string {
  try {
    return readFileSync(caminho, "utf8");
  } catch {
    return "";
  }
}

function arquivos(raiz: string, extensoes: string[]): string[] {
  const achados: string[] = [];
  let entradas: string[];
  try {
    entradas = readdirSync(raiz);
  } catch {
    return achados;
  }
  for (const entrada of entradas) {
    const caminho = join(raiz, entrada);
    if (statSync(caminho).isDirectory()) achados.push(...arquivos(caminho, extensoes));
    else if (extensoes.some((ext) => entrada.endsWith(ext))) achados.push(caminho);
  }
  return achados;
}

function funcoesNoRepo(): string[] {
  const dir = join(RAIZ, "supabase/functions");
  return readdirSync(dir)
    .filter((nome) => {
      try {
        return statSync(join(dir, nome, "index.ts")).isFile();
      } catch {
        return false;
      }
    })
    .sort();
}

const REGISTRO: Entrada[] = JSON.parse(
  ler(join(RAIZ, "scripts/edge-functions/decisao-edges.json")) || '{"funcoes":[]}'
).funcoes;

/** Codigo do app, sem o proprio teste: o teste cita os slugs por definicao.
 *
 *  `src/lib/edge/contracts.ts` tambem sai: e o mapa de versao de contrato por slug, nao
 *  chamada. Sem retirar, declarar o contrato de uma funcao nao publicada vira "o app chama"
 *  e a guarda acusa o proprio registro que a E-061/E-062 criou. A deteccao continua sendo
 *  por mencao literal do slug no codigo, entao chamada em qualquer outro arquivo segue pega. */
const CODIGO_DO_APP = arquivos(join(RAIZ, "src"), [".ts", ".tsx"])
  .filter(
    (caminho) =>
      !caminho.endsWith(ESTE_ARQUIVO) &&
      !caminho.endsWith(".test.ts") &&
      !caminho.endsWith(".test.tsx") &&
      !caminho.endsWith("lib/edge/contracts.ts")
  )
  .map(ler)
  .join("\n");

function appChama(nome: string): boolean {
  return new RegExp(`"${nome}"|'${nome}'`).test(CODIGO_DO_APP);
}

describe("edge functions x classificacao (F175)", () => {
  it("toda funcao no repositorio tem classificacao medida no inventario", () => {
    const classificadas = new Set(REGISTRO.map((entrada) => entrada.slug));
    const semClassificacao = funcoesNoRepo().filter((nome) => !classificadas.has(nome));
    expect(
      semClassificacao,
      `Sem entrada em scripts/edge-functions/decisao-edges.json: ${semClassificacao.join(", ")}. ` +
        `Rode "node scripts/edge-functions/medir-decisoes.mjs --escrever".`
    ).toEqual([]);
  });

  it("o app nao chama funcao que o inventario diz nunca publicada", () => {
    const conhecidas = new Set(APP_CHAMA_NAO_PUBLICADA);
    const quebradas = REGISTRO.filter(
      (entrada) => entrada.decisao === "nao-publicada" && !conhecidas.has(entrada.slug)
    )
      .map((entrada) => entrada.slug)
      .filter(appChama);

    expect(
      quebradas,
      `O app chama funcao que nao existe em producao: ${quebradas.join(", ")}. Publique a funcao ` +
        `ou remova a chamada; se ja era conhecida, liste em APP_CHAMA_NAO_PUBLICADA.`
    ).toEqual([]);
  });
});
