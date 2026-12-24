import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { IntegrationActionSchema, validateInput } from "../_shared/schemas.ts";
import { exigirAdmin } from "../_shared/auth.ts";
import { semValidacao } from "../_shared/envelope.ts";
import { readUpstream, UpstreamError } from "../_shared/upstream.ts";
<<<<<<< ours
import { registrarDesfecho, resumir } from "../_shared/integration-log.ts";
=======
import { registrarAcaoIntegracao, resumir } from "../_shared/integration-log.ts";
>>>>>>> theirs
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

/** Cliente de service_role usado pelo servidor abaixo. Puro o bastante para o teste trocar por um fake. */
function criarSupabase() {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
}

const AMAZON_SP_API_BASE = "https://sellingpartnerapi-na.amazon.com";

function escapeXml(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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

<<<<<<< ours
  // F675: a trilha precisa saber QUAL acao falhou. `action` so existe dentro do try,
  // entao o nome e guardado antes e o catch grava o desfecho de erro.
  let acaoRegistrada = "desconhecida";

=======
  // F675: acao/desfecho precisam existir fora do try para o registro em qualquer saida.
  let acaoRegistrada = "desconhecida";
  let resultadoResumo: unknown;
>>>>>>> theirs
  try {
    // `any` porque o corpo chega validado por `IntegrationActionSchema` logo abaixo.
    const __raw = corpo as any;
    const __v = validateInput(IntegrationActionSchema, __raw);
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    const { action, credentials, data, marketplace_id = "ATVPDKIKX0DER" } = __raw;
    acaoRegistrada = action ?? "desconhecida";

    if (!action || !credentials?.access_token) {
      throw new Error("action e credentials são obrigatórios");
    }

    const headers: Record<string, string> = {
      "x-amz-access-token": credentials.access_token,
      "Content-Type": "application/json",
    };

    let result: any;

    switch (action) {
      case "list_orders":
        const ordersResp = await fetchExterno(
          `${AMAZON_SP_API_BASE}/orders/v0/orders?MarketplaceIds=${marketplace_id}&CreatedAfter=${
            data?.created_after || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
          }`,
          { servico: "amazon", timeoutMs: 20000, falharEmErroHttp: false, headers },
        );
        result = await readUpstream(ordersResp, "list_orders");
        break;

      case "get_order":
        if (!data?.order_id) throw new Error("order_id é obrigatório");
        const orderResp = await fetchExterno(
          `${AMAZON_SP_API_BASE}/orders/v0/orders/${data.order_id}`,
          { servico: "amazon", timeoutMs: 20000, falharEmErroHttp: false, headers },
        );
        result = await readUpstream(orderResp, "get_order");
        break;

      case "get_order_items":
        if (!data?.order_id) throw new Error("order_id é obrigatório");
        const itemsResp = await fetchExterno(
          `${AMAZON_SP_API_BASE}/orders/v0/orders/${data.order_id}/orderItems`,
          { servico: "amazon", timeoutMs: 20000, falharEmErroHttp: false, headers },
        );
        result = await readUpstream(itemsResp, "get_order_items");
        break;

      case "update_inventory": {
        if (!data?.sku || data?.quantity === undefined) {
          throw new Error("sku e quantity sao obrigatorios");
        }
        // Amazon SP-API so aceita estoque por feed: createFeedDocument -> PUT do conteudo -> createFeed.
        // Antes esta acao devolvia um objeto inventado ("status: queued") sem falar com a Amazon.
        const feedType = "POST_INVENTORY_AVAILABILITY_DATA";
        const xml = '<?xml version="1.0" encoding="utf-8"?>\n' +
          '<AmazonEnvelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="amzn-envelope.xsd">' +
          "<Header><DocumentVersion>1.01</DocumentVersion><MerchantIdentifier>" +
          escapeXml(String(data.seller_id ?? credentials.seller_id ?? "")) +
          "</MerchantIdentifier></Header>" +
          "<MessageType>Inventory</MessageType><Message>" +
          "<MessageID>1</MessageID><OperationType>Update</OperationType>" +
          `<Inventory><SKU>${escapeXml(String(data.sku))}</SKU><Quantity>${
            Number(data.quantity)
          }</Quantity></Inventory>` +
          "</Message></AmazonEnvelope>";

        const docResp = await fetchExterno(`${AMAZON_SP_API_BASE}/feeds/2021-06-30/documents`, {
          servico: "amazon",
          timeoutMs: 20000,
          falharEmErroHttp: false,
          method: "POST",
          headers,
          body: JSON.stringify({ contentType: "text/xml; charset=UTF-8" }),
        });
        const doc = (await readUpstream(docResp, "create_feed_document")) as {
          feedDocumentId?: string;
          url?: string;
        };
        if (!doc?.feedDocumentId || !doc?.url) {
          throw new Error("Amazon nao devolveu feedDocumentId/url para o feed de estoque");
        }

        const upload = await fetchExterno(doc.url, {
          servico: "amazon-s3",
          timeoutMs: 30000,
          falharEmErroHttp: false,
          method: "PUT",
          headers: { "Content-Type": "text/xml; charset=UTF-8" },
          body: xml,
        });
        if (!upload.ok) {
          throw new UpstreamError(
            upload.status,
            await upload.text().catch(() => ""),
            "upload_feed_document",
          );
        }

        const feedResp = await fetchExterno(`${AMAZON_SP_API_BASE}/feeds/2021-06-30/feeds`, {
          servico: "amazon",
          timeoutMs: 20000,
          falharEmErroHttp: false,
          method: "POST",
          headers,
          body: JSON.stringify({
            feedType,
            marketplaceIds: [marketplace_id],
            inputFeedDocumentId: doc.feedDocumentId,
          }),
        });
        const feed = (await readUpstream(feedResp, "create_feed")) as { feedId?: string };
        if (!feed?.feedId) throw new Error("Amazon nao devolveu feedId ao criar o feed de estoque");
        result = {
          feed_id: feed.feedId,
          feed_type: feedType,
          sku: data.sku,
          quantity: Number(data.quantity),
        };
        break;
      }

      case "get_feed": {
        if (!data?.feed_id) throw new Error("feed_id e obrigatorio");
        const feedStatusResp = await fetchExterno(
          `${AMAZON_SP_API_BASE}/feeds/2021-06-30/feeds/${
            encodeURIComponent(String(data.feed_id))
          }`,
          { servico: "amazon", timeoutMs: 20000, falharEmErroHttp: false, headers },
        );
        result = await readUpstream(feedStatusResp, "get_feed");
        break;
      }

      case "list_catalog_items":
        const catalogResp = await fetchExterno(
          `${AMAZON_SP_API_BASE}/catalog/2022-04-01/items?marketplaceIds=${marketplace_id}&identifiersType=SKU&identifiers=${
            ((data?.skus as string[] | undefined) ?? []).join(",")
          }`,
          { servico: "amazon", timeoutMs: 20000, falharEmErroHttp: false, headers },
        );
        result = await readUpstream(catalogResp, "list_catalog_items");
        break;

      case "get_pricing":
        if (!data?.asin) throw new Error("asin é obrigatório");
        const pricingResp = await fetchExterno(
          `${AMAZON_SP_API_BASE}/products/pricing/v0/price?MarketplaceId=${marketplace_id}&Asins=${data.asin}&ItemType=Asin`,
          { servico: "amazon", timeoutMs: 20000, falharEmErroHttp: false, headers },
        );
        result = await readUpstream(pricingResp, "get_pricing");
        break;

      default:
        throw new Error(`Ação desconhecida: ${action}`);
    }

<<<<<<< ours
    await registrarDesfecho(supabase, {
      integration: "amazon",
      action: acaoRegistrada,
      request: { action: acaoRegistrada, marketplace_id },
      ok: true,
      response: resumir(result),
=======
    resultadoResumo = resumir(result);

    await registrarAcaoIntegracao(supabase, {
      integracao: "amazon",
      acao: acaoRegistrada,
      ok: true,
      resumo: resultadoResumo,
>>>>>>> theirs
    });

    return new Response(JSON.stringify({ success: true, upstream_ok: true, data: result }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
<<<<<<< ours
    await registrarDesfecho(supabase, {
      integration: "amazon",
      action: acaoRegistrada,
      ok: false,
      erro: String((error as Error)?.message ?? error),
    });

=======
    // F675: falha tambem vira linha em integration_logs, senao o incidente some.
    await registrarAcaoIntegracao(supabase, {
      integracao: "amazon",
      acao: acaoRegistrada,
      ok: false,
      upstreamStatus: error instanceof UpstreamError ? error.status : null,
      erro: String((error as Error)?.message ?? error),
    });
>>>>>>> theirs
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
