import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { IntegrationActionSchema, validateInput } from "../_shared/schemas.ts";
import { ErpCircuitOpenError, erpFetch, erpGet, erpPost } from "../_shared/erp.ts";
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

    if (!action || !config?.base_url || !config?.session_id) {
      throw new Error("action, config.base_url e config.session_id são obrigatórios");
    }

    const headers = {
      Cookie: `B1SESSION=${config.session_id}`,
      "Content-Type": "application/json",
    };

    let result: unknown;
    // Guarda de SSRF: base_url vem do corpo e é chamada com service_role no mesmo processo.
    const baseUrl = assertExternalHttpsUrl(config.base_url).toString().replace(/\/$/, "");
    // Chave de idempotência das escritas (POST não é retentado; o ERP descarta reenvio).
    let idem: string | undefined;

    switch (action) {
      case "login":
        const loginResp = await erpFetch(`${baseUrl}/b1s/v1/Login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            CompanyDB: config.company_db,
            UserName: config.username,
            Password: config.password,
          }),
        });
        result = await readUpstream(loginResp, "login");
        break;

      case "get_items":
        const itemsResp = await erpGet(
          `${baseUrl}/b1s/v1/Items?$select=ItemCode,ItemName,QuantityOnStock,AvgStdPrice&$top=${
            data?.limit || 100
          }`,
          { headers },
        );
        result = await readUpstream(itemsResp, "get_items");
        break;

      case "get_item":
        if (!data?.item_code) throw new Error("item_code é obrigatório");
        const itemResp = await erpGet(`${baseUrl}/b1s/v1/Items('${data.item_code}')`, { headers });
        result = await readUpstream(itemResp, "get_item");
        break;

      case "update_stock":
        if (!data?.item_code || !data?.warehouse || data?.quantity === undefined) {
          throw new Error("item_code, warehouse e quantity são obrigatórios");
        }
        // SAP usa Goods Receipt/Issue para atualizar estoque
        idem = crypto.randomUUID();
        const stockResp = await erpPost(`${baseUrl}/b1s/v1/InventoryGenEntries`, {
          headers,
          idempotencyKey: idem,
          body: JSON.stringify({
            U_ExtRef: idem,
            DocumentLines: [
              {
                ItemCode: data.item_code,
                WarehouseCode: data.warehouse,
                Quantity: data.quantity,
              },
            ],
          }),
        });
        result = await readUpstream(stockResp, "update_stock");
        break;

      case "get_orders":
        const ordersResp = await erpGet(
          `${baseUrl}/b1s/v1/Orders?$select=DocEntry,DocNum,CardCode,DocTotal,DocDate&$orderby=DocDate desc&$top=${
            data?.limit || 50
          }`,
          { headers },
        );
        result = await readUpstream(ordersResp, "get_orders");
        break;

      case "create_order":
        if (!data?.card_code || !data?.lines) {
          throw new Error("card_code e lines são obrigatórios");
        }
        idem = crypto.randomUUID();
        const orderResp = await erpPost(`${baseUrl}/b1s/v1/Orders`, {
          headers,
          idempotencyKey: idem,
          body: JSON.stringify({
            U_ExtRef: idem,
            CardCode: data.card_code,
            DocumentLines: data.lines,
          }),
        });
        result = await readUpstream(orderResp, "create_order");
        break;

      case "get_business_partners":
        const bpResp = await erpGet(
          `${baseUrl}/b1s/v1/BusinessPartners?$select=CardCode,CardName,CardType,Phone1,EmailAddress&$top=${
            data?.limit || 100
          }`,
          { headers },
        );
        result = await readUpstream(bpResp, "get_business_partners");
        break;

      default:
        throw new Error(`Ação desconhecida: ${action}`);
    }

    await registrarDesfecho(supabase, {
      integration: "sap_b1",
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
      integration: "sap_b1",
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
