// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import Stripe from "https://esm.sh/stripe@13.0.0?target=deno";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { metodoNaoPermitido, semValidacao } from "../_shared/envelope.ts";

const CustomerSchema = z.object({
  email: z.string().email().max(254),
  name: z.string().min(1).max(200),
  metadata: z.record(z.string()).optional().default({}),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") {
    return metodoNaoPermitido(req, ["POST"]);
  }

  try {
    const body = await req.json();
    const parsed = CustomerSchema.safeParse(body);

    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: "Validation failed", details: parsed.error.flatten().fieldErrors }),
        {
          status: 400,
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        },
      );
    }

    const { email, name, metadata } = parsed.data;
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2023-10-16" });
    const customer = await stripe.customers.create({ email, name, metadata });

    return new Response(JSON.stringify({ customerId: customer.id }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return semValidacao(req, {}, msg);
  }
});
