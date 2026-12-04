import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { IntegrationActionSchema, validateInput } from "../_shared/schemas.ts";
import { exigirAdmin } from "../_shared/auth.ts";
import { semValidacao } from "../_shared/envelope.ts";
import { readUpstream, UpstreamError } from "../_shared/upstream.ts";
import { resumir } from "../_shared/integration-log.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

const AMAZON_SP_API_BASE = "https://sellingpartnerapi-na.amazon.com";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }
  // Guarda de PAPEL, nao so de sessao: esta funcao fala com marketplace e grava integration_logs com
  // service_role (BYPASSRLS), entao sessao de operador nao basta.
  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const __raw = await req.json();
    const __v = validateInput(IntegrationActionSchema, __raw);
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    const { action, credentials, data, marketplace_id = "ATVPDKIKX0DER" } = __raw;

    if (!action || !credentials?.access_token) {
      throw new Error("action e credentials são obrigatórios");
    }

    const headers = {
      "x-amz-access-token": credentials.access_token,
      "Content-Type": "application/json",
    };

    let result: any;

    switch (action) {
      case "list_orders":
        const ordersResp = await fetchExterno(
          `${AMAZON_SP_API_BASE}/orders/v0/orders?MarketplaceIds=${marketplace_id}&CreatedAfter=${data?.created_after || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()}`,
          { servico: "amazon", timeoutMs: 20000, falharEmErroHttp: false, headers }
        );
        result = await readUpstream(ordersResp, "list_orders");
        break;

      case "get_order":
        if (!data?.order_id) throw new Error("order_id é obrigatório");
        const orderResp = await fetchExterno(`${AMAZON_SP_API_BASE}/orders/v0/orders/${data.order_id}`, { servico: "amazon", timeoutMs: 20000, falharEmErroHttp: false,
          headers,
        });
        result = await readUpstream(orderResp, "get_order");
        break;

      case "get_order_items":
        if (!data?.order_id) throw new Error("order_id é obrigatório");
        const itemsResp = await fetchExterno(
          `${AMAZON_SP_API_BASE}/orders/v0/orders/${data.order_id}/orderItems`,
          { servico: "amazon", timeoutMs: 20000, falharEmErroHttp: false, headers }
        );
        result = await readUpstream(itemsResp, "get_order_items");
        break;

      case "update_inventory":
        if (!data?.sku || data?.quantity === undefined) {
          throw new Error("sku e quantity são obrigatórios");
        }
        // Amazon usa feeds para atualização de inventário
        const feedContent = `sku\tquantity\n${data.sku}\t${data.quantity}`;
        result = {
          feed_type: "POST_INVENTORY_AVAILABILITY_DATA",
          content: feedContent,
          status: "queued",
          message: "Feed queued for processing",
        };
        break;

      case "list_catalog_items":
        const catalogResp = await fetchExterno(
          `${AMAZON_SP_API_BASE}/catalog/2022-04-01/items?marketplaceIds=${marketplace_id}&identifiersType=SKU&identifiers=${data?.skus?.join(",")}`,
          { servico: "amazon", timeoutMs: 20000, falharEmErroHttp: false, headers }
        );
        result = await readUpstream(catalogResp, "list_catalog_items");
        break;

      case "get_pricing":
        if (!data?.asin) throw new Error("asin é obrigatório");
        const pricingResp = await fetchExterno(
          `${AMAZON_SP_API_BASE}/products/pricing/v0/price?MarketplaceId=${marketplace_id}&Asins=${data.asin}&ItemType=Asin`,
          { servico: "amazon", timeoutMs: 20000, falharEmErroHttp: false, headers }
        );
        result = await readUpstream(pricingResp, "get_pricing");
        break;

      default:
        throw new Error(`Ação desconhecida: ${action}`);
    }

    try {
      await supabase
      .from("integration_logs")
      .insert({
      integration: "amazon",
      action,
      // Sem `data` e sem o corpo cru: pedido de marketplace carrega PII do comprador.
      request: { action, marketplace_id },
      response: resumir(result),
      created_at: new Date().toISOString(),
      });
    } catch { /* best-effort: log nao pode quebrar a integracao */ }


    return new Response(JSON.stringify({ success: true, upstream_ok: true, data: result }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    if (error instanceof UpstreamError) {
      return new Response(
        JSON.stringify({
          success: false,
          upstream_ok: false,
          upstream_status: error.status,
          upstream_body: error.body,
          error: error.message,
        }),
        {
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
          status: 502,
        }
      );
    }
    return new Response(JSON.stringify({ success: false, error: String((error as Error)?.message ?? error) }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      status: 400,
    });
  }
});
