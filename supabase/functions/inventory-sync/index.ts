import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Reconcilia `lotes.quantidade_atual` com a soma real em `estoque_posicao`.
 * Sem `aplicar: true` só reporta as divergências; com `aplicar: true` corrige
 * e registra em `integration_logs`.
 */
const Schema = z.object({
  aplicar: z.boolean().optional(),
  limite: z.number().int().min(1).max(10_000).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const aplicar = Boolean(parsed.data.aplicar);
    const limite = parsed.data.limite ?? 5000;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const { data: lotes, error: erroLotes } = await supabase
      .from("lotes")
      .select("id, numero_lote, produto_id, quantidade_atual")
      .order("id", { ascending: true })
      .limit(limite);
    if (erroLotes) throw erroLotes;

    const { data: saldos, error: erroSaldos } = await supabase
      .from("estoque_posicao")
      .select("lote_id, quantidade")
      .not("lote_id", "is", null)
      .limit(50_000);
    if (erroSaldos) throw erroSaldos;

    const somaPorLote = new Map<string, number>();
    for (const s of (saldos ?? []) as Array<{ lote_id: string | null; quantidade: number | null }>) {
      if (!s.lote_id) continue;
      somaPorLote.set(s.lote_id, (somaPorLote.get(s.lote_id) ?? 0) + Number(s.quantidade ?? 0));
    }

    const divergencias: Array<{ lote_id: string; numero_lote: string | null; quantidade_atual: number; quantidade_real: number; diferenca: number }> = [];
    for (const lote of (lotes ?? []) as Array<{ id: string; numero_lote: string | null; quantidade_atual: number | null }>) {
      const real = somaPorLote.get(lote.id);
      if (real === undefined) continue;
      const atual = Number(lote.quantidade_atual ?? 0);
      if (real !== atual) {
        divergencias.push({
          lote_id: lote.id,
          numero_lote: lote.numero_lote,
          quantidade_atual: atual,
          quantidade_real: real,
          diferenca: real - atual,
        });
      }
    }

    let corrigidos = 0;
    if (aplicar) {
      const agora = new Date().toISOString();
      for (const d of divergencias) {
        const { error } = await supabase
          .from("lotes")
          .update({ quantidade_atual: d.quantidade_real, updated_at: agora })
          .eq("id", d.lote_id);
        if (error) throw error;
        corrigidos++;
      }
      await supabase.from("integration_logs").insert({
        integration: "inventory-sync",
        action: aplicar ? "apply" : "check",
        request: { aplicar, limite },
        response: { divergencias: divergencias.length, corrigidos },
        status: "success",
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        aplicar,
        lotes_avaliados: (lotes ?? []).length,
        divergencias: divergencias.length,
        corrigidos,
        detalhes: divergencias.slice(0, 200),
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "inventory-sync");
  }
});
