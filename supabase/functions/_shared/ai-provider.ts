/**
 * Provedor de IA das edges que chamavam o gateway pago da Lovable.
 *
 * `LOVABLE_API_KEY` nunca foi criada nos secrets do projeto (medicao de 22/12/2026: 19 secrets,
 * nenhum LOVABLE_*), entao `scanner-ocr`, `previsao-demanda` e `ai-assistant` respondiam
 * 503 "falta: LOVABLE_API_KEY" ou caíam no fallback heuristico — a funcionalidade existia no
 * repositorio e nao funcionava em producao. O projeto Lovable aponta para outro Supabase
 * (`mtnsslmweggrmmdcklya`) e sera desligado (etapa 300), logo obter a chave de la nao resolve.
 *
 * Aqui a mesma chamada vai para a API Anthropic, cuja credencial ja existe no projeto, e a
 * resposta volta no formato OpenAI que as tres edges ja sabem ler (`choices[0].message.content`).
 * Assim o diff em cada edge e so a origem da chamada: o parsing, o fallback e os codigos de erro
 * continuam exatamente como estavam.
 */
import { fetchExterno, type OpcoesFetchExterno } from "./fetch-resiliente.ts";

export const NOME_CHAVE_IA = "ANTHROPIC_API_KEY";
export const ENDPOINT_IA = "https://api.anthropic.com/v1/messages";
/** Equivalente economico do `google/gemini-2.5-flash` que as edges usavam: rapido e aceita imagem. */
export const MODELO_IA = "claude-haiku-4-5-20251001";
const VERSAO_ANTHROPIC = "2023-06-01";
const MAX_TOKENS_PADRAO = 2000;

export function lerChaveIA(): string | undefined {
  return Deno.env.get(NOME_CHAVE_IA) || undefined;
}

interface BlocoOpenAI {
  type?: string;
  text?: string;
  image_url?: { url?: string };
}

interface MensagemOpenAI {
  role?: string;
  content?: string | BlocoOpenAI[];
}

interface CorpoOpenAI {
  messages?: MensagemOpenAI[];
  max_tokens?: number;
  temperature?: number;
}

/** `data:<mime>;base64,<dados>` -> bloco de imagem da Anthropic. */
function blocoDeImagem(url: string): Record<string, unknown> | null {
  const casamento = /^data:([^;]+);base64,(.+)$/s.exec(url);
  if (!casamento) return null;
  return {
    type: "image",
    source: { type: "base64", media_type: casamento[1], data: casamento[2] },
  };
}

function blocosAnthropic(conteudo: string | BlocoOpenAI[] | undefined): unknown {
  if (typeof conteudo === "string" || conteudo === undefined) return conteudo ?? "";
  return conteudo
    .map((bloco) => {
      if (bloco?.type === "image_url" && bloco.image_url?.url) return blocoDeImagem(bloco.image_url.url);
      return { type: "text", text: bloco?.text ?? "" };
    })
    .filter((bloco) => bloco !== null);
}

function traduzirCorpo(corpo: CorpoOpenAI, chave: string) {
  const sistema: string[] = [];
  const mensagens: { role: string; content: unknown }[] = [];

  for (const mensagem of corpo.messages ?? []) {
    if (mensagem.role === "system") {
      if (typeof mensagem.content === "string") sistema.push(mensagem.content);
      continue;
    }
    mensagens.push({
      role: mensagem.role === "assistant" ? "assistant" : "user",
      content: blocosAnthropic(mensagem.content),
    });
  }

  const corpoAnthropic: Record<string, unknown> = {
    model: MODELO_IA,
    max_tokens: corpo.max_tokens ?? MAX_TOKENS_PADRAO,
    messages: mensagens,
  };
  if (corpo.temperature !== undefined) corpoAnthropic.temperature = corpo.temperature;
  if (sistema.length > 0) corpoAnthropic.system = sistema.join("\n\n");

  return {
    corpo: corpoAnthropic,
    headers: {
      "x-api-key": chave,
      "anthropic-version": VERSAO_ANTHROPIC,
      "content-type": "application/json",
    },
  };
}

/**
 * Substitui a chamada ao gateway da Lovable mantendo o contrato de `Response`:
 * `res.ok`, `res.status`, `res.text()` e `res.json()` continuam funcionando nas edges.
 * Em erro devolve a resposta crua da Anthropic (o texto de erro que a edge ja loga).
 * Em sucesso devolve `{ choices: [{ message: { content } }] }`.
 */

/**
 * Traduz falha do provedor que nao e do pedido (saldo, credencial) em 402.
 * Devolve `null` quando o erro e do pedido e deve seguir o fluxo normal.
 */
function traduzirFalhaProvedor(status: number | undefined, detalhe: string): Response | null {
  if (status === 400 && /credit balance/i.test(detalhe)) {
    return new Response(
      JSON.stringify({
        error: "Sem saldo na conta do provedor de IA",
        motivo: "saldo",
        provider_status: 400,
      }),
      { status: 402, headers: { "content-type": "application/json" } },
    );
  }
  if (status === 401 || status === 403) {
    return new Response(
      JSON.stringify({
        error: "Credencial de IA recusada pelo provedor",
        motivo: "credencial",
        provider_status: status,
      }),
      { status: 402, headers: { "content-type": "application/json" } },
    );
  }
  return null;
}

export async function fetchIA(
  opcoes: Omit<OpcoesFetchExterno, "headers" | "body"> & { body?: BodyInit | null },
): Promise<Response> {
  const chave = lerChaveIA();
  if (!chave) throw new Error(`${NOME_CHAVE_IA} ausente`);

  let corpoOpenAI: CorpoOpenAI = {};
  try {
    corpoOpenAI = JSON.parse(String(opcoes.body ?? "{}"));
  } catch {
    corpoOpenAI = {};
  }

  const { corpo, headers } = traduzirCorpo(corpoOpenAI, chave);
  let resposta: Response;
  try {
    resposta = await fetchExterno(ENDPOINT_IA, {
      ...opcoes,
      headers,
      body: JSON.stringify(corpo),
    });
  } catch (erro) {
    // `fetchExterno` rejeita quando o provedor devolve erro HTTP; sem isto a edge
    // perde o motivo (saldo, credencial) e mostra so "indisponivel".
    const traduzido = traduzirFalhaProvedor(
      (erro as { status?: number }).status,
      (erro as { detalhe?: string }).detalhe ?? "",
    );
    if (traduzido) return traduzido;
    throw erro;
  }

  if (!resposta.ok) {
    // Quem chama com `falharEmErroHttp: false` recebe a resposta crua e nao passa
    // pelo catch acima: traduz aqui tambem, senao saldo/credencial ficam invisiveis.
    const detalhe = await resposta.clone().text().catch(() => "");
    const traduzido = traduzirFalhaProvedor(resposta.status, detalhe);
    if (traduzido) return traduzido;
    return resposta;
  }

  const dados = await resposta.json();
  const texto = Array.isArray(dados?.content)
    ? dados.content
        .filter((bloco: { type?: string }) => bloco?.type === "text")
        .map((bloco: { text?: string }) => bloco.text ?? "")
        .join("")
    : "";

  return new Response(
    JSON.stringify({
      choices: [{ message: { role: "assistant", content: texto } }],
      stop_reason: dados?.stop_reason ?? null,
    }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
}
