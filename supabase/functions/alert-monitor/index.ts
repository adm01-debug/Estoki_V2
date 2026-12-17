/**
 * alert-monitor — Etapa 171
 *
 * Vigia que cria alerta em `alertas_historico` quando a última execução bem-
 * sucedida de `reorder-check` ou `stock-alert` em `integration_logs` passou
 * de 26 horas. Aceita chamadas autenticadas (admin/supervisor) e cron interno
 * via `x-cron-secret`.
 *
 * Resposta: { alertas_criados: number, verificados: string[], ultima_execucao: Record }
 */

// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { mensagemDeErro } from "../_shared/envelope.ts";

const LIMITE_HORAS = 26;
const FUNCOES_MONITORADAS = ["reorder-check", "stock-alert"] as const;

/**
 * Linha gravada em `alertas_historico`.
 *
 * Os valores sao os do enum de producao e o detalhe vai em `dados_contexto`:
 * a versao anterior mandava `tipo: "monitor_cron"`, `severidade: "critical"`,
 * `status: "pendente"` e uma coluna `metadata`, que nao existem na tabela — todo
 * INSERT era recusado e o vigia nunca criava alerta.
 */
export function linhaDoAlerta(
  funcao: string,
  mensagem: string,
  contexto: Record<string, unknown>,
): {
  tipo: string;
  titulo: string;
  mensagem: string;
  severidade: string;
  status: string;
  dados_contexto: Record<string, unknown>;
} {
  return {
    tipo: "sistema",
    titulo: `Alerta de monitor: ${funcao} parado`,
    mensagem,
    severidade: "critico",
    status: "ativo",
    dados_contexto: { funcao, ...contexto },
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const recusa = await exigirSessaoOuCron(req);
  if (recusa) return recusa;

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const agora = new Date();
    const limiteHoras = LIMITE_HORAS * 60 * 60 * 1000; // ms
    const alertasCriados: string[] = [];
    const ultimaExecucao: Record<string, string | null> = {};

    for (const funcao of FUNCOES_MONITORADAS) {
      // Buscar última execução bem-sucedida
      const { data: logs } = await supabase
        .from("integration_logs")
        .select("created_at")
        .eq("integration", funcao)
        .eq("status", "success")
        .order("created_at", { ascending: false })
        .limit(1);

      const ultima = logs?.[0]?.created_at ?? null;
      ultimaExecucao[funcao] = ultima;

      const deveCriarAlerta =
        !ultima ||
        agora.getTime() - new Date(ultima).getTime() > limiteHoras;

      if (deveCriarAlerta) {
        const horasAtraso = ultima
          ? Math.round((agora.getTime() - new Date(ultima).getTime()) / 3_600_000)
          : null;

        const mensagem = ultima
          ? `Função ${funcao} não executou com sucesso nas últimas ${horasAtraso}h (limite: ${LIMITE_HORAS}h)`
          : `Função ${funcao} nunca executou com sucesso`;

        const { error } = await supabase
          .from("alertas_historico")
          .insert(linhaDoAlerta(funcao, mensagem, {
            ultima_execucao: ultima,
            horas_atraso: horasAtraso,
            limite_horas: LIMITE_HORAS,
          }));

        if (!error) alertasCriados.push(funcao);
      }
    }

    return new Response(
      JSON.stringify({
        ok: true,
        alertas_criados: alertasCriados.length,
        verificados: FUNCOES_MONITORADAS,
        ultima_execucao: ultimaExecucao,
        timestamp: agora.toISOString(),
      }),
      { headers },
    );
  } catch (error: unknown) {
    return new Response(JSON.stringify({ ok: false, error: mensagemDeErro(error) }), {
      status: 500,
      headers,
    });
  }
});
