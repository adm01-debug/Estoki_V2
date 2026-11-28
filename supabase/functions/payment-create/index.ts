import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { PaymentCreateSchema, validateInput } from "../_shared/schemas.ts";

interface PaymentRequest {
  amount: number;
  currency?: string;
  method: "pix" | "boleto" | "credit_card";
  customer: { name: string; email: string; document: string };
  description?: string;
  metadata?: Record<string, any>;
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

    const v = validateInput(PaymentCreateSchema, await req.json().catch(() => ({})));
    if (!v.success) {
      return new Response(JSON.stringify(v), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }
    const payment: PaymentRequest = v.data;

    // Gerar ID único do pagamento
    const paymentId = crypto.randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 3);

    // Salvar no banco (tabela unica de cobrancas: `pagamentos`).
    const { data, error } = await supabase
      .from("pagamentos")
      .insert({
        id: paymentId,
        metodo: payment.method === "credit_card" ? "cartao" : payment.method,
        valor: payment.amount,
        status: "pendente",
        pagador_nome: payment.customer.name,
        pagador_email: payment.customer.email,
        pagador_documento: payment.customer.document,
        descricao: payment.description ?? null,
        vencimento: expiresAt.toISOString(),
        pedido_id: (payment.metadata?.order_id as string | undefined) ?? null,
        dados: { moeda: payment.currency || "BRL", ...(payment.metadata ?? {}) },
      })
      .select()
      .single();

    if (error) throw error;

    // Gerar dados do método de pagamento
    let paymentData: any = { payment_id: paymentId };

    if (payment.method === "pix") {
      paymentData.pix_key = `00020126580014br.gov.bcb.pix0136${paymentId}`;
      paymentData.qr_code = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${paymentData.pix_key}`;
    } else if (payment.method === "boleto") {
      paymentData.barcode = `23793.38128 60000.000003 ${paymentId.substring(0, 5)} 1 ${Math.floor(payment.amount * 100)}`;
      paymentData.due_date = expiresAt.toISOString().split("T")[0];
    }

    return new Response(
      JSON.stringify({
        success: true,
        payment: data,
        payment_data: paymentData,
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
