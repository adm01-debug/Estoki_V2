// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { IntegrationActionSchema, validateInput } from "../_shared/schemas.ts";
import { exigirAdmin } from "../_shared/auth.ts";
import { semValidacao } from "../_shared/envelope.ts";
import { readUpstream, UpstreamError } from "../_shared/upstream.ts";
import { registrarAcaoIntegracao, resumir } from "../_shared/integration-log.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

const RAPPI_API_BASE = "https://services.rappi.com.br";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }
  // Guarda de PAPEL, nao so de sessao: esta funcao fala com marketplace e grava integration_logs com
  // service_role (BYPASSRLS), entao sessao de operador nao basta.
  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

  // F675: acao/desfecho precisam existir fora do try para o registro em qualquer saida.
  let acaoRegistrada = "desconhecida";
  let resultadoResumo: unknown;
  // F675: o client nasce fora do try para o registro de falha tambem funcionar.
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
  try {

    const __raw = await req.json();
    const __v = validateInput<z.infer<typeof IntegrationActionSchema>>(
      IntegrationActionSchema,
      __raw,
    );
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
const { action, credentials, data } = __v.data;
    acaoRegistrada = action;

    if (!action || !credentials?.api_key) {
      throw new Error("action e credentials são obrigatórios");
    }

    const headers: Record<string, string> = {
      "x-api-key": credentials.api_key,
      "Content-Type": "application/json",
    };

    let result: any;

    switch (action) {
      case "get_stores":
        const storesResp = await fetchExterno(`${RAPPI_API_BASE}/api/v1/stores`, {
          servico: "rappi",
          timeoutMs: 20000,
          falharEmErroHttp: false,
          headers,
        });
        result = await readUpstream(storesResp, "get_stores");
        break;

      case "get_orders":
        if (!data?.store_id) throw new Error("store_id é obrigatório");
        const ordersResp = await fetchExterno(
          `${RAPPI_API_BASE}/api/v1/stores/${data.store_id}/orders?status=${
            data?.status || "pending"
          }`,
          { servico: "rappi", timeoutMs: 20000, falharEmErroHttp: false, headers },
        );
        result = await readUpstream(ordersResp, "get_orders");
        break;

      case "get_order":
        if (!data?.order_id) throw new Error("order_id é obrigatório");
        const orderResp = await fetchExterno(`${RAPPI_API_BASE}/api/v1/orders/${data.order_id}`, {
          servico: "rappi",
          timeoutMs: 20000,
          falharEmErroHttp: false,
          headers,
        });
        result = await readUpstream(orderResp, "get_order");
        break;

      case "accept_order":
        if (!data?.order_id) throw new Error("order_id é obrigatório");
        const acceptResp = await fetchExterno(
          `${RAPPI_API_BASE}/api/v1/orders/${data.order_id}/accept`,
          { servico: "rappi", timeoutMs: 20000, falharEmErroHttp: false, method: "POST", headers },
        );
        await readUpstream(acceptResp, "accept_order");
        result = { accepted: true };
        break;

      case "reject_order":
        if (!data?.order_id || !data?.reason) throw new Error("order_id e reason são obrigatórios");
        const rejectResp = await fetchExterno(
          `${RAPPI_API_BASE}/api/v1/orders/${data.order_id}/reject`,
          {
            servico: "rappi",
            timeoutMs: 20000,
            falharEmErroHttp: false,
            method: "POST",
            headers,
            body: JSON.stringify({ reason: data.reason }),
          },
        );
        await readUpstream(rejectResp, "reject_order");
        result = { rejected: true };
        break;

      case "update_menu":
        if (!data?.store_id || !data?.items) throw new Error("store_id e items são obrigatórios");
        const menuResp = await fetchExterno(
          `${RAPPI_API_BASE}/api/v1/stores/${data.store_id}/menu`,
          {
            servico: "rappi",
            timeoutMs: 20000,
            falharEmErroHttp: false,
            method: "PUT",
            headers,
            body: JSON.stringify({ items: data.items }),
          },
        );
        result = await readUpstream(menuResp, "update_menu");
        break;

      case "update_availability":
        if (!data?.store_id || !data?.item_id || data?.available === undefined) {
          throw new Error("store_id, item_id e available são obrigatórios");
        }
        const availResp = await fetchExterno(
          `${RAPPI_API_BASE}/api/v1/stores/${data.store_id}/items/${data.item_id}/availability`,
          {
            servico: "rappi",
            timeoutMs: 20000,
            falharEmErroHttp: false,
            method: "PATCH",
            headers,
            body: JSON.stringify({ available: data.available }),
          },
        );
        await readUpstream(availResp, "update_availability");
        result = { updated: true };
        break;

      default:
        throw new Error(`Ação desconhecida: ${action}`);
    }

    resultadoResumo = resumir(result);

    await registrarAcaoIntegracao(supabase, {
      integracao: "rappi",
      acao: acaoRegistrada,
      ok: true,
      resumo: resultadoResumo,
    });

    return new Response(JSON.stringify({ success: true, upstream_ok: true, data: result }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    // F675: falha tambem vira linha em integration_logs, senao o incidente some.
    await registrarAcaoIntegracao(supabase, {
      integracao: "rappi",
      acao: acaoRegistrada,
      ok: false,
      upstreamStatus: error instanceof UpstreamError ? error.status : null,
      erro: String((error as Error)?.message ?? error),
    });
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
        },
      );
    }
    return new Response(
      JSON.stringify({ success: false, error: String((error as Error)?.message ?? error) }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        status: 400,
      },
    );
  }
});
