// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CarrierQuoteRequestSchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno, mensagemDeErro } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const corpo = await corpoValidado(req, CarrierQuoteRequestSchema);
    if (!corpo.ok) return corpo.resposta;

    const { origin_cep, destination_cep, weight, dimensions, carriers } = corpo.data;

    const quotes = carriers
      .map((carrier: string) => {
        const basePrice = weight * 0.8 +
          (dimensions.length * dimensions.width * dimensions.height) / 5000;
        const multipliers: Record<string, number> = {
          correios: 1,
          jadlog: 0.9,
          azul: 1.2,
          loggi: 0.85,
        };
        const days: Record<string, number> = { correios: 7, jadlog: 5, azul: 2, loggi: 3 };

        return {
          carrier,
          price: (basePrice * (multipliers[carrier] || 1)).toFixed(2),
          delivery_days: days[carrier] || 7,
          available: true,
        };
      })
      .sort((a: any, b: any) => parseFloat(a.price) - parseFloat(b.price));

    // Preco por multiplicador fixo sobre peso/volume: nao veio de transportadora nenhuma.
    // `mode` existe para o front nao apresentar tabela interna como cotacao real.
    return new Response(JSON.stringify({ success: true, mode: "simulated", quotes }), {
      headers,
    });
  } catch (error: unknown) {
    return erroInterno(req, mensagemDeErro(error), "carrier-quote");
  }
});
