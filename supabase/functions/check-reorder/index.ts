import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    // F179: esta edge e a fonte do alerta de reposicao consultada pela SimulationPage.
    // Antes ela comparava `stock_quantity`, coluna que o `current_stock` substituiu (e
    // que continua no schema so como legado), e ainda passava um `rpc()` como valor de
    // `.lte()`, que o PostgREST nao aceita: a consulta sempre caia no fallback. Agora a
    // leitura usa `current_stock` e a comparacao com o ponto de reposicao e feita aqui,
    // nunca gravando nada (`reorder_suggestions` fica por conta do cron `reorder-check`).
    const colunas = "id, name, sku, current_stock, reorder_point, reorder_quantity";
    const { data: allProducts, error } = await supabase
      .from("products")
      .select(colunas)
      .gt("reorder_point", 0);
    if (error) throw error;
    const lowStock = (allProducts ?? []).filter(
      (p) => (p.current_stock ?? 0) <= (p.reorder_point ?? 0),
    );
    return new Response(JSON.stringify({ alerts: lowStock.length, products: lowStock }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    return semValidacao(req, {}, mensagemDeErro(error));
  }
});
