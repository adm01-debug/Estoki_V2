import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders } from "../_shared/cors.ts";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
import { registrarRodadaCron } from "../_shared/integration-log.ts";
import {
  inicioDoPeriodo,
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

  // Client fora do try: o catch grava o desfecho em `integration_logs` (etapa 156) e para isso
  // precisa do client. Cron que falha em silencio era invisivel na tela de automacoes.
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  try {
    const corpo = await req.json().catch(() => ({}));
    const idSolicitado = typeof corpo?.id === "string" ? corpo.id : null;

    let consulta = supabase.from("relatorios_agendados").select("*").eq("ativo", true);
    if (idSolicitado) {
      consulta = consulta.eq("id", idSolicitado);
    } else {
      // F713: o filtro era so `proximo_envio <= agora`, e a tela grava a linha sem
      // `proximo_envio`. Medido em producao 07/12/2026: as 15 linhas de
      // `relatorios_agendados` tinham `proximo_envio` e `ultimo_envio` NULL, entao
      // nenhuma vencia nunca e o cron respondia `total: 0` para sempre. Linha nunca
      // enviada agora conta como vencida; o primeiro envio ja grava a proxima janela.
      consulta = consulta.or(
        `proximo_envio.is.null,proximo_envio.lte.${new Date().toISOString()}`,
      );
    }

    const { data, error } = await consulta;
    if (error) throw error;

    const todos = (data ?? []) as RelatorioAgendado[];

    // F713: a mesma tela gravou 5 copias de cada relatorio (15 linhas = 5 x 3
    // relatorios, com destinatario identico). Sem agrupar, o primeiro ciclo com o
    // conserto acima mandaria 5 e-mails iguais para cada destinatario. Aqui vai um
    // e-mail por relatorio distinto e a janela avanca para TODAS as copias dele.
    // Nenhuma linha e apagada: duplicata em producao e decisao do dono.
    const chaveDoRelatorio = (r: RelatorioAgendado) =>
      [r.tenant_id ?? "", r.tipo, r.frequencia, [...(r.destinatarios ?? [])].sort().join(",")].join(
        "|",
      );
    const grupos = new Map<string, RelatorioAgendado[]>();
    for (const rel of todos) {
      const chave = chaveDoRelatorio(rel);
      const grupo = grupos.get(chave);
      if (grupo) grupo.push(rel);
      else grupos.set(chave, [rel]);
    }
    const relatorios = [...grupos.values()].map((g) => g[0]);
    const copiasDoRelatorio = new Map(
      [...grupos.values()].map((g) => [g[0].id, g.map((r) => r.id)]),
    );
    const enviados: string[] = [];
    const falhas: { id: string; motivo: string }[] = [];
    // Servico de e-mail sem credencial e' misconfiguracao permanente: repetir a cada hora nao
    // resolve e so' multiplica 500. E' separado para o operador ver que falta configurar.
    const naoConfigurados: { id: string; motivo: string }[] = [];

    for (const rel of relatorios) {
      const relatorio = relatorioDoTipo(rel.tipo);
      if (!relatorio) {
        falhas.push({ id: rel.id, motivo: `tipo "${rel.tipo}" nao tem relatorio correspondente` });
        continue;
      }

      if (!rel.tenant_id) {
        falhas.push({ id: rel.id, motivo: "relatorio sem empresa definida" });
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
            body: JSON.stringify({
              report: relatorio,
              params: { start_date: inicioDoPeriodo(rel.frequencia) },
              // Sem isto o e-mail de uma empresa somaria o estoque de todas.
              tenant_id: rel.tenant_id,
            }),
          },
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
          },
        );

        if (!resEmail.ok) {
          const detalhe = await resEmail.text().catch(() => "");
          const motivo = `send-email-alert ${resEmail.status}: ${detalhe.slice(0, 200)}`;
          // 503 da send-email-alert = RESEND_API_KEY ausente (config do projeto, nao do envio).
          if (resEmail.status === 503 && detalhe.includes("not configured")) {
            naoConfigurados.push({ id: rel.id, motivo });
          } else {
            falhas.push({ id: rel.id, motivo });
          }
          continue;
        }

        const { error: erroJanela } = await supabase
          .from("relatorios_agendados")
          .update({
            ultimo_envio: new Date().toISOString(),
            proximo_envio: proximoEnvio(rel.frequencia),
          })
          .in("id", copiasDoRelatorio.get(rel.id) ?? [rel.id]);
        if (erroJanela) {
          // Sem gravar a janela o mesmo relatorio sai de novo na proxima hora: isso e
          // falha, nao sucesso silencioso.
          falhas.push({
            id: rel.id,
            motivo: `e-mail saiu mas a proxima janela nao foi gravada: ${erroJanela.message}`,
          });
          continue;
        }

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
    if (naoConfigurados.length > 0) {
      console.warn(
        `[relatorios-agendados-enviar] e-mail nao configurado: ${JSON.stringify(naoConfigurados)}`,
      );
    }

    const status = falhas.length > 0
      ? (enviados.length === 0 ? 500 : 200)
      : (naoConfigurados.length > 0 ? 503 : 200);

    await registrarRodadaCron(supabase, "relatorios-agendados-enviar", {
      ok: falhas.length === 0,
      detalhe: {
        enviados: enviados.length,
        falhas: falhas.length,
        nao_configurados: naoConfigurados.length,
      },
    });

    return new Response(
      JSON.stringify({
        success: falhas.length === 0,
        enviados,
        falhas,
        nao_configurados: naoConfigurados,
        total: relatorios.length,
        copias_agrupadas: todos.length - relatorios.length,
      }),
      { status, headers },
    );
  } catch (error) {
    await registrarRodadaCron(supabase, "relatorios-agendados-enviar", {
      ok: false,
      erro: error instanceof Error ? error.message : String(error),
    });
    return erroInterno(req, error, "relatorios-agendados-enviar");
  }
});
