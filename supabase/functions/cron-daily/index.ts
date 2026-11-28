import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";

/**
 * Rotina diária orquestrada.
 *
 * Antes apagava de `sessions` (inexistente) e gravava o log em `cron_logs`
 * (também inexistente): o job "rodava" sem deixar rastro e sem chamar as
 * funções que importam, porque `functions.invoke` sem Authorization nunca
 * chega nas edges protegidas por sessão. Agora chama `alert-stock-low` e
 * `reorder-check` por HTTP com a chave de serviço e registra o resumo em
 * `audit_log`.
 */
const FUNCOES = ["alert-stock-low", "reorder-check"] as const;

const base = Deno.env.get("SUPABASE_URL") ?? "";

async function chamarFuncao(nome: string, corpo: Record<string, unknown>) {
  const resposta = await fetch(`${base}/functions/v1/${nome}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""}`,
    },
    body: JSON.stringify(corpo),
  });
  const texto = await resposta.text();
  return { nome, status: resposta.status, ok: resposta.ok, corpo: texto.slice(0, 500) };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const inicio = Date.now();
    const resultados = [];
    for (const nome of FUNCOES) {
      try {
        resultados.push(await chamarFuncao(nome, {}));
      } catch (e) {
        resultados.push({
          nome,
          ok: false,
          erro: e instanceof Error ? e.message : String(e),
        });
      }
    }

    const { data: estoqueBaixo } = await supabase
      .from("produtos")
      .select("id", { count: "exact", head: true })
      .gt("estoque_minimo", 0);

    await supabase.from("audit_log").insert({
      action: "cron_daily",
      entity_type: "cron",
      new_values: {
        duracao_ms: Date.now() - inicio,
        funcoes: resultados,
        produtos_com_minimo: estoqueBaixo ?? null,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        executado_em: new Date().toISOString(),
        duracao_ms: Date.now() - inicio,
        resultados,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
      { status: 500, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
    );
  }
});
