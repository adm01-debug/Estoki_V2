// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { exigirSessao } from "../_shared/auth.ts";

/** Janela em dias; mesmo default de `get_dashboard_metrics`. */
const DashboardStatsSchema = z.object({
  dias: z.coerce.number().int().min(1).max(365).default(30),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, DashboardStatsSchema);
    if (!parsed.ok) return parsed.resposta;

    // A RPC valida `has_role(auth.uid(), 'admin')`; com service_role `auth.uid()` e nulo e ela
    // recusava ate admin. O client leva o JWT de quem chamou, para a RPC decidir por ele.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
    );

    const { data, error } = await supabase.rpc("get_dashboard_metrics", {
      _dias: parsed.data.dias,
    });

    // A RPC exige admin; a recusa dela e erro de negocio, nao falha interna.
    if (error) {
      if (/restrito a administradores/i.test(error.message)) {
        return erro(req, 403, "VALIDATION_ERROR", "Acesso restrito a administradores");
      }
      throw error;
    }

    const metricas = (data ?? {}) as Record<string, unknown>;

    return new Response(
      JSON.stringify({
        success: true,
        function: "dashboard-stats",
        dias: parsed.data.dias,
        audit: metricas.audit ?? [],
        alertas: metricas.alertas ?? [],
        notificacoes: metricas.notificacoes ?? [],
        generated_at: metricas.generated_at ?? new Date().toISOString(),
        timestamp: new Date().toISOString(),
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "dashboard-stats");
  }
});
