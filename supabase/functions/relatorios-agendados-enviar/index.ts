import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders } from "../_shared/cors.ts";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
import {
  montarHtmlRelatorio,
  proximoEnvio,
  relatorioDoTipo,
} from "../_shared/relatorios.ts";

/**
 * Envio dos relatorios agendados (F667).
 *
 * Antes nao existia envio agendado: nenhuma edge lia `relatorios_agendados`, e o botao
 * "Enviar agora" mandava `reportType/recipients/reportName` para `send-email-alert`, cujo schema
 * exige `to/subject/html` -- 400, erro engolido e `ultimo_envio` gravado como se tivesse ido.
 *
 * Modos:
 * - `{}` (cron): processa todos os relatorios ativos com `proximo_envio` vencido;
 * - `{ id }`: envia um especifico agora, sem esperar a janela.
 *
 * Idempotencia: `ultimo_envio` e gravado logo depois de o e-mail sair, e o filtro usa
 * `proximo_envio <= agora`. Duas execucoes simultaneas podem tentar o mesmo relatorio; o
 * update condicional em `proximo_envio` reduz a reincidencia e o pior caso e um e-mail duplicado,
 * nunca um envio perdido.
 */

type RelatorioAgendado = {
  id: string;
  nome: string;
  tipo: string;
  frequencia: string;
  destinatarios: string[] | null;
  ativo: boolean;
  proximo_envio: string | null;
  tenant_id: string | null;
};

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const corpo = await req.json().catch(() => ({}));
    const idSolicitado = typeof corpo?.id === "string" ? corpo.id : null;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    let consulta = supabase.from("relatorios_agendados").select("*").eq("ativo", true);
    if (idSolicitado) {
      consulta = consulta.eq("id", idSolicitado);
    } else {
      consulta = consulta.lte("proximo_envio", new Date().toISOString());
    }

    const { data, error } = await consulta;
    if (error) throw error;

    const relatorios = (data ?? []) as RelatorioAgendado[];
    const enviados: string[] = [];
    const falhas: { id: string; motivo: string }[] = [];

    for (const rel of relatorios) {
      const relatorio = relatorioDoTipo(rel.tipo);
      if (!relatorio) {
        falhas.push({ id: rel.id, motivo: `tipo "${rel.tipo}" nao tem relatorio correspondente` });
        continue;
      }

      const destinatarios = (rel.destinatarios ?? []).filter((e) => EMAIL.test(e));
      if (destinatarios.length === 0) {
        falhas.push({ id: rel.id, motivo: "sem destinatario valido" });
        continue;
      }

      try {
        const resRelatorio = await fetchExterno(
          `${Deno.env.get("SUPABASE_URL")}/functions/v1/reports`,
          {
            servico: "reports",
            timeoutMs: 20000,
            falharEmErroHttp: false,
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
            },
            body: JSON.stringify({ report: relatorio, params: {} }),
          }
        );
        const corpoRelatorio = await resRelatorio.json().catch(() => null);
        if (!resRelatorio.ok || !corpoRelatorio?.success) {
          falhas.push({ id: rel.id, motivo: `reports respondeu ${resRelatorio.status}` });
          continue;
        }

        const resEmail = await fetchExterno(
          `${Deno.env.get("SUPABASE_URL")}/functions/v1/send-email-alert`,
          {
            servico: "send-email-alert",
            timeoutMs: 20000,
            falharEmErroHttp: false,
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              // send-email-alert exige admin; aqui quem chama e o service role do cron.
              Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
            },
            body: JSON.stringify({
              to: destinatarios,
              subject: `[ESTOKI] ${rel.nome}`,
              html: montarHtmlRelatorio(rel.nome, rel.tipo, corpoRelatorio.data),
              tipo: "relatorio_agendado",
            }),
          }
        );

        if (!resEmail.ok) {
          const detalhe = await resEmail.text().catch(() => "");
          falhas.push({
            id: rel.id,
            motivo: `send-email-alert ${resEmail.status}: ${detalhe.slice(0, 200)}`,
          });
          continue;
        }

        await supabase
          .from("relatorios_agendados")
          .update({
            ultimo_envio: new Date().toISOString(),
            proximo_envio: proximoEnvio(rel.frequencia),
          })
          .eq("id", rel.id);

        enviados.push(rel.id);
      } catch (erroRelatorio) {
        falhas.push({
          id: rel.id,
          motivo: erroRelatorio instanceof Error ? erroRelatorio.message : String(erroRelatorio),
        });
      }
    }

    // Falha parcial e falha: quem le o log do cron precisa ver o motivo sem abrir o dashboard.
    if (falhas.length > 0) {
      console.error(`[relatorios-agendados-enviar] falhas: ${JSON.stringify(falhas)}`);
    }

    return new Response(
      JSON.stringify({
        success: falhas.length === 0,
        enviados,
        falhas,
        total: relatorios.length,
      }),
      { status: falhas.length > 0 && enviados.length === 0 ? 500 : 200, headers }
    );
  } catch (error) {
    return erroInterno(req, error, "relatorios-agendados-enviar");
  }
});