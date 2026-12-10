import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { semValidacao } from "../_shared/envelope.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const recusaSemSessao = await exigirSessaoOuCron(req);
  if (recusaSemSessao) return recusaSemSessao;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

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

    // Salvar sugestões
    if (suggestions.length > 0) {
      // O cron roda com service_role, sem JWT: o DEFAULT `effective_tenant_id()` da
      // coluna volta NULL, e com tenant_id NULL o `onConflict: tenant_id,product_id`
      // nunca casa a linha existente. Resultado medido: toda execucao criava uma
      // sugestao `pending` nova e sem tenant para o mesmo produto, duplicando a que
      // ja estava decidida e ficando fora de qualquer policy por tenant.
      // Com um tenant unico, o alvo e o tenant padrao. Multi-tenant de verdade exige
      // varrer `tenants` e gerar sugestao por tenant — ainda nao feito.
      const { data: tenantPadrao, error: erroTenant } = await supabase.rpc("default_tenant_id");
      if (erroTenant) throw erroTenant;
      if (!tenantPadrao) throw new Error("Nenhum tenant padrão configurado para gravar as sugestões");
      // F051: supabase-js devolve { error } em vez de lancar; sem esta checagem a
      // funcao respondia success:true com sugestoes que nunca foram gravadas.
      const { error: erroUpsert } = await supabase.from("reorder_suggestions").upsert(
        suggestions.map((s) => ({
          ...s,
          tenant_id: tenantPadrao,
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

    return new Response(JSON.stringify({ success: true, suggestions }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    return semValidacao(req, {}, error instanceof Error ? error.message : String(error));
  }
});
