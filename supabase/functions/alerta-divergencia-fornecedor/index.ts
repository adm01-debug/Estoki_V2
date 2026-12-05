import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { erroInterno } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

interface DivergenciaFornecedor {
  fornecedor: string;
  totalLotes: number;
  lotesComDivergencia: number;
  taxaDivergencia: number;
  ultimaDivergencia: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("Iniciando análise de divergências por fornecedor...");

    // Buscar todos os lotes dos últimos 30 dias
    const dataLimite = new Date();
    dataLimite.setDate(dataLimite.getDate() - 30);

    const { data: lotes, error: lotesError } = await supabase
      .from("lotes")
      .select("id, fornecedor, status, quantidade_pedida, quantidade_atual, created_at")
      .gte("created_at", dataLimite.toISOString())
      .not("fornecedor", "is", null);

    if (lotesError) {
      console.error("Erro ao buscar lotes:", lotesError);
      throw lotesError;
    }

    console.log(`Encontrados ${lotes?.length || 0} lotes para análise`);

    // Agrupar por fornecedor e calcular métricas
    const fornecedorMetricas: Record<string, DivergenciaFornecedor> = {};

    for (const lote of lotes || []) {
      const fornecedor = lote.fornecedor || "Desconhecido";

      if (!fornecedorMetricas[fornecedor]) {
        fornecedorMetricas[fornecedor] = {
          fornecedor,
          totalLotes: 0,
          lotesComDivergencia: 0,
          taxaDivergencia: 0,
          ultimaDivergencia: "",
        };
      }

      fornecedorMetricas[fornecedor].totalLotes++;

      // Verificar se há divergência
      const temDivergencia = lote.status === "divergencia" ||
        (lote.quantidade_pedida && lote.quantidade_atual !== lote.quantidade_pedida);

      if (temDivergencia) {
        fornecedorMetricas[fornecedor].lotesComDivergencia++;

        if (
          !fornecedorMetricas[fornecedor].ultimaDivergencia ||
          lote.created_at > fornecedorMetricas[fornecedor].ultimaDivergencia
        ) {
          fornecedorMetricas[fornecedor].ultimaDivergencia = lote.created_at;
        }
      }
    }

    // Calcular taxa de divergência e identificar fornecedores problemáticos
    const fornecedoresCriticos: DivergenciaFornecedor[] = [];
    const THRESHOLD_TAXA_DIVERGENCIA = 0.15; // 15% de divergência
    const MIN_LOTES_PARA_ALERTA = 3; // Mínimo de lotes para gerar alerta

    for (const fornecedor in fornecedorMetricas) {
      const metricas = fornecedorMetricas[fornecedor];
      metricas.taxaDivergencia = metricas.totalLotes > 0
        ? metricas.lotesComDivergencia / metricas.totalLotes
        : 0;

      if (
        metricas.taxaDivergencia >= THRESHOLD_TAXA_DIVERGENCIA &&
        metricas.totalLotes >= MIN_LOTES_PARA_ALERTA
      ) {
        fornecedoresCriticos.push(metricas);
      }
    }

    console.log(`Fornecedores críticos identificados: ${fornecedoresCriticos.length}`);

    // Criar alertas para fornecedores críticos
    const alertasCriados: string[] = [];

    for (const fornecedor of fornecedoresCriticos) {
      // Verificar se já existe alerta ativo para este fornecedor
      const { data: alertaExistente } = await supabase
        .from("alertas_historico")
        .select("id")
        .eq("tipo", "divergencia_inventario")
        .eq("status", "ativo")
        .ilike("titulo", `%${fornecedor.fornecedor}%`)
        .maybeSingle();

      if (!alertaExistente) {
        const taxaPercentual = (fornecedor.taxaDivergencia * 100).toFixed(1);

        const { error: alertaError } = await supabase.from("alertas_historico").insert({
          tipo: "divergencia_inventario",
          severidade: fornecedor.taxaDivergencia >= 0.3 ? "critico" : "aviso",
          titulo: `Alta taxa de divergência: ${fornecedor.fornecedor}`,
          mensagem:
            `O fornecedor ${fornecedor.fornecedor} apresenta taxa de divergência de ${taxaPercentual}% nos últimos 30 dias (${fornecedor.lotesComDivergencia}/${fornecedor.totalLotes} lotes).`,
          status: "ativo",
          dados_contexto: {
            fornecedor: fornecedor.fornecedor,
            totalLotes: fornecedor.totalLotes,
            lotesComDivergencia: fornecedor.lotesComDivergencia,
            taxaDivergencia: fornecedor.taxaDivergencia,
            ultimaDivergencia: fornecedor.ultimaDivergencia,
          },
        });

        if (alertaError) {
          console.error(`Erro ao criar alerta para ${fornecedor.fornecedor}:`, alertaError);
        } else {
          alertasCriados.push(fornecedor.fornecedor);
          console.log(`Alerta criado para fornecedor: ${fornecedor.fornecedor}`);
        }
      }
    }

