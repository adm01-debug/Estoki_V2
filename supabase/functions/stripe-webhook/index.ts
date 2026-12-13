import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/cors.ts";
import { validateInput } from "../_shared/schemas.ts";
import {
  ehEventoTratado,
  StripeEventoV1Schema,
  type StripeEventoV1,
} from "../_shared/contracts/webhooks/stripe-webhook.v1.ts";
import { erroInterno, metodoNaoPermitido, semValidacao } from "../_shared/envelope.ts";
import {
  assinaturaRecusada,
  exigirSegredo,
  registrarEventoOuDuplicado,
  SegredoAusente,
  semSegredoConfigurado,
} from "../_shared/webhooks.ts";
import { HEADER_ASSINATURA_STRIPE, verificarAssinaturaStripe } from "./verificar-assinatura.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    // F665: webhook de entrada nao pode depender de sessao de usuario -- quem chama e a Stripe.
    // A autenticacao e a assinatura real da Stripe (header `Stripe-Signature`), com segredo proprio.
    let segredo: string;
    try {
      segredo = exigirSegredo("STRIPE_WEBHOOK_SECRET");
    } catch (e) {
      if (e instanceof SegredoAusente) return semSegredoConfigurado(req, e);
      throw e;
    }

    // Ler como texto antes do parse: a assinatura da Stripe e sobre os bytes brutos do corpo.
    const corpoBruto = await req.text();
    const assinatura = await verificarAssinaturaStripe(
      corpoBruto,
      req.headers.get(HEADER_ASSINATURA_STRIPE),
      segredo,
    );
    if (!assinatura.ok) return assinaturaRecusada(req, assinatura);

    // Contrato v1 (`_shared/contracts/webhooks/stripe-webhook.v1.ts`): antes era
    // `GenericPayloadSchema` (`z.record(z.unknown())`), que aceitava qualquer objeto e nao
    // distinguia evento da Stripe de lixo. O `.strict()` fica no envelope do evento — o
    // `data.object` continua livre porque e o recurso da Stripe e muda sem aviso.
    const v = validateInput<StripeEventoV1>(StripeEventoV1Schema, assinatura.evento);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Idempotencia (E-030/E-028): a propria Stripe documenta retry do mesmo evento em caso de
    // timeout/erro 5xx. `evento.id` (formato evt_...) e o identificador estavel que ela reenvia
    // identico a cada retry -- chave natural para a UNIQUE(source, external_id).
    const registro = await registrarEventoOuDuplicado(supabase, {
      source: "stripe-webhook",
      externalId: assinatura.evento.id,
      eventType: assinatura.evento.type,
      payload: v.data,
    });

    return new Response(
      JSON.stringify({
        success: true,
        function: "stripe-webhook",
        timestamp: new Date().toISOString(),
        duplicate: registro.duplicado,
        // E-036: tipo fora de `EVENTOS_TRATADOS` e aceito com 200 e marcado `ignored`, nao com
        // 4xx — a Stripe retenta 4xx por dias um evento que a gente so quer ignorar.
        ignored: !ehEventoTratado(v.data.type),
        ...v.data,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "stripe-webhook");
  }
});
