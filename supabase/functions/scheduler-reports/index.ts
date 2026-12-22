import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

/**
 * Dispara o envio dos relatorios agendados.
 *
 * A logica de verdade (montar o HTML, checar destinatario, gravar
 * `ultimo_envio`/`proximo_envio`) vive em `relatorios-agendados-enviar`. Antes
 * `scheduler-reports` era um eco de payload e nenhum cron chamava o envio: a
 * tela agendava e nada saia. Agora esta funcao consulta `relatorios_agendados`
 * ativos vencidos e delega o envio; sem vencidos, responde sem chamar a edge.
 *
 * `{ id }` no corpo envia um agendamento especifico, independente do horario.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const corpo = await req.json().catch(() => ({}));
    const id = typeof corpo?.id === "string" ? corpo.id : undefined;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    if (!id) {
      const agora = new Date().toISOString();
      const { data: vencidos, error: erroConsulta } = await supabase
        .from("relatorios_agendados")
        .select("id, nome, proximo_envio")
        .eq("ativo", true)
        .or(`proximo_envio.is.null,proximo_envio.lte.${agora}`)
        .limit(200);
      if (erroConsulta) throw erroConsulta;
      if (!vencidos || vencidos.length === 0) {
        return new Response(
          JSON.stringify({ success: true, vencidos: 0, enviados: 0, mensagem: "Nenhum relatorio vencido." }),
          { headers },
        );
      }
    }

    const resposta = await fetchExterno(
      `${Deno.env.get("SUPABASE_URL") ?? ""}/functions/v1/relatorios-agendados-enviar`,
      {
        servico: "interno",
        timeoutMs: 60_000,
        falharEmErroHttp: false,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""}`,
        },
        body: JSON.stringify(id ? { id } : {}),
      },
    );
    const texto = await resposta.text();
    return new Response(texto, { status: resposta.status, headers });
  } catch (error) {
    return erroInterno(req, error, "scheduler-reports");
  }
});
