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

/** Cliente de service_role usado pelo servidor abaixo. Puro o bastante para o teste trocar por um fake. */
function criarSupabase() {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
}

const ML_API_BASE = "https://api.mercadolibre.com";

interface MLCredentials {
  access_token: string;
  refresh_token?: string;
  user_id: string;
}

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
      throw new Error("action e credentials.access_token são obrigatórios");
    }

    const headers = {
      Authorization: `Bearer ${credentials.access_token}`,
      "Content-Type": "application/json",
    };

    let result: any;

    switch (action) {
      case "get_user":
        const userResp = await fetchExterno(`${ML_API_BASE}/users/me`, {
          servico: "mercadolivre",
          timeoutMs: 20000,
          falharEmErroHttp: false,
          headers,
        });
        result = await readUpstream(userResp, "get_user");
        break;

      case "list_orders":
        const ordersResp = await fetchExterno(
          `${ML_API_BASE}/orders/search?seller=${credentials.user_id}&sort=date_desc`,
          { servico: "mercadolivre", timeoutMs: 20000, falharEmErroHttp: false, headers },
        );
        result = await readUpstream(ordersResp, "list_orders");
        break;

      case "get_order":
        if (!data?.order_id) throw new Error("order_id é obrigatório");
        const orderResp = await fetchExterno(`${ML_API_BASE}/orders/${data.order_id}`, {
          servico: "mercadolivre",
          timeoutMs: 20000,
          falharEmErroHttp: false,
          headers,
        });
        result = await readUpstream(orderResp, "get_order");
        break;

      case "list_items":
        const itemsResp = await fetchExterno(
          `${ML_API_BASE}/users/${credentials.user_id}/items/search`,
          { servico: "mercadolivre", timeoutMs: 20000, falharEmErroHttp: false, headers },
        );
        result = await readUpstream(itemsResp, "list_items");
        break;

      case "update_stock":
        if (!data?.item_id || data?.available_quantity === undefined) {
          throw new Error("item_id e available_quantity são obrigatórios");
        }
        const stockResp = await fetchExterno(`${ML_API_BASE}/items/${data.item_id}`, {
          servico: "mercadolivre",
          timeoutMs: 20000,
          falharEmErroHttp: false,
          method: "PUT",
          headers,
          body: JSON.stringify({ available_quantity: data.available_quantity }),
        });
        result = await readUpstream(stockResp, "update_stock");
        break;

      case "get_shipment":
        if (!data?.shipment_id) throw new Error("shipment_id é obrigatório");
        const shipResp = await fetchExterno(`${ML_API_BASE}/shipments/${data.shipment_id}`, {
          servico: "mercadolivre",
          timeoutMs: 20000,
          falharEmErroHttp: false,
          headers,
        });
        result = await readUpstream(shipResp, "get_shipment");
        break;

      case "sync_products":
        // Sincronizar produtos com estoque local
        const { data: localProducts } = await supabase
          .from("produtos")
          .select("id, sku, ml_item_id")
          .not("ml_item_id", "is", null);

        // Saldo real = soma de `estoque_posicao`; `produtos` nao guarda quantidade.
        const saldoPorProduto = new Map<string, number>();
        const idsComMapeamento = (localProducts ?? []).map((p: { id: string }) => p.id);
        if (idsComMapeamento.length > 0) {
          const { data: posicoes } = await supabase
            .from("estoque_posicao")
            .select("produto_id, quantidade")
            .in("produto_id", idsComMapeamento);
          for (const posicao of posicoes ?? []) {
            saldoPorProduto.set(
              posicao.produto_id,
              (saldoPorProduto.get(posicao.produto_id) ?? 0) + Number(posicao.quantidade),
            );
          }
        }

        const syncResults = [];
        for (const product of localProducts || []) {
          if (product.ml_item_id) {
            const syncResp = await fetchExterno(`${ML_API_BASE}/items/${product.ml_item_id}`, {
              servico: "mercadolivre",
              timeoutMs: 20000,
              falharEmErroHttp: false,
              method: "PUT",
              headers,
              body: JSON.stringify({
                available_quantity: saldoPorProduto.get(product.id) ?? 0,
              }),
            });
            await readUpstream(syncResp, "sync_products");
            syncResults.push({
              sku: product.sku,
              ml_item_id: product.ml_item_id,
              synced: true,
            });
          }
        }
        result = { synced: syncResults.length, details: syncResults };
        break;

      default:
        throw new Error(`Ação desconhecida: ${action}`);
    }

    resultadoResumo = resumir(result);

    await registrarAcaoIntegracao(supabase, {
      integracao: "mercado_livre",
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
      integracao: "mercado_livre",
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
