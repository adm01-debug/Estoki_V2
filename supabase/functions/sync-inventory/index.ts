import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Sincronizacao de estoque (alias operacional do `inventory-sync`, liberado para
 * cron e para qualquer sessao). Antes era eco de payload: nada era lido nem
 * gravado. Agora reconcilia `lotes.quantidade_atual` com a soma real em
 * `estoque_posicao` -- sem `aplicar: true` so reporta, com `aplicar: true`
 * corrige -- e registra a rodada em `integration_logs`.
 *
 * Aceita POST (JSON) e GET (equivale a `aplicar: false`).
 */
const Schema = z.object({
  aplicar: z.boolean().optional(),
  limite: z.number().int().min(1).max(10_000).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST" && req.method !== "GET") {
    return metodoNaoPermitido(req, ["GET", "POST", "OPTIONS"]);
  }

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    let aplicar = false;
    let limite = 5000;
    if (req.method === "POST") {
      const texto = await req.text();
      let parsed: { ok: true; data: z.infer<typeof Schema> } | { ok: false; resposta: Response };
      if (texto.trim()) {
        parsed = await corpoValidado(
          new Request(req.url, { method: "POST", headers: req.headers, body: texto }),
          Schema,
        );
      } else {
        parsed = { ok: true, data: {} };
      }
      if (!parsed.ok) return parsed.resposta;
      aplicar = Boolean(parsed.data.aplicar);
      limite = parsed.data.limite ?? 5000;
    } else {
      const q = new URL(req.url).searchParams;
      aplicar = q.get("aplicar") === "true";
      const l = Number(q.get("limite"));
      if (Number.isFinite(l) && l >= 1) limite = Math.min(Math.trunc(l), 10_000);
    }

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

    const divergencias: Array<{
      lote_id: string;
      numero_lote: string | null;
      quantidade_atual: number;
      quantidade_real: number;
      diferenca: number;
    }> = [];
    for (const lote of (lotes ??
      []) as Array<{ id: string; numero_lote: string | null; quantidade_atual: number | null }>) {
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
    }

    // Toda rodada fica registrada, com ou sem gravacao: e o que o cron/suporte consulta.
    const { error: erroLog } = await supabase.from("integration_logs").insert({
      integration: "sync-inventory",
      action: aplicar ? "apply" : "check",
      request: { aplicar, limite },
      response: { divergencias: divergencias.length, corrigidos },
      status: "success",
    });
    if (erroLog) console.error("[sync-inventory] falha ao registrar rodada:", erroLog);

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
    return erroInterno(req, error, "sync-inventory");
  }
});
