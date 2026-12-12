import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { BoletoGenerateSchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno, naoImplementado } from "../_shared/envelope.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";

/**
 * Ate 12/12/2026 esta rota montava um "codigo de barras" com banco fixo (237), fator de vencimento
 * calculado localmente e `Date.now()` no lugar do digito verificador, e gravava a linha em
 * `pagamentos` com `status: "pendente"`. Nao existe registro bancario: o boleto nunca foi emitido
 * por banco nenhum, entao o cliente recebia uma linha digitavel que nao paga.
 *
 * Regra: emissao de boleto exige convenio bancario (API do banco ou gateway). Sem isso, a rota diz
 * 501 em vez de devolver um boleto falso.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const rl = rateLimit(req, { key: "boleto-generate", ...RateLimitPresets.boleto });
  if (!rl.ok) return rateLimitResponse(rl, req);

  try {
    const corpo = await corpoValidado(req, BoletoGenerateSchema);
    if (!corpo.ok) return corpo.resposta;

    return naoImplementado(
      req,
      "Emissao de boleto nao esta disponivel: o sistema nao tem convenio bancario configurado",
      "integrar a API do banco (ou gateway de pagamento) que registra o boleto e devolve linha digitavel e codigo de barras validos",
    );
  } catch (error) {
    return erroInterno(req, error, "boleto-generate");
  }
});
