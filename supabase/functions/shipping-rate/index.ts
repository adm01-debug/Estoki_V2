import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { ShippingQuoteSchema, validateInput } from "../_shared/schemas.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

/**
 * Cotacao de frete no contrato antigo (`ShippingQuoteSchema`, camelCase e uma
 * transportadora por chamada). A motor de calculo e o `carrier-quote` — esta
 * funcao so traduz o contrato e repassa o JWT do chamador, para nao existirem
 * duas tabelas de preco divergindo com o tempo.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const raw = await req.json().catch(() => null);
    const v = validateInput(ShippingQuoteSchema, raw);
    if (!v.success) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Dados invalidos", v.details ?? {});
    }
    const { carrier, originZip, destZip, weight, dimensions } = v.data;

    const resposta = await fetchExterno(`${Deno.env.get("SUPABASE_URL") ?? ""}/functions/v1/carrier-quote`, {
      servico: "interno",
      timeoutMs: 15000,
      falharEmErroHttp: false,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: req.headers.get("Authorization") ?? "",
      },
      body: JSON.stringify({
        origin_cep: originZip,
        destination_cep: destZip,
        weight,
        dimensions: dimensions ?? { width: 1, height: 1, length: 1 },
        carriers: [carrier],
      }),
    });
    const texto = await resposta.text();
    // Trilha de auditoria da cotacao (best-effort): falha de log nao derruba a resposta.
    try {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      );
      await supabase.from("integration_logs").insert({
        integration: "shipping-rate",
        action: "quote",
        request: { carrier, origin_zip: originZip, dest_zip: destZip, weight },
        response: { status: resposta.status },
        status: resposta.ok ? "success" : "error",
      });
    } catch (_e) {
      // log best-effort: nao derruba a cotacao
    }
    return new Response(texto, { status: resposta.status, headers });
  } catch (error) {
    return erroInterno(req, error, "shipping-rate");
  }
});
