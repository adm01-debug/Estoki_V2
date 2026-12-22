// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { LabelPrintSchema, validateInput } from "../_shared/schemas.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  try {
    const __raw = await req.json();
    const __v = validateInput<z.infer<typeof LabelPrintSchema>>(LabelPrintSchema, __raw);
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    const { type, data } = __v.data;

    switch (type) {
      case "product_label": {
        const { product_id, quantity = 1, template = "default" } = data;
        const { data: product } = await supabase
          .from("produtos")
          .select("id, sku, nome, barcode, unidade")
          .eq("id", product_id)
          .single();
        if (!product) throw new Error("Produto nao encontrado");
        const labels = Array.from({ length: quantity }, () => ({
          sku: product.sku,
          name: product.nome,
          barcode: product.barcode || product.sku,
          unit: product.unidade,
          template,
        }));
        return new Response(JSON.stringify({ success: true, labels }), {
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });
      }
      case "location_label": {
        const { location_id } = data;
        const { data: location } = await supabase
          .from("locations")
          .select("id, zone, aisle, rack, level, bin, status")
          .eq("id", location_id)
          .single();
        if (!location) throw new Error("Localizacao nao encontrada");
        // `locations` nao tem code/name: o codigo do endereco e a composicao dos campos WMS.
        const code = [location.zone, location.aisle, location.rack, location.level, location.bin]
          .filter(Boolean)
          .join("-");
        return new Response(
          JSON.stringify({
            success: true,
            label: {
              code,
              name: code,
              zone: location.zone,
              status: location.status,
              barcode: code,
            },
          }),
          { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
        );
      }
      case "shipping_label": {
        const { shipment_id } = data;
        const { data: shipment } = await supabase
          .from("shipments")
          .select("id, tracking_number, carrier, current_status, last_tracking_update")
          .eq("id", shipment_id)
          .single();
        if (!shipment) throw new Error("Envio nao encontrado");
        // `shipments` nao tem FK para `orders` nem destinatario: a etiqueta traz o rastreio.
        return new Response(
          JSON.stringify({
            success: true,
            label: {
              tracking_code: shipment.tracking_number,
              carrier: shipment.carrier,
              status: shipment.current_status,
              updated_at: shipment.last_tracking_update,
            },
          }),
          { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
        );
      }
      default:
        throw new Error("Tipo de etiqueta desconhecido");
    }
  } catch (error: unknown) {
    return new Response(JSON.stringify({ success: false, error: mensagemDeErro(error) }), {
      status: 400,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
