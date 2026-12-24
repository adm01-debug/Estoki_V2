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

const RAPPI_API_BASE = "https://services.rappi.com.br";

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
    const { action, credentials, data } = __raw;
<<<<<<< ours
    acaoRegistrada = action ?? "desconhecida";
=======
    acaoRegistrada = action;
>>>>>>> theirs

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

<<<<<<< ours
    await registrarDesfecho(supabase, {
      integration: "rappi",
      action: acaoRegistrada,
      request: { action: acaoRegistrada },
      ok: true,
      response: resumir(result),
=======
    resultadoResumo = resumir(result);

    await registrarAcaoIntegracao(supabase, {
      integracao: "rappi",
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
      integration: "rappi",
      action: acaoRegistrada,
      ok: false,
      erro: String((error as Error)?.message ?? error),
    });

=======
    // F675: falha tambem vira linha em integration_logs, senao o incidente some.
    await registrarAcaoIntegracao(supabase, {
      integracao: "rappi",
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
