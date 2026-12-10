import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { semValidacao } from "../_shared/envelope.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const recusaSemSessao = await exigirSessaoOuCron(req);
  if (recusaSemSessao) return recusaSemSessao;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  let resumoLog: Record<string, unknown> = {};
  let erroLog: string | undefined;

  try {

    // Buscar produtos abaixo do ponto de reposição
    const { data: suppliers, error: erroSuppliers } = await supabase
      .from("suppliers")
      .select("id, name, email, lead_time_days");
    if (erroSuppliers) throw erroSuppliers;
    type Fornecedor = {
      id: string;
      name: string;
      email: string | null;
      lead_time_days: number | null;
    };
    const supplierMap = (suppliers || []).reduce<Record<string, Fornecedor>>((m, s) => {
      m[s.id] = s as Fornecedor;
      return m;
    }, {});

    // Teto de seguranca: sem ele a funcao carregava o catalogo inteiro numa unica resposta.
    const { data: products, error: erroProducts } = await supabase
      .from("products")
      .select("*")
      .limit(500);
    if (erroProducts) throw erroProducts;

    const belowReorder = (products || []).filter(
      (p) => (p.reorder_point ?? 0) > 0 && (p.current_stock ?? 0) <= (p.reorder_point ?? 0),
    );

    // Sem safety_stock/avg_daily_sales reais configurados, nao ha como calcular a
    // quantidade sugerida sem inventar valor magico — o produto fica fora da sugestao.
    const suggestions = belowReorder.flatMap((p) => {
      const safetyStock = p.safety_stock;
      const avgDailySales = p.avg_daily_sales;
      if (!safetyStock || !avgDailySales) return [];

      const supplier = supplierMap[p.supplier_id];
      const leadTime = supplier?.lead_time_days || 7;
      const suggestedQty = Math.ceil(avgDailySales * leadTime + safetyStock - p.current_stock);

      return [
        {
          product_id: p.id,
          product_name: p.name,
          sku: p.sku,
          // F006 (etapa 4): tenant do PRODUTO, nao um default unico para todas as
          // sugestoes. Produto sem tenant_id fica fora (ver filtro abaixo) em vez de
          // herdar o tenant padrao e aparecer na unidade errada.
          tenant_id: p.tenant_id ?? null,
          current_stock: p.current_stock,
          reorder_point: p.reorder_point,
          suggested_quantity: Math.max(suggestedQty, p.min_order_qty || 1),
          supplier_id: supplier?.id,
          supplier_name: supplier?.name,
          estimated_delivery: new Date(Date.now() + leadTime * 86400000)
            .toISOString()
            .split("T")[0],
        },
      ];
    });

    const comTenant = suggestions.filter((s) => s.tenant_id != null);

    // Salvar sugestões
    if (comTenant.length > 0) {
      // F051: supabase-js devolve { error } em vez de lancar; sem esta checagem a
      // funcao respondia success:true com sugestoes que nunca foram gravadas.
      const { error: erroUpsert } = await supabase.from("reorder_suggestions").upsert(
        comTenant.map((s) => ({
          ...s,
          status: "pending",
          created_at: new Date().toISOString(),
        })),
        // Chave por tenant (etapa 219). REDEPLOY SO DEPOIS do apply de
        // supabase/migrations/20261202146000_WMS9_unique_por_tenant_en.sql, que troca
        // uq_reorder_product por uq_reorder_tenant_product: antes disso o upsert nao acha a chave.
        { onConflict: "tenant_id,product_id" },
      );
      if (erroUpsert) throw erroUpsert;
    }

    resumoLog = { produtos_abaixo_ponto: belowReorder.length, sugestoes_gravadas: comTenant.length };

    return new Response(
      JSON.stringify({
        success: true,
        suggestions: comTenant,
        sem_tenant: suggestions.length - comTenant.length,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    erroLog = error instanceof Error ? error.message : String(error);
    return semValidacao(req, {}, erroLog);
  } finally {
    // Etapa 156: cron HTTP sob service_role, sem JWT — tenant_id da rodada fica NULL
    // (ver supabase/migrations/20261210090000). Best-effort: log nao pode quebrar o cron.
    try {
      await supabase.from("integration_logs").insert({
        integration: "reorder-check",
        action: "run",
        request: { action: "run" },
        response: erroLog ? { ok: false, error: erroLog } : { ok: true, ...resumoLog },
        status: erroLog ? "error" : "success",
      });
    } catch {
      // intencional: log é best-effort
    }
  }
});
