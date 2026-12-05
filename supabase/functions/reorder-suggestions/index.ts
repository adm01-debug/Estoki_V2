import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: products } = await supabase
      .from("products")
      .select(
        "id, name, sku, stock_quantity, reorder_point, reorder_quantity, cost, lead_time_days, suppliers(name)",
      )
      .not("reorder_point", "is", null);
    // O filtro real e o `.filter()` abaixo: PostgREST nao compara duas colunas via `.lte()`.
    const suggestions = (products || [])
      .filter((p) => p.stock_quantity <= p.reorder_point)
      .map((p) => ({
        productId: p.id,
        name: p.name,
        sku: p.sku,
        currentStock: p.stock_quantity,
        reorderPoint: p.reorder_point,
        suggestedQty: p.reorder_quantity || Math.max(p.reorder_point * 2, 10),
        estimatedCost: (p.reorder_quantity || p.reorder_point * 2) * p.cost,
        leadTimeDays: p.lead_time_days,
        supplier: Array.isArray(p.suppliers) ? (p.suppliers[0]?.name ?? null) : null,
      }));
    return new Response(
      JSON.stringify({
        suggestions,
        totalEstimatedCost: suggestions.reduce((sum, s) => sum + s.estimatedCost, 0),
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    return semValidacao(req, {}, mensagemDeErro(error));
  }
});
