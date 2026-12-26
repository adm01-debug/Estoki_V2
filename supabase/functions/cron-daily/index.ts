// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, erroInterno } from "../_shared/envelope.ts";
import { withLogging } from "../_shared/logger.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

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
  const resposta = await fetchExterno(`${base}/functions/v1/${nome}`, {
    servico: "interno",
    timeoutMs: 15000,
    falharEmErroHttp: false,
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

Deno.serve(
  withLogging("cron-daily", async (req) => {
    if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

    const semSessao = await exigirSessaoOuCron(req);
    if (semSessao) return semSessao;
    try {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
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

      // O `error` de cada consulta era descartado: a rodada respondia 200 mesmo
      // sem ler nada e sem gravar o resumo. Agora cada falha entra em `falhas` e
      // decide o status (padrao de supabase/functions/adjust-inventory/index.ts).
      const falhas: string[] = [];

      const { data: estoqueBaixo, error: erroEstoque } = await supabase
        .from("produtos")
        .select("id", { count: "exact", head: true })
        .gt("estoque_minimo", 0);
      if (erroEstoque) falhas.push(`produtos: ${erroEstoque.message}`);

      const { error: erroAuditoria } = await supabase.from("audit_log").insert({
        action: "cron_daily",
        entity_type: "cron",
        new_values: {
          duracao_ms: Date.now() - inicio,
          funcoes: resultados,
          produtos_com_minimo: estoqueBaixo ?? null,
        },
      });
      if (erroAuditoria) falhas.push(`audit_log: ${erroAuditoria.message}`);

      const funcoesComFalha = resultados.filter((r) => !r.ok).map((r) => r.nome);
      const houveFalha = falhas.length > 0 || funcoesComFalha.length > 0;

      const listaDeFalhas = [...falhas, ...funcoesComFalha.map((n) => `funcao ${n}`)];

      // A rodada com falha devolvia 500 so com `success: false`: sem `code` e sem `error`, nenhum
      // cliente conseguia distinguir "cron quebrou" de "funcao do cron quebrou". O resumo continua
      // no corpo (`resultados`, `falhas`); o envelope entra por cima dele.
      return new Response(
        JSON.stringify({
          success: !houveFalha,
          ...(houveFalha
            ? {
              code: CODIGOS.DEPENDENCY_ERROR,
              error: `Rodada diaria com ${listaDeFalhas.length} falha(s)`,
            }
            : {}),
          executado_em: new Date().toISOString(),
          duracao_ms: Date.now() - inicio,
          resultados,
          falhas: listaDeFalhas,
        }),
        {
          status: houveFalha ? 500 : 200,
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        },
      );
    } catch (error) {
      return erroInterno(req, error, "cron-daily");
    }
  }),
);
