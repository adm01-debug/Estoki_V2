import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { CarrierWebhookSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, metodoNaoPermitido, semValidacao } from "../_shared/envelope.ts";
import { assinaturaRecusada, exigirSegredo, SegredoAusente, semSegredoConfigurado, verificarHmacSha256 } from "../_shared/webhooks.ts";
import { lerCarrier, nomeSegredoCarrier } from "./resolver-carrier.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  try {
    // F332 (docs/qa/03-ACHADOS.md): exigia auth.getUser() -- uma transportadora externa nunca
    // tem sessao de usuario do Supabase, entao toda chamada real recebia 401. A autenticacao
    // correta e a assinatura HMAC do corpo com um segredo combinado por transportadora
    // (CARRIER_WEBHOOK_SECRET_<CARRIER>), nao sessao de usuario.
    const corpoBruto = await req.text();
    const carrier = lerCarrier(corpoBruto);
    if (!carrier) {
      return semValidacao(req, { carrier: ["obrigatorio para identificar a transportadora"] }, "Dados invalidos");
    }

    let segredo: string;
    try {
      segredo = exigirSegredo(nomeSegredoCarrier(carrier));
    } catch (e) {
      if (e instanceof SegredoAusente) return semSegredoConfigurado(req, e);
      throw e;
    }

    // Ler como texto antes do parse: a assinatura e sobre os bytes brutos do corpo.
    const assinatura = await verificarHmacSha256(req, corpoBruto, segredo);
    if (!assinatura.ok) return assinaturaRecusada(req, assinatura);

    const raw = (() => {
      try {
        return JSON.parse(corpoBruto);
      } catch {
        return null;
      }
    })();
    const validation = validateInput(CarrierWebhookSchema, raw);
    if (!validation.success) {
      return semValidacao(req, validation.details ?? {}, "Dados invalidos");
    }
    const result = {
      success: true,
      function: "carrier-webhooks",
      data: validation.data,
      timestamp: new Date().toISOString(),
    };

    return new Response(JSON.stringify(result), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    return erroInterno(req, error, "carrier-webhooks");
  }
});