    // Criar notificações para os alertas
    for (const fornecedorNome of alertasCriados) {
      const fornecedor = fornecedoresCriticos.find((f) => f.fornecedor === fornecedorNome);
      if (!fornecedor) continue;

      const taxaPercentual = (fornecedor.taxaDivergencia * 100).toFixed(1);

      await supabase.from("notificacoes").insert({
        tipo: "alerta_fornecedor",
        titulo: "⚠️ Alerta de Fornecedor",
        mensagem:
          `${fornecedor.fornecedor} tem ${taxaPercentual}% de divergência nos últimos 30 dias`,
        referencia_tipo: "fornecedor",
      });
    }

    // Envia o alerta por e-mail para o fornecedor (suppliers.email). Sem isso a UI dizia
    // "Alerta enviado" e nenhum fornecedor era avisado.
    const emailsEnviados: string[] = [];
    const falhasEmail: Array<{ fornecedor: string; motivo: string }> = [];
    const resendKey = Deno.env.get("RESEND_API_KEY");

    for (const fornecedor of fornecedoresCriticos) {
      const { data: cadastro } = await supabase
        .from("suppliers")
        .select("email")
        .eq("name", fornecedor.fornecedor)
        .maybeSingle();

      const email = (cadastro?.email || "").trim();
      if (!email) {
        falhasEmail.push({
          fornecedor: fornecedor.fornecedor,
          motivo: "fornecedor sem e-mail cadastrado",
        });
        continue;
      }
      if (!resendKey) {
        falhasEmail.push({ fornecedor: fornecedor.fornecedor, motivo: "RESEND_API_KEY ausente" });
        continue;
      }

      const taxaPercentual = (fornecedor.taxaDivergencia * 100).toFixed(1);
      try {
        const resp = await fetchExterno(
          `${supabaseUrl}/functions/v1/send-email-alert`,
          {
            servico: "send-email-alert",
            timeoutMs: 15000,
            falharEmErroHttp: false,
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${supabaseKey}` },
            body: JSON.stringify({
              to: email,
              subject: `[ESTOKI] Divergências de recebimento - ${fornecedor.fornecedor}`,
              tipo: "divergencia_fornecedor",
              html:
                `<h2>Divergência de recebimento</h2><p>O fornecedor <strong>${fornecedor.fornecedor}</strong> apresenta taxa de divergência de ${taxaPercentual}% nos últimos 30 dias (${fornecedor.lotesComDivergencia}/${fornecedor.totalLotes} lotes).</p>`,
            }),
          },
        );
        if (!resp.ok) {
          falhasEmail.push({
            fornecedor: fornecedor.fornecedor,
            motivo: `send-email-alert ${resp.status}`,
          });
        } else {
          emailsEnviados.push(fornecedor.fornecedor);
        }
      } catch (err) {
        falhasEmail.push({
          fornecedor: fornecedor.fornecedor,
          motivo: err instanceof Error ? err.message : String(err),
        });
      }
    }

    const response = {
      success: true,
      analisados: lotes?.length || 0,
      fornecedoresAnalisados: Object.keys(fornecedorMetricas).length,
      fornecedoresCriticos: fornecedoresCriticos.length,
      alertasCriados: alertasCriados.length,
      emailsEnviados,
      falhasEmail,
      detalhes: fornecedoresCriticos,
    };

    console.log("Análise concluída:", response);

    return new Response(JSON.stringify(response), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: unknown) {
    console.error("Erro na função alerta-divergencia-fornecedor:", error);
    return erroInterno(req, error, "alerta-divergencia-fornecedor");
  }
});
