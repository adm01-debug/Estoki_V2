import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { PaymentCreateSchema, validateInput } from "../_shared/schemas.ts";
import { naoImplementado, semValidacao } from "../_shared/envelope.ts";

/**
 * Cria a cobranca e devolve o dado do metodo de pagamento.
 *
 * Antes PIX e boleto eram fabricados aqui: `pix_key` era `00020126...` + o uuid do registro e
 * `barcode` um numero com espacos — nenhum dos dois e pagavel. Cobranca com codigo falso o
 * cliente paga e o dinheiro nao entra; o pior caso e o boleto, que some no banco.
 * Registrar a cobranca em `pagamentos` sem meio de pagamento emitido tambem nao serve: fica
 * pendente para sempre. Por isso a rota responde 501 ate existir provedor integrado.
 */
const FALTA_PROVEDOR =
  "integrar provedor de pagamentos (PIX/boleto/cartao) e emitir a cobranca na API dele";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  const v = validateInput<z.infer<typeof PaymentCreateSchema>>(
    PaymentCreateSchema,
    await req.json().catch(() => ({})),
  );
  if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");

  return naoImplementado(
    req,
    `Emissao de cobranca (${v.data.method}) indisponivel: sem provedor de pagamento integrado.`,
    FALTA_PROVEDOR,
  );
});
