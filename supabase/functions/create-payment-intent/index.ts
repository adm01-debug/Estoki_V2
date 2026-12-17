// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import Stripe from "https://esm.sh/stripe@13.0.0?target=deno";
import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";
import { CreatePaymentIntentSchema, validateInput } from "../_shared/schemas.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  // Balde por usuario, nao por IP: o contador fica em memoria por isolate, entao
  // trocar de IP ou cair em outro isolate renovava a cota. Com scope = userId, quem
  // tenta criar PaymentIntents em massa e limitado como a propria conta; chamada
  // interna (sem sessao) cai no balde por IP, que e o que o header do rate-limit
  // descreve como "soft limit".
  const userId = await usuarioDaSessao(req);
  const rl = rateLimit(req, {
    key: "create-payment-intent",
    ...RateLimitPresets.payment,
    ...(userId ? { scope: userId } : {}),
  });
  if (!rl.ok) return rateLimitResponse(rl, req);
  try {
    const body = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof CreatePaymentIntentSchema>>(
      CreatePaymentIntentSchema,
      body,
    );
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { amount, currency, customerId, description, metadata } = v.data;
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2023-10-16" });
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      customer: customerId,
      description,
      metadata,
      automatic_payment_methods: { enabled: true },
    });
    return new Response(
      JSON.stringify({ clientSecret: paymentIntent.client_secret, id: paymentIntent.id }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    return new Response(JSON.stringify({ error: mensagemDeErro(error) }), {
      status: 400,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
