import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { InvoiceGenerateSchema, validateInput } from "../_shared/schemas.ts";

interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

interface InvoiceRequest {
  order_id: string;
  customer: { name: string; email: string; document: string; address?: string };
  items: InvoiceItem[];
  due_date?: string;
  notes?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const v = validateInput(InvoiceGenerateSchema, await req.json().catch(() => ({})));
    if (!v.success) {
      return new Response(JSON.stringify(v), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }
    const invoice: InvoiceRequest = v.data;

    const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const subtotal = invoice.items.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.05; // 5% tax example
    const total = subtotal + tax;

    const { data, error } = await supabase
      .from("pagamentos")
      .insert({
        metodo: "transferencia",
        referencia_externa: invoiceNumber,
        valor: total,
        descricao: `Fatura ${invoiceNumber}`,
        pagador_nome: invoice.customer.name,
        pagador_email: invoice.customer.email,
        pagador_documento: invoice.customer.document,
        pedido_id: invoice.order_id,
        vencimento: invoice.due_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: "pendente",
        dados: {
          origem: "fatura",
          numero: invoiceNumber,
          itens: invoice.items,
          subtotal,
          imposto: tax,
          endereco: invoice.customer.address ?? null,
          observacoes: invoice.notes ?? null,
        },
      })
      .select()
      .single();

    if (error) throw error;

    return new Response(
      JSON.stringify({
        success: true,
        invoice: data,
        invoice_number: invoiceNumber,
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      status: 400,
    });
  }
});
