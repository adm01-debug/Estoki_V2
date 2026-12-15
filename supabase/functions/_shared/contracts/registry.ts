/**
 * Registry de contratos versionados das Edge Functions (E-052/E-053 do PLANO_190).
 *
 * Problema que isto resolve: hoje nenhuma funcao negocia versao de contrato
 * (`grep -rn "Estoki-Contract-Version" supabase/functions src` -> vazio em 02/12/2026). Endurecer
 * um schema de webhook, portanto, quebra em silencio todo emissor que ja esta no ar. O registry
 * separa as tres coisas que estavam misturadas: (a) quais versoes de um contrato existem,
 * (b) qual versao a requisicao pediu, (c) qual formato o processamento interno recebe.
 *
 * A politica de transporte esta decidida em `docs/adr/0003-versionamento-contratos.md`. Em resumo:
 *   - a versao vem no header `X-Estoki-Contract-Version`;
 *   - header ausente = versao mais ANTIGA ativa, nunca a mais nova (cliente velho nao pode
 *     quebrar por nao mandar header);
 *   - versao desconhecida = 400 `UNSUPPORTED_VERSION`, que e deliberadamente diferente do 422 de
 *     validacao de corpo: 422 e "o corpo nao casa com o schema", 400 aqui e "nao existe o contrato
 *     que voce pediu" — o corpo nem chegou a ser lido;
 *   - versao depreciada responde com `Deprecation`, `Sunset` e `Link; rel="deprecation"`.
 *
 * Uso numa funcao:
 *
 *   const v = resolveVersion(req, MeuContrato);
 *   if (!v.ok) return v.resposta;                  // 400 UNSUPPORTED_VERSION
 *   const corpo = await parseBody(req, v.data.versao.schema);
 *   if (!corpo.ok) return corpo.resposta;          // 422 VALIDATION_ERROR
 *   const canonico = aplicarUpcasts(MeuContrato, v.data.versao.versao, corpo.data);
 *   return comHeadersDeVersao(minhaResposta(canonico), v.data.versao);
 */
