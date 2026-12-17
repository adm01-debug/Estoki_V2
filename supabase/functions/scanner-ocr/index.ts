// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";

import { SCANNER_OCR_PROMPT } from "../_shared/prompts.ts";
import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { CODIGOS, erro, erroInterno } from "../_shared/envelope.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";
import { fetchIA, lerChaveIA, NOME_CHAVE_IA } from "../_shared/ai-provider.ts";
import { parseMultipart } from "../_shared/http.ts";

// Teto de tamanho. Tres razoes, as duas primeiras medidas neste arquivo:
// 1. a conversao abaixo monta a base64 inteira na memoria da instancia antes de chegar na IA;
// 2. o payload vai inteiro para o gateway pago, entao byte grande e dinheiro gasto sem ganho de
//    leitura — o OCR nao usa mais que ~1600 px de lado;
// 3. a base64 cresce 4/3 sobre o binario: 8 MB de imagem viram ~10,7 MB de corpo JSON.
// O front (`src/lib/comprimirImagem.ts`) reduz para 1600 px / JPEG 0.82 antes de subir, entao
// 4 MB aqui aceita foto de celular ja otimizada e barra o que chegou cru.
const LIMITE_BYTES = 4 * 1024 * 1024;
// Mesmos formatos que `comprimirImagem.ts` produz e que o gateway aceita; PDF e planilha
// chegavam aqui como `image` e gastavam chamada paga para voltar erro do modelo.
const TIPOS_IMAGEM_OCR = ["image/jpeg", "image/png", "image/webp"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;

  // Teto de chamada: cada OCR e uma chamada paga ao gateway de IA. Escopo por USUARIO, nao so por
  // IP (o limitador identifica o cliente pelo IP: operador atras de NAT dividiria balde com
  // estranhos, e o mesmo operador em dois IPs escaparia do teto).
  const usuario = await usuarioDaSessao(req);
  const rl = rateLimit(req, {
    key: "scanner-ocr",
    ...RateLimitPresets.ia,
    scope: usuario ?? undefined,
  });
  if (!rl.ok) return rateLimitResponse(rl, req);

  try {
    // Sem a credencial, a chamada ao provedor morre em 401 e o usuario recebe "Erro na API de IA: 401"
    // — mensagem que nao diz o que falta. A funcao responde 503 com DEPENDENCY_ERROR em vez de 500.
    const chaveIA = lerChaveIA();
    if (!chaveIA) {
      return erro(
        req,
        503,
        CODIGOS.DEPENDENCY_ERROR,
        "OCR indisponivel: credencial de IA nao configurada",
        {
          falta: NOME_CHAVE_IA,
        },
      );
    }

    // `parseMultipart` (que ja existia em `_shared/http.ts` com testes) cuida do que o
    // `req.formData()` da mao nao fazia: MIME recusado responde 422, arquivo acima do teto
    // responde **413** (corpo valido, problema e tamanho) e o campo `image` ausente vira 422
    // com o nome do campo, em vez de excecao generica.
    const upload = await parseMultipart(req, {
      obrigatorios: ["image"],
      tipos: TIPOS_IMAGEM_OCR,
      tamanhoMaximo: LIMITE_BYTES,
    });
    if (!upload.ok) return upload.resposta;
    const imageFile = upload.data.arquivos.get("image")!;

    console.log("Processando imagem para OCR:", imageFile.name, imageFile.size);

    // Converter imagem para base64 em blocos (reduce byte a byte era O(n^2): reconcatenava a
    // string inteira a cada byte). Tamanho de bloco multiplo de 3 para nao gerar padding no meio.
    const arrayBuffer = await imageFile.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const TAMANHO_BLOCO = 3 * 8192;
    let base64Image = "";
    for (let offset = 0; offset < bytes.length; offset += TAMANHO_BLOCO) {
      const bloco = bytes.subarray(offset, offset + TAMANHO_BLOCO);
      base64Image += btoa(String.fromCharCode(...bloco));
    }

    // OCR pela visao do provedor de IA (ver _shared/ai-provider.ts)
    const aiResponse = await fetchIA({
      servico: "ocr",
      timeoutMs: 15000,
      // O helper lanca ErroExterno em status != 2xx por padrao, entao o `if (!aiResponse.ok)` abaixo
      // nunca rodava e um 429/403 do provedor virava 500 generico. Aqui a falha de terceiro responde
      // 502 com o status real, que e o que a UI consegue explicar ao usuario.
      falharEmErroHttp: false,
      method: "POST",
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: SCANNER_OCR_PROMPT,
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${imageFile.type};base64,${base64Image}`,
                },
              },
            ],
          },
        ],
        max_tokens: 2000,
        temperature: 0.2,
      }),
      // Sem timeout, uma resposta que nunca chega prende a instancia da funcao ate o limite da
      // plataforma. 60s porque OCR de imagem e mais lento que chat de texto.
      signal: AbortSignal.timeout(60_000),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("Erro do provedor de IA:", errorText);
      // 402 vem do adapter: saldo ou credencial, nao falha do documento enviado.
      let motivo = `OCR indisponivel: gateway de IA respondeu ${aiResponse.status}`;
      try {
        const d = JSON.parse(errorText) as { motivo?: string; error?: string };
        if (d?.motivo === "saldo") motivo = "OCR indisponivel: sem saldo no provedor de IA";
        else if (d?.motivo === "credencial") motivo = "OCR indisponivel: credencial de IA recusada";
      } catch {
        // corpo nao-JSON: mantem a mensagem com o status
      }
      return erro(req, 502, CODIGOS.DEPENDENCY_ERROR, motivo);
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    console.log("Resposta OCR recebida");

    // Extrair JSON da resposta
    let resultado = {
      tipo_documento: "outro",
      textos_extraidos: [] as string[],
      dados_estruturados: {},
      confianca: 50,
    };

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        resultado = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error("Erro ao parsear resposta:", parseError);
      // Extrair textos da resposta como fallback
      resultado.textos_extraidos = content.split("\n").filter((line: string) => line.trim());
    }

    return new Response(
      JSON.stringify({
        success: true,
        ...resultado,
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      },
    );
  } catch (error: unknown) {
    return erroInterno(req, error, "scanner-ocr");
  }
});
