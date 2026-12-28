// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  alertasDeQualidade,
  JANELA_PADRAO_DIAS,
  medirPorTenant,
  TAXA_MINIMA_PADRAO,
  type TriagemParaQualidade,
} from "../_shared/qualidade-triagem.ts";
import { AlertQualitySchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";

/**
 * Alerta de qualidade da triagem.
 *
 * Antes so validava o corpo e devolvia o proprio corpo com `success: true`: nunca lia nem
 * gravava nada, entao nenhum alerta de qualidade chegava a tela de alertas. Agora mede a taxa
 * de reprovacao das triagens concluidas do periodo e grava em `alertas_historico`, a tabela
 * que a tela le. A conta fica em `_shared/qualidade-triagem.ts` (testada sem rede).
 */

const TAMANHO_LOTE = 500;

/** Triagens concluidas no periodo, paginando e filtrando por tenant quando ha sessao. */
async function triagensConcluidas(
  // deno-lint-ignore no-explicit-any
  supabase: any,
  desde: string,
  tenantId: string | null,
): Promise<TriagemParaQualidade[]> {
  const todas: TriagemParaQualidade[] = [];
  let inicio = 0;
  for (;;) {
    let consulta = supabase
      .from("eventos_triagem")
      .select("tenant_id, quantidade_aprovada, quantidade_reprovada")
      .not("data_fim", "is", null)
      .gte("data_fim", desde)
      // Triagem orfa nasceria com tenant_id nulo e ficaria invisivel (RLS `tenant_isolation`).
      .not("tenant_id", "is", null)
      .range(inicio, inicio + TAMANHO_LOTE - 1);
    // service_role ignora RLS: sessao de usuario so mede o proprio tenant.
    if (tenantId) consulta = consulta.eq("tenant_id", tenantId);
    const { data, error } = await consulta;
    if (error) throw error;
    const linhas = (data ?? []) as TriagemParaQualidade[];
    todas.push(...linhas);
    if (linhas.length < TAMANHO_LOTE) break;
    inicio += TAMANHO_LOTE;
  }
  return todas;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // Grava em alertas_historico (RLS: so admin/supervisor). Cron e service role passam.
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;

  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput(AlertQualitySchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    // `AlertQualitySchema` e `passthrough()`, entao o tipo inferido e frouxo: coage aqui.
    const taxaMinima =
      typeof v.data.taxa_minima === "number" ? v.data.taxa_minima : TAXA_MINIMA_PADRAO;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const desde = new Date(Date.now() - JANELA_PADRAO_DIAS * 86_400_000).toISOString();
    const triagens = await triagensConcluidas(supabase, desde, aut.tenantId);
    const medidos = medirPorTenant(triagens);
    const alertas = alertasDeQualidade(medidos, taxaMinima, JANELA_PADRAO_DIAS);

    let criados = 0;
    for (const alerta of alertas) {
      // Um alerta aberto por tenant: reexecutar nao enche a tela de repeticao.
      const { data: existente } = await supabase
        .from("alertas_historico")
        .select("id")
        .eq("tipo", "gargalo_triagem")
        .eq("status", "ativo")
        .eq("tenant_id", alerta.tenant_id)
        .maybeSingle();
      if (existente) continue;

      const { error } = await supabase.from("alertas_historico").insert({
        tenant_id: alerta.tenant_id,
        tipo: "gargalo_triagem",
        severidade: alerta.severidade,
        titulo: alerta.titulo,
        mensagem: alerta.mensagem,
        status: "ativo",
        dados_contexto: alerta.dados_contexto,
      });
      if (error) throw error;
      criados += 1;
    }

    return new Response(
      JSON.stringify({
        success: true,
        function: "alert-quality",
        tenants_medidos: medidos.length,
        alertas_criados: criados,
        medidos: medidos.map((m) => ({
          tenant_id: m.tenant_id,
          taxa: m.taxa,
          avaliado: m.avaliado,
          triagens: m.triagens,
        })),
        taxa_minima: taxaMinima,
        janela_dias: JANELA_PADRAO_DIAS,
        timestamp: new Date().toISOString(),
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "alert-quality");
  }
});
