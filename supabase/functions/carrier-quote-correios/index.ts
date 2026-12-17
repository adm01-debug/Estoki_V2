// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { CarrierQuoteSchema, validateInput } from "../_shared/schemas.ts";
import {
  hasCredentials,
  MissingCredentialsError,
  quote as correiosQuote,
} from "../_shared/correios.ts";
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
      length = 20,
      width = 20,
      height = 20,
      services = ["SEDEX", "PAC"],
    } = validation.data;

    const serviceCodes = services.map((s: string) =>
      s === "SEDEX" ? "04014" : s === "PAC" ? "04510" : s
    );

    let quotes: unknown;
    let mode: "real" | "simulated" = "simulated";

    if (hasCredentials()) {
      try {
        quotes = await correiosQuote({
          originZip: origin_zip,
          destZip: destination_zip,
          weightKg: weight,
          lengthCm: length,
          widthCm: width,
          heightCm: height,
          services: serviceCodes,
        });
        mode = "real";
      } catch (err) {
        if (!(err instanceof MissingCredentialsError)) {
          console.error("[carrier-quote-correios] fallback simulação:", err);
        }
      }
    }

    if (!quotes) {
      quotes = services.map((service: string) => {
        const basePrice = service === "SEDEX" ? 25.0 : 18.0;
        const weightPrice = weight * (service === "SEDEX" ? 2.5 : 1.8);
        const volumePrice = ((length * width * height) / 6000) * (service === "SEDEX" ? 1.2 : 0.9);
        const price = basePrice + weightPrice + volumePrice;
        // Prazo por tabela fixa, como em `carrier-quote-jadlog`: `Math.random()` fazia a mesma
        // cotacao devolver prazo diferente a cada chamada. Sem credencial dos Correios nao ha
        // prazo real — a resposta ja declara `mode: "simulated"`.
        const days = service === "SEDEX" ? 2 : 6;
        return {
          service,
          code: service === "SEDEX" ? "04014" : "04510",
          price: Math.round(price * 100) / 100,
          delivery_days: days,
          delivery_date: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(
            0,
            10,
          ),
          carrier: "Correios",
        };
      });
    }

    return new Response(
      JSON.stringify({ success: true, mode, origin_zip, destination_zip, weight, quotes }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    return erroInterno(req, mensagemDeErro(error), "carrier-quote-correios");
  }
});
