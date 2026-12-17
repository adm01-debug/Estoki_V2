// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { CarrierQuoteSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, mensagemDeErro } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  try {
    const raw = await req.json().catch(() => null);
    const validation = validateInput<z.infer<typeof CarrierQuoteSchema>>(CarrierQuoteSchema, raw);
    if (!validation.success) {
      return new Response(
        JSON.stringify({ error: validation.error, details: validation.details }),
        { status: 400, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
      );
    }
    const {
      origin_zip,
      destination_zip,
      weight,
      value,
      services = ["EXPRESSO", "PACKAGE"],
    } = validation.data;

    const quotes = services.map((service: string) => {
      const basePrice = service === "EXPRESSO" ? 30.0 : 22.0;
      const weightPrice = weight * (service === "EXPRESSO" ? 2.8 : 2.0);
      const adValorem = (value || 0) * 0.003;
      const price = basePrice + weightPrice + adValorem;
      // Prazo por tabela fixa: `Math.random()` fazia a mesma cotacao mudar de prazo a cada
      // chamada. Sem API da Jadlog nao ha prazo real -- a resposta declara `mode: "simulated"`.
      const days = service === "EXPRESSO" ? 2 : 5;
      return {
        service,
        code: service === "EXPRESSO" ? "6" : "5",
        price: Math.round(price * 100) / 100,
        delivery_days: days,
        delivery_date: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        carrier: "Jadlog",
      };
    });

    return new Response(
      JSON.stringify({
        success: true,
        mode: "simulated",
        origin_zip,
        destination_zip,
        weight,
        quotes,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    return erroInterno(req, mensagemDeErro(error), "carrier-quote-jadlog");
  }
});
