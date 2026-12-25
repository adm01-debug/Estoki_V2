import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { IntegrationActionSchema, validateInput } from "../_shared/schemas.ts";
import { ErpCircuitOpenError, erpGet, erpPost } from "../_shared/erp.ts";
import { exigirAdmin } from "../_shared/auth.ts";
import { semValidacao } from "../_shared/envelope.ts";
import { assertExternalHttpsUrl } from "../_shared/url-guard.ts";
import { readUpstream, UpstreamError } from "../_shared/upstream.ts";
import { registrarDesfecho, resumir } from "../_shared/integration-log.ts";

/** Cliente de service_role usado pelo servidor abaixo. Puro o bastante para o teste trocar por um fake. */
function criarSupabase() {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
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

<<<<<<< HEAD
=======
/** Cliente de service_role usado pelo servidor abaixo. Puro o bastante para o teste trocar por um fake. */
function criarSupabase() {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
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

>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }
  // Guarda de PAPEL, nao so de sessao: esta funcao chama ERP externo com base_url do corpo com
  // service_role (BYPASSRLS), entao sessao de operador nao basta.
  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

<<<<<<< HEAD
  // F675: a trilha precisa saber QUAL acao falhou. `action` so existe dentro do try,
  // entao o nome e guardado antes e o catch grava o desfecho de erro.
  let acaoRegistrada = "desconhecida";

=======
>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
  try {
    // `any` porque o corpo chega validado por `IntegrationActionSchema` logo abaixo.
    const __raw = corpo as any;
    const __v = validateInput<z.infer<typeof IntegrationActionSchema>>(
      IntegrationActionSchema,
      __raw,
    );
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    const { action, config, data } = __v.data;
    acaoRegistrada = action ?? "desconhecida";

    if (!action || !config?.base_url || !config?.token) {
      throw new Error("action, config.base_url e config.token são obrigatórios");
    }

    const headers = {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    };

    let result: unknown;
    // Guarda de SSRF: base_url vem do corpo e é chamada com service_role no mesmo processo.
    const baseUrl = assertExternalHttpsUrl(config.base_url).toString().replace(/\/$/, "");
    // Chave de idempotência das escritas (POST não é retentado; o ERP descarta reenvio).
    let idem: string | undefined;

    switch (action) {
      case "get_products":
        const productsResp = await erpGet(
          `${baseUrl}/api/v1/products?page=${data?.page || 1}&pageSize=${data?.pageSize || 100}`,
          { headers },
        );
        result = await readUpstream(productsResp, "get_products");
        break;

      case "get_product":
        if (!data?.product_id) throw new Error("product_id é obrigatório");
        const productResp = await erpGet(`${baseUrl}/api/v1/products/${data.product_id}`, {
          headers,
        });
        result = await readUpstream(productResp, "get_product");
        break;

      case "update_stock":
        if (!data?.product_id || !data?.warehouse_id || data?.quantity === undefined) {
          throw new Error("product_id, warehouse_id e quantity são obrigatórios");
        }
        idem = crypto.randomUUID();
        const stockResp = await erpPost(`${baseUrl}/api/v1/stock/movements`, {
          headers,
          idempotencyKey: idem,
          body: JSON.stringify({
            productId: data.product_id,
            warehouseId: data.warehouse_id,
            quantity: data.quantity,
            movementType: Number(data.quantity) > 0 ? "IN" : "OUT",
            documentNumber: data.document_number ?? idem,
          }),
        });
        result = await readUpstream(stockResp, "update_stock");
        break;

      case "get_orders":
        const ordersResp = await erpGet(
          `${baseUrl}/api/v1/orders?status=${data?.status || "all"}&page=${data?.page || 1}`,
          { headers },
        );
        result = await readUpstream(ordersResp, "get_orders");
        break;

      case "create_order":
        if (!data?.customer_id || !data?.items) {
          throw new Error("customer_id e items são obrigatórios");
        }
        idem = crypto.randomUUID();
        const orderResp = await erpPost(`${baseUrl}/api/v1/orders`, {
          headers,
          idempotencyKey: idem,
          body: JSON.stringify({
            externalId: idem,
            customerId: data.customer_id,
            items: data.items,
            paymentCondition: data.payment_condition,
            notes: data.notes,
          }),
        });
        result = await readUpstream(orderResp, "create_order");
        break;

      case "get_customers":
        const customersResp = await erpGet(
          `${baseUrl}/api/v1/customers?page=${data?.page || 1}&pageSize=${data?.pageSize || 100}`,
          { headers },
        );
        result = await readUpstream(customersResp, "get_customers");
        break;

      case "sync_inventory":
        // Sincronizar inventário com TOTVS
        const { data: localProducts } = await supabase
          .from("produtos")
          .select("id, sku, totvs_product_id")
          .not("totvs_product_id", "is", null);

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
          if (product.totvs_product_id) {
            // UMA chave por produto: a mesma chave para todos faria o ERP descartar os demais.
            const idemProduto = crypto.randomUUID();
            const syncResp = await erpPost(`${baseUrl}/api/v1/stock/sync`, {
              headers,
              idempotencyKey: idemProduto,
              body: JSON.stringify({
                externalId: idemProduto,
                productId: product.totvs_product_id,
                quantity: saldoPorProduto.get(product.id) ?? 0,
              }),
            });
            await readUpstream(syncResp, "sync_inventory");
            syncResults.push({
              sku: product.sku,
              totvs_id: product.totvs_product_id,
              synced: true,
            });
          }
        }
        result = { synced: syncResults.length, details: syncResults };
        break;

      default:
        throw new Error(`Ação desconhecida: ${action}`);
    }

    await registrarDesfecho(supabase, {
      integration: "totvs_protheus",
      action: acaoRegistrada,
      request: { action: acaoRegistrada, idempotency_key: idem },
      ok: true,
      response: resumir(result),
    });

    return new Response(JSON.stringify({ success: true, upstream_ok: true, data: result }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    await registrarDesfecho(supabase, {
      integration: "totvs_protheus",
      action: acaoRegistrada,
      ok: false,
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
    const isBreaker = error instanceof ErpCircuitOpenError;
    return new Response(
      JSON.stringify({ success: false, error: (error as Error).message, circuit_open: isBreaker }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        status: isBreaker ? 503 : 400,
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
<<<<<<< HEAD
  Deno.serve(async (req) => {
    // O corpo e lido aqui, nao dentro de `executar`: com `{}` fixo o handler recebia sempre um
    // corpo vazio e recusava toda acao de verdade com o 422 de `IntegrationActionSchema`.
    const corpo = req.method === "OPTIONS"
      ? {}
      : await req.json().catch(() => ({})) as Record<string, unknown>;
    return executar(req, corpo, { supabase: criarSupabase() });
  });
=======
  Deno.serve((req) => executar(req, {}, { supabase: criarSupabase() }));
>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
}
