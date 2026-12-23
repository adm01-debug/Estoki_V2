// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
<<<<<<< HEAD
import { corpoValidado, erroInterno, mensagemDeErro } from "../_shared/envelope.ts";

/**
 * O corpo vinha de `await req.json()` com asserção de tipo e só se checava presença:
 * `expected_quantity` aceitava negativo, `supplier_id` aceitava qualquer string e a
 * recusa saía como 400 solto, fora do envelope (que responde 422). `GenericPayloadSchema`
 * e `validateInput` estavam importados e nunca eram chamados.
 */
const CreateReceivingSchema = z.object({
  purchase_order_id: z.string().uuid().optional(),
  supplier_id: z.string().uuid(),
  warehouse_id: z.string().uuid(),
  expected_date: z.string().min(1).max(40),
  items: z
    .array(
      z.object({
        product_id: z.string().uuid(),
        expected_quantity: z.number().positive(),
        unit_cost: z.number().nonnegative().optional(),
        lot_number: z.string().max(80).optional(),
        expiration_date: z.string().max(40).optional(),
      }),
    )
    .min(1),
  notes: z.string().max(2000).optional(),
});
=======
import { ReceivingCreateSchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno, mensagemDeErro } from "../_shared/envelope.ts";
>>>>>>> origin/copilot/fix-sap-update-stock-261223

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

<<<<<<< HEAD
    const parsed = await corpoValidado(req, CreateReceivingSchema);
    if (!parsed.ok) return parsed.resposta;
    const { purchase_order_id, supplier_id, warehouse_id, expected_date, items, notes } =
      parsed.data;
=======
    // F181: antes validava com `GenericPayloadSchema` ("e um objeto") e lia `warehouse_id`
    // e `unit_cost`, que NAO existem em `receivings`/`receiving_items` (baseline: receivings
    // tem receiving_number/purchase_order_id/status/items/received_by/confirmed_by/
    // confirmed_at; supplier_id/warehouse_id/expected_date/receipt_number nunca existiram).
    // O insert falhava sempre com "column does not exist" e o 400 nunca disparava.
    const parsed = await corpoValidado(req, ReceivingCreateSchema);
    if (!parsed.ok) return parsed.resposta;
    const { purchase_order_id, supplier_id, expected_date, items, notes } = parsed.data;
>>>>>>> origin/copilot/fix-sap-update-stock-261223

    // Gerar número do recebimento
    const receiptNumber = `REC-${Date.now()}-${
      Math.random().toString(36).substr(2, 6).toUpperCase()
    }`;

    // Criar recebimento
    const { data: receiving, error: receivingError } = await supabase
      .from("receivings")
      .insert({
        receiving_number: receiptNumber,
        purchase_order_id,
        status: "pending",
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (receivingError) throw receivingError;

    // Criar itens do recebimento
    const receivingItems = items.map((item) => ({
      receiving_id: receiving.id,
      product_id: item.product_id,
      expected_quantity: item.expected_quantity,
      received_quantity: 0,
      lot_number: item.lot_number,
      expiration_date: item.expiration_date,
      status: "pending",
    }));

    const { error: itemsError } = await supabase.from("receiving_items").insert(receivingItems);

    if (itemsError) throw itemsError;

    // Log de auditoria
    await supabase.from("audit_log").insert({
      action: "receiving_created",
      entity_type: "receiving",
      entity_id: receiving.id,
      metadata: {
        receiving_number: receiptNumber,
        supplier_id,
        expected_date,
        items_count: items.length,
        notes: notes ?? null,
      },
    });

    return new Response(
      JSON.stringify({ success: true, receiving, receiving_number: receiptNumber }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    return erroInterno(req, mensagemDeErro(error), "receiving-create");
  }
});
