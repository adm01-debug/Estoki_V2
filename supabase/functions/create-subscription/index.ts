import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@13.0.0?target=deno";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { CreateSubscriptionSchema, validateInput } from "../_shared/schemas.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";

// success_url/cancel_url vem do SERVIDOR, nunca do corpo: com URL definida pelo
// cliente qualquer um montava uma sessao de Checkout com a marca da empresa e
// mandava o pagador para onde quisesse depois do pagamento.
const APP_URL = Deno.env.get("APP_PUBLIC_URL") ?? "https://estoki-v2.vercel.app";
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const rl = rateLimit(req, { key: "create-subscription", ...RateLimitPresets.payment });
  if (!rl.ok) return rateLimitResponse(rl, req);
  try {
    const body = await req.json().catch(() => ({}));
    const v = validateInput(CreateSubscriptionSchema, body);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { customerId, priceId } = v.data;
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2023-10-16" });
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${APP_URL}/assinatura/sucesso`,
      cancel_url: `${APP_URL}/assinatura/cancelado`,
    });
    return new Response(JSON.stringify({ sessionId: session.id, url: session.url }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    return new Response(JSON.stringify({ error: mensagemDeErro(error) }), {
      status: 400,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