import type { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../cors.ts";
import { requestIdFrom } from "../logger.ts";

/** Header de transporte da versao. Decisao 1 do ADR 0003. */
export const HEADER_VERSAO_CONTRATO = "X-Estoki-Contract-Version";

/**
 * Codigo do erro 400 de negociacao de versao. Nao entra em `CODIGOS` de `envelope.ts` porque nao e
 * erro de conteudo: `envelope.ts` cataloga falhas do corpo/sessao/metodo, e esta e falha de
 * negociacao — o corpo ainda nao foi lido. Grafado em MAIUSCULA como todos os outros codigos do
 * envelope; o plano escreve `unsupported_version` em minuscula, e esta constante e a grafia oficial.
 */
export const CODIGO_VERSAO_NAO_SUPORTADA = "UNSUPPORTED_VERSION";

/** Destino do `Link; rel="deprecation"` quando a versao nao declara um `doc` proprio. */
export const DOC_DEPRECACAO_PADRAO =
  "https://github.com/adm01-debug/Estoki_V2/blob/main/docs/webhooks/RUNBOOK-SUNSET.md";

/** Marca de objeto produzido por `defineContract`, usada por `ehContrato` na varredura do E-058. */
export const MARCA_CONTRATO = "estoki.contrato.v1";

export type StatusVersao = "ativa" | "depreciada";

/**
 * De onde a versao pode ser lida. `header-ou-path` existe para emissor externo que nao permite
 * header custom no endpoint (Stripe): ai a versao sai do sufixo `-v<N>` do path. Decisao 5 do ADR.
 */
export type OrigemVersao = "header" | "header-ou-path";

export interface VersaoContrato<TSchema extends z.ZodTypeAny = z.ZodTypeAny> {
  /** Identificador da versao como o cliente o envia no header. Ex.: "1", "2". */
  readonly versao: string;
  /** Schema Zod do corpo NESTA versao. */
  readonly schema: TSchema;
  readonly status: StatusVersao;
  /** Data ISO 8601 do fim do suporte. Obrigatoria quando `status` e "depreciada". */
  readonly sunset?: string;
  /** URL do documento do `Link; rel="deprecation"`. Default: `DOC_DEPRECACAO_PADRAO`. */
  readonly doc?: string;
  /**
   * Converte o payload desta versao no payload da versao SEGUINTE da lista. Obrigatorio em toda
   * versao que nao e a canonica (a ultima declarada), para que o processamento interno receba
   * sempre um formato so.
   */
  readonly upcast?: (dados: z.infer<TSchema>) => unknown;
}

export interface Contrato {
  readonly marca: typeof MARCA_CONTRATO;
  readonly nome: string;
  /** Versoes em ordem da mais ANTIGA para a mais NOVA. A ordem da declaracao e a ordem da versao. */
  readonly versoes: readonly VersaoContrato[];
  /** Versao usada quando o cliente nao pede nenhuma: a mais antiga ainda ativa. */
  readonly versaoPadrao: string;
  /** Formato interno: a versao mais nova, para onde os `upcast` apontam. */
  readonly versaoCanonica: string;
  readonly origemDaVersao: OrigemVersao;
}

export interface DefinicaoContrato {
  readonly nome: string;
  readonly versoes: readonly VersaoContrato[];
  readonly origemDaVersao?: OrigemVersao;
}

function erroDeDefinicao(nome: string, motivo: string): Error {
  return new Error(`Contrato "${nome}" invalido: ${motivo}`);
}

/**
 * Declara um contrato versionado. Falha no carregamento do modulo (nao em producao, sob trafego) se
 * a declaracao violar a politica do ADR 0003. Cada regra abaixo existe porque sua ausencia e um
 * jeito silencioso de quebrar emissor antigo.
 */
export function defineContract(definicao: DefinicaoContrato): Contrato {
  const { nome, versoes } = definicao;

  if (!nome.trim()) throw new Error('Contrato invalido: "nome" e obrigatorio.');
  if (versoes.length === 0) throw erroDeDefinicao(nome, "precisa de ao menos uma versao.");

  const ids = versoes.map((v) => v.versao);
  const duplicadas = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicadas.length) {
    throw erroDeDefinicao(
      nome,
      `versao declarada duas vezes: ${[...new Set(duplicadas)].join(", ")}.`,
    );
  }
  if (ids.some((id) => !id.trim())) throw erroDeDefinicao(nome, "versao com identificador vazio.");

  // So da para checar ordem quando os identificadores sao numericos — que e o formato que o ADR
  // adota. Sem isto, declarar [v2, v1] faria a "mais antiga ativa" ser a v2 e o upcast correr ao
  // contrario, os dois em silencio.
  if (ids.every((id) => /^\d+$/.test(id))) {
    const numeros = ids.map(Number);
    const crescente = numeros.every((n, i) => i === 0 || n > numeros[i - 1]);
    if (!crescente) {
      throw erroDeDefinicao(
        nome,
        `versoes devem ser declaradas da mais antiga para a mais nova (recebido: ${
          ids.join(", ")
        }).`,
      );
    }
  }

  for (const v of versoes) {
    if (v.status === "depreciada") {
      if (!v.sunset) {
        throw erroDeDefinicao(
          nome,
          `versao ${v.versao} esta depreciada sem "sunset"; sem data o emissor nunca sabe ate quando pode mandar.`,
        );
      }
      if (Number.isNaN(new Date(v.sunset).getTime())) {
        throw erroDeDefinicao(
          nome,
          `versao ${v.versao} tem "sunset" que nao e data ISO: ${v.sunset}.`,
        );
      }
    }
  }

  const canonica = versoes[versoes.length - 1];
  if (canonica.status !== "ativa") {
    throw erroDeDefinicao(
      nome,
      `a versao mais nova (${canonica.versao}) e o formato interno canonico e nao pode estar depreciada.`,
    );
  }

  for (const v of versoes.slice(0, -1)) {
    if (typeof v.upcast !== "function") {
      throw erroDeDefinicao(
        nome,
        `versao ${v.versao} nao e a canonica (${canonica.versao}) e precisa declarar "upcast".`,
      );
    }
  }

  const maisAntigaAtiva = versoes.find((v) => v.status === "ativa");
  if (!maisAntigaAtiva) throw erroDeDefinicao(nome, "nenhuma versao ativa.");

  return {
    marca: MARCA_CONTRATO,
    nome,
    versoes: [...versoes],
    versaoPadrao: maisAntigaAtiva.versao,
    versaoCanonica: canonica.versao,
    origemDaVersao: definicao.origemDaVersao ?? "header",
  };
}

export function ehContrato(valor: unknown): valor is Contrato {
  if (typeof valor !== "object" || valor === null) return false;
  const candidato = valor as { marca?: unknown; nome?: unknown; versoes?: unknown };
  return candidato.marca === MARCA_CONTRATO &&
    typeof candidato.nome === "string" &&
    Array.isArray(candidato.versoes);
}

