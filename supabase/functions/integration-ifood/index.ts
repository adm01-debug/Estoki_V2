<<<<<<< HEAD
=======
// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
>>>>>>> origin/copilot/fix-sap-update-stock-261223
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { IntegrationActionSchema, validateInput } from "../_shared/schemas.ts";
import { exigirAdmin } from "../_shared/auth.ts";
import { semValidacao } from "../_shared/envelope.ts";
import { readUpstream, UpstreamError } from "../_shared/upstream.ts";
import { registrarAcaoIntegracao, resumir } from "../_shared/integration-log.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
import {
  type ClienteEventosIfood,
  corpoAcknowledgment,
  gravarEventos,
  idsNovos,
  listaDeEventos,
} from "../_shared/ifood-eventos.ts";

/** Cliente de service_role usado pelo servidor abaixo. Puro o bastante para o teste trocar por um fake. */
function criarSupabase() {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
}

const IFOOD_API_BASE = "https://merchant-api.ifood.com.br";

/**
 * Nucleo puro do handler: a mesma receita do `Deno.serve` original, sem a rede de entrada.
 * Existe para (a) o contract test chamar o handler sem subir servidor e (b) o nucleo
 * `_shared/credencial-config.ts` reaproveitar esta receita quando o admin so quer
 * "Testar conexão" na tela de integracoes.
 */
export async function executar(
  req: Request,
  corpo: Record<string, unknown>,
  deps: { supabase: any },
): Promise<Response> {
  // `deps.supabase` tambem e injetado; o nome curto e o que o corpo original ja usava.
  const { supabase } = deps;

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
<<<<<<< HEAD
    // `any` porque o corpo chega validado por `IntegrationActionSchema` logo abaixo.
    const __raw = corpo as any;
    const __v = validateInput(IntegrationActionSchema, __raw);
=======

    const __raw = await req.json();
    const __v = validateInput<z.infer<typeof IntegrationActionSchema>>(
      IntegrationActionSchema,
      __raw,
    );
>>>>>>> origin/copilot/fix-sap-update-stock-261223
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
const { action, credentials, data } = __v.data;
    acaoRegistrada = action;

    if (!action || !credentials?.access_token) {
      throw new Error("action e credentials são obrigatórios");
    }

    const headers = {
      Authorization: `Bearer ${credentials.access_token}`,
      "Content-Type": "application/json",
    };

    let result: any;

    switch (action) {
      case "get_merchants":
        const merchantsResp = await fetchExterno(`${IFOOD_API_BASE}/merchant/v1.0/merchants`, {
          servico: "ifood",
          timeoutMs: 20000,
          falharEmErroHttp: false,
          headers,
        });
        result = await readUpstream(merchantsResp, "get_merchants");
        break;

      case "get_orders":
        if (!data?.merchant_id) throw new Error("merchant_id é obrigatório");
        const ordersResp = await fetchExterno(`${IFOOD_API_BASE}/order/v1.0/events:polling`, {
          servico: "ifood",
          timeoutMs: 20000,
          falharEmErroHttp: false,
          headers,
        });
        const bruto = await readUpstream(ordersResp, "get_orders");

        // F677: o polling nao drena a fila sozinho. Sem ack, a mesma leva volta para sempre e o
        // mesmo pedido e processado varias vezes. So confirmamos o que ficou registrado aqui.
        const eventos = listaDeEventos(bruto);
        const { novos, jaConhecidos } = await idsNovos(supabase as unknown as ClienteEventosIfood, eventos);
        const { aceitos, falhas } = await gravarEventos(supabase as unknown as ClienteEventosIfood, novos);

        if (aceitos.length > 0) {
          const ackResp = await fetchExterno(
            `${IFOOD_API_BASE}/order/v1.0/events/acknowledgment`,
            {
              servico: "ifood",
              timeoutMs: 20000,
              falharEmErroHttp: true,
              method: "POST",
              headers,
              body: JSON.stringify(corpoAcknowledgment(aceitos)),
            },
          );
          await readUpstream(ackResp, "ack_events");
        }

        result = {
          events: bruto,
          novos: aceitos.length,
          repetidos: jaConhecidos.length,
          nao_confirmados: falhas,
        };
        break;

      case "get_order_details":
        if (!data?.order_id) throw new Error("order_id é obrigatório");
        const orderResp = await fetchExterno(
          `${IFOOD_API_BASE}/order/v1.0/orders/${data.order_id}`,
          { servico: "ifood", timeoutMs: 20000, falharEmErroHttp: false, headers },
        );
        result = await readUpstream(orderResp, "get_order_details");
        break;

      case "confirm_order":
        if (!data?.order_id) throw new Error("order_id é obrigatório");
        const confirmResp = await fetchExterno(
          `${IFOOD_API_BASE}/order/v1.0/orders/${data.order_id}/confirm`,
          { servico: "ifood", timeoutMs: 20000, falharEmErroHttp: false, method: "POST", headers },
        );
        await readUpstream(confirmResp, "confirm_order");
        result = { confirmed: true };
        break;

      case "dispatch_order":
        if (!data?.order_id) throw new Error("order_id é obrigatório");
        const dispatchResp = await fetchExterno(
          `${IFOOD_API_BASE}/order/v1.0/orders/${data.order_id}/dispatch`,
          { servico: "ifood", timeoutMs: 20000, falharEmErroHttp: false, method: "POST", headers },
        );
        await readUpstream(dispatchResp, "dispatch_order");
        result = { dispatched: true };
        break;

      case "update_item_availability":
        if (!data?.merchant_id || !data?.item_id || data?.available === undefined) {
          throw new Error("merchant_id, item_id e available são obrigatórios");
        }
        const availResp = await fetchExterno(
          `${IFOOD_API_BASE}/catalog/v2.0/merchants/${data.merchant_id}/items/${data.item_id}/status`,
          {
            servico: "ifood",
            timeoutMs: 20000,
            falharEmErroHttp: false,
            method: "PATCH",
            headers,
            body: JSON.stringify({ available: data.available }),
          },
        );
        await readUpstream(availResp, "update_item_availability");
        result = { updated: true };
        break;

      default:
        throw new Error(`Ação desconhecida: ${action}`);
    }

    resultadoResumo = resumir(result);

    await registrarAcaoIntegracao(supabase, {
      integracao: "ifood",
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
      integracao: "ifood",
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
}

// `import.meta.main` em vez de `Deno.serve` no topo: com o serve incondicional, qualquer
// modulo que importe este handler (o nucleo `_shared/credencial-config.ts`, usado pela tela de
// integracoes para "Testar conexão" com a credencial salva) subia servidor na porta 8000 e o
// segundo import estourava AddrInUse. Em producao o arquivo E o entrypoint, entao `main` e
// sempre verdadeiro e o comportamento publicado nao muda.
if (import.meta.main) {
  Deno.serve(async (req) => {
    // O corpo e lido aqui, nao dentro de `executar`: com `{}` fixo o handler recebia sempre um
    // corpo vazio e recusava toda acao de verdade com o 422 de `IntegrationActionSchema`.
    const corpo = req.method === "OPTIONS"
      ? {}
      : await req.json().catch(() => ({})) as Record<string, unknown>;
    return executar(req, corpo, { supabase: criarSupabase() });
  });
}
