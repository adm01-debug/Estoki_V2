// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { ShippingQuoteSchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno, semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const corpo = await corpoValidado(req, ShippingQuoteSchema);
    if (!corpo.ok) return corpo.resposta;

    const { carrier, weight, dimensions } = corpo.data;

    const carriers: Record<string, any> = {
      correios: { baseRate: 15, weightRate: 2.5, volumeRate: 0.01 },
      jadlog: { baseRate: 18, weightRate: 2.0, volumeRate: 0.008 },
      azul: { baseRate: 25, weightRate: 1.8, volumeRate: 0.012 },
      fedex: { baseRate: 50, weightRate: 5.0, volumeRate: 0.05 },
      dhl: { baseRate: 60, weightRate: 6.0, volumeRate: 0.06 },
    };

    const config = carriers[carrier];

    // Cálculo de peso cubado (LxAxC / 6000) ou peso real, o que for maior
    const volume = dimensions
      ? (dimensions.width * dimensions.height * dimensions.length) / 6000
      : 0;
    const chargeableWeight = Math.max(weight, volume);

    const price = config.baseRate + chargeableWeight * config.weightRate;
    const deliveryDays = {
      azul: 2,
      jadlog: 4,
      correios: 7,
      fedex: 3,
      dhl: 1,
    }[carrier as string] || 5;

    // Tabela interna de tarifas: nao veio de nenhuma transportadora. `mode` deixa isso explicito
    // para o chamador nao tratar o numero como cotacao real.
    return new Response(
      JSON.stringify({
        carrier,
        mode: "simulated",
        price: Math.round(price * 100) / 100,
        deliveryDays,
        chargeableWeight,
        timestamp: new Date().toISOString(),
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "calculate-shipping");
  }
});