export function obterVersao(contrato: Contrato, versao: string): VersaoContrato | undefined {
  return contrato.versoes.find((v) => v.versao === versao);
}

/** Igual a `obterVersao`, mas lanca: use quando a versao vem do proprio contrato. */
export function obterVersaoObrigatoria(contrato: Contrato, versao: string): VersaoContrato {
  const encontrada = obterVersao(contrato, versao);
  if (!encontrada) {
    throw new Error(`Contrato "${contrato.nome}" nao declara a versao ${versao}.`);
  }
  return encontrada;
}

/** A versao mais antiga com `status: "ativa"` — o default do ADR, recalculado de fora. */
export function versaoMaisAntigaAtiva(contrato: Contrato): VersaoContrato | undefined {
  return contrato.versoes.find((v) => v.status === "ativa");
}

/** ISO 8601 -> HTTP-date (RFC 1123/IMF-fixdate), formato exigido pelo header `Sunset` (RFC 8594). */
export function sunsetHttpDate(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) throw new Error(`"sunset" nao e data ISO: ${iso}`);
  return data.toUTCString();
}

/**
 * Headers de resposta da versao resolvida. `X-Estoki-Contract-Version` sempre; os tres de
 * depreciacao so quando a versao esta depreciada, para o emissor descobrir o prazo sem ler doc.
 */
export function headersDeVersao(versao: VersaoContrato): Record<string, string> {
  const headers: Record<string, string> = { [HEADER_VERSAO_CONTRATO]: versao.versao };
  if (versao.status !== "depreciada") return headers;

  headers["Deprecation"] = "true";
  if (versao.sunset) headers["Sunset"] = sunsetHttpDate(versao.sunset);
  headers["Link"] = `<${versao.doc ?? DOC_DEPRECACAO_PADRAO}>; rel="deprecation"`;
  return headers;
}

/**
 * Devolve a resposta com os headers de versao aplicados. Cria uma Response nova porque resposta
 * vinda de `fetch` tem headers imutaveis e um `set` ali falharia em silencio.
 */
export function comHeadersDeVersao(resposta: Response, versao: VersaoContrato): Response {
  const headers = new Headers(resposta.headers);
  for (const [chave, valor] of Object.entries(headersDeVersao(versao))) {
    headers.set(chave, valor);
  }
  return new Response(resposta.body, {
    status: resposta.status,
    statusText: resposta.statusText,
    headers,
  });
}

export interface ErroVersao {
  readonly success: false;
  readonly error: string;
  readonly code: typeof CODIGO_VERSAO_NAO_SUPORTADA;
  readonly details: {
    readonly versao_recebida: string;
    readonly versoes_suportadas: readonly string[];
  };
}

/** Corpo do 400. Mesmo shape de `montarErro` do envelope, para o front nao ter dois parsers. */
export function montarErroVersao(contrato: Contrato, recebida: string): ErroVersao {
  return {
    success: false,
    error: `Versao de contrato nao suportada: ${recebida}`,
    code: CODIGO_VERSAO_NAO_SUPORTADA,
    details: {
      versao_recebida: recebida,
      versoes_suportadas: contrato.versoes.map((v) => v.versao),
    },
  };
}

/**
 * 400 de versao. Nao leva `X-Estoki-Contract-Version`: nada foi resolvido, e anunciar a versao
 * default aqui faria o cliente achar que o pedido foi atendido noutra versao.
 */
export function respostaVersaoNaoSuportada(
  req: Request,
  contrato: Contrato,
  recebida: string,
): Response {
  return new Response(JSON.stringify(montarErroVersao(contrato, recebida)), {
    status: 400,
    headers: {
      ...getCorsHeaders(req),
      "Content-Type": "application/json",
      "x-request-id": requestIdFrom(req),
    },
  });
}

export interface VersaoResolvida {
  readonly versao: VersaoContrato;
  /** true quando o cliente nao pediu versao e caiu no default. Alimenta a telemetria do E-059. */
  readonly veioDoPadrao: boolean;
  readonly origem: "header" | "path" | "padrao";
  readonly headers: Record<string, string>;
}

export type ResultadoVersao =
  | { ok: true; data: VersaoResolvida }
  | { ok: false; resposta: Response };

/** Sufixo `-v<N>` do ultimo segmento do path (`/functions/v1/stripe-webhook-v2` -> "2"). */
export function versaoNoPath(url: string): string | undefined {
  let caminho: string;
  try {
    caminho = new URL(url).pathname;
  } catch {
    return undefined;
  }
  const segmento = caminho.split("/").filter(Boolean).pop() ?? "";
  return /-v(\d+)$/.exec(segmento)?.[1];
}

