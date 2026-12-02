import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { CreatePurchaseOrderSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  // Guarda de PAPEL, nao so de sessao: esta funcao cria pedido de compra com
  // service_role (BYPASSRLS), entao sessao de operador nao basta.
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  try {
    const body = await req.json().catch(() => ({}));
    const v = validateInput(CreatePurchaseOrderSchema, body);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { supplierId, items, expectedDelivery, notes } = v.data;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const orderNumber = `PO-${Date.now()}`;
    const total = items.reduce((sum: number, i: any) => sum + i.quantity * i.unitPrice, 0);
    const { data: order, error } = await supabase
      .from("purchase_orders")
      .insert({
        order_number: orderNumber,
        supplier_id: supplierId,
        items,
        total,
        expected_delivery: expectedDelivery,
        notes,
        status: "draft",
      })
      .select()
      .single();
    if (error) throw error;
    return new Response(JSON.stringify({ order }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    // Era 400 com `error.message` cru: exceção de servidor chegava ao cliente como
    // "você digitou errado" e vazava nome de tabela. `erroInterno` responde 500 do
    // envelope e manda a mensagem real só para o log.
    return erroInterno(req, error, "create-purchase-order");
  }
});
