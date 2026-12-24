// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders } from "../_shared/cors.ts";
import {
  AnalyticsEventSchema,
  type AnalyticsLote,
  AnalyticsLoteSchema,
  validateInput,
} from "../_shared/schemas.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";
import { withLogging } from "../_shared/logger.ts";

/**
 * F218: o front (`src/config/analytics.ts`) sempre enviou um LOTE de eventos no
 * formato `{ category, action, label, value, metadata, timestamp, userId,
 * sessionId }` para `/api/analytics/events` — endpoint que nunca existiu em
 * lugar nenhum. O resultado era `analytics` morto: só GA4 recebia, e apenas se
 * `VITE_GA_TRACKING_ID` estivesse configurado.
 *
 * Agora a mesma function aceita os dois formatos: o evento único de sempre e o
 * lote do front. O lote é gravado em um insert só, sem round-trip por evento.
 */
const MAX_EVENTOS_POR_LOTE = 100;

type AnalyticsEventDoFront = AnalyticsLote["events"][number];

interface AnalyticsEventoUnico {
  event: string;
  properties?: Record<string, unknown>;
  user_id?: string;
  session_id?: string;
}

interface LinhaEvento {
  event: string;
  properties: Record<string, unknown>;
  user_id: string | null;
  session_id: string | null;
  timestamp: string;
  user_agent: string | null;
}

/** Converte o evento do front no formato da tabela `analytics_events`. */
function doFrontParaLinha(ev: AnalyticsEventDoFront, userAgent: string | null): LinhaEvento {
  return {
    event: `${ev.category}:${ev.action}`.slice(0, 200),
    properties: {
      category: ev.category,
      action: ev.action,
      ...(ev.label !== undefined ? { label: ev.label } : {}),
      ...(ev.value !== undefined ? { value: ev.value } : {}),
      ...(ev.metadata ?? {}),
    },
    user_id: ev.userId ?? null,
    session_id: ev.sessionId ?? null,
    // `timestamp` inválido não pode derrubar o lote: cai para "agora".
    timestamp: Number.isNaN(Date.parse(ev.timestamp)) ? new Date().toISOString() : ev.timestamp,
    user_agent: userAgent,
  };
}

Deno.serve(
  withLogging("analytics", async (req, log) => {
    if (req.method === "OPTIONS") {
      return new Response("ok", { headers: getCorsHeaders(req) });
    }
    const recusaSemSessao = await exigirSessao(req);
    if (recusaSemSessao) return recusaSemSessao;

    try {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      );

      const raw = await req.json().catch(() => ({}));
      const userAgent = req.headers.get("user-agent");
      const eventoUnico = validateInput<AnalyticsEventoUnico>(AnalyticsEventSchema, raw);

      if (eventoUnico.success) {
        const { event, properties, user_id, session_id } = eventoUnico.data;
        const { error } = await supabase.from("analytics_events").insert({
          event,
          properties,
          user_id,
          session_id,
          timestamp: new Date().toISOString(),
          user_agent: userAgent,
        });
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, gravados: 1 }), {
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });
      }

      const lote = validateInput<AnalyticsLote>(AnalyticsLoteSchema, raw);
      if (!lote.success) return semValidacao(req, lote.details ?? {}, "Dados invalidos");

      const linhas = lote.data.events
        .slice(0, MAX_EVENTOS_POR_LOTE)
        .map((ev) => doFrontParaLinha(ev, userAgent));

      if (linhas.length > 0) {
        const { error } = await supabase.from("analytics_events").insert(linhas);
        if (error) throw error;
      }

      log.info("lote de analytics gravado", { gravados: linhas.length });
      return new Response(JSON.stringify({ success: true, gravados: linhas.length }), {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    } catch (error: unknown) {
      log.error("falha ao gravar analytics", {
        erro: error instanceof Error ? error.message : String(error),
      });
      return new Response(JSON.stringify({ error: mensagemDeErro(error) }), {
        status: 500,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }
  }),
);