/**
 * Resolve a versao do contrato para esta requisicao. Nao le o corpo: so negocia a versao, e e o
 * primeiro passo do handler, antes de qualquer `parseBody`.
 */
export function resolveVersion(req: Request, contrato: Contrato): ResultadoVersao {
  let pedida = (req.headers.get(HEADER_VERSAO_CONTRATO) ?? "").trim();
  let origem: VersaoResolvida["origem"] = "header";

  if (!pedida && contrato.origemDaVersao === "header-ou-path") {
    const doPath = versaoNoPath(req.url);
    if (doPath) {
      pedida = doPath;
      origem = "path";
    }
  }

  if (!pedida) {
    const versao = obterVersaoObrigatoria(contrato, contrato.versaoPadrao);
    return {
      ok: true,
      data: { versao, veioDoPadrao: true, origem: "padrao", headers: headersDeVersao(versao) },
    };
  }

  const versao = obterVersao(contrato, pedida);
  if (!versao) {
    return { ok: false, resposta: respostaVersaoNaoSuportada(req, contrato, pedida) };
  }

  return {
    ok: true,
    data: { versao, veioDoPadrao: false, origem, headers: headersDeVersao(versao) },
  };
}

/**
 * Aplica a cadeia de `upcast` da versao pedida ate a canonica (E-053), para o processamento interno
 * ver um formato so. Com uma versao unica, devolve os dados como estao.
 *
 * Lanca se a versao nao existe no contrato — erro de programacao, nao de requisicao: `resolveVersion`
 * ja barrou versao de cliente com 400 antes disto.
 */
export function aplicarUpcasts<T = unknown>(
  contrato: Contrato,
  versao: string,
  dados: unknown,
): T {
  const inicio = contrato.versoes.findIndex((v) => v.versao === versao);
  if (inicio < 0) {
    throw new Error(`Contrato "${contrato.nome}" nao declara a versao ${versao}.`);
  }

  let atual = dados;
  for (const passo of contrato.versoes.slice(inicio, -1)) {
    // `defineContract` garante `upcast` em toda versao nao canonica; a guarda e para o caso de
    // alguem montar um Contrato na mao, sem passar pela fabrica.
    if (typeof passo.upcast !== "function") {
      throw new Error(`Contrato "${contrato.nome}": versao ${passo.versao} sem "upcast".`);
    }
    atual = passo.upcast(atual);
  }
  return atual as T;
}

export interface ContratoDescoberto {
  readonly contrato: Contrato;
  /** Nome do arquivo em `contracts/webhooks/`, para a mensagem de falha apontar o culpado. */
  readonly arquivo: string;
  /** Nome do export dentro do arquivo. */
  readonly exportado: string;
}

/**
 * Varre um diretorio e devolve todo contrato exportado por seus modulos. E assim que o teste de
 * politica (E-058) cobre TODOS os contratos sem lista fixa: contrato novo em
 * `contracts/webhooks/` entra na varredura no mesmo commit em que nasce.
 *
 * De proposito NAO existe registro global populado por `defineContract`: contrato de brinquedo
 * definido dentro de um `_test.ts` nao pode cair na varredura de politica.
 *
 * Diretorio inexistente devolve lista vazia — e o estado de hoje, com `contracts/webhooks/` ainda
 * por criar.
 */
export async function descobrirContratos(
  base: URL = new URL("./webhooks/", import.meta.url),
): Promise<ContratoDescoberto[]> {
  const nomes: string[] = [];
  try {
    for await (const entrada of Deno.readDir(base)) {
      if (!entrada.isFile) continue;
      if (!entrada.name.endsWith(".ts")) continue;
      if (entrada.name.endsWith("_test.ts") || entrada.name.endsWith(".test.ts")) continue;
      nomes.push(entrada.name);
    }
  } catch (erroLeitura) {
    if (erroLeitura instanceof Deno.errors.NotFound) return [];
    throw erroLeitura;
  }

  nomes.sort();

  const descobertos: ContratoDescoberto[] = [];
  for (const arquivo of nomes) {
    const modulo: Record<string, unknown> = await import(new URL(arquivo, base).href);
    for (const [exportado, valor] of Object.entries(modulo)) {
      if (ehContrato(valor)) descobertos.push({ contrato: valor, arquivo, exportado });
    }
  }
  return descobertos;
}
