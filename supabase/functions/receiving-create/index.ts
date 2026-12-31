// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, mensagemDeErro, naoEncontrado } from "../_shared/envelope.ts";
import { escopoDeTenant } from "../_shared/escopo-tenant.ts";
import { ReceivingCreateSchema } from "../_shared/schemas.ts";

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

    const parsed = await corpoValidado(req, ReceivingCreateSchema);
    if (!parsed.ok) return parsed.resposta;
    const { purchase_order_id, supplier_id, expected_date, items, notes } = parsed.data;

    // service_role ignora RLS e nao tem tenant de sessao: o recebimento nasce no tenant do
    // fornecedor, que precisa ser o de quem pede.
    const escopo = await escopoDeTenant(req);
    if (escopo instanceof Response) return escopo;
    let buscaFornecedor = supabase.from("suppliers").select("id, tenant_id").eq("id", supplier_id);
    if (escopo) buscaFornecedor = buscaFornecedor.eq("tenant_id", escopo);
    const { data: fornecedor, error: erroFornecedor } = await buscaFornecedor.maybeSingle();
    if (erroFornecedor) throw erroFornecedor;
    if (!fornecedor) return naoEncontrado(req, "Fornecedor não encontrado");
    const tenant_id = fornecedor.tenant_id as string;

    // Gerar número do recebimento
    const receiptNumber = `REC-${Date.now()}-${
      Math.random().toString(36).substr(2, 6).toUpperCase()
    }`;

    // `receivings` nao tem fornecedor, armazem, previsao nem observacao, e o numero e
    // `receiving_number`: gravar os nomes antigos falhava em toda chamada. O que nao tem
    // coluna fica na trilha de auditoria.
    const { data: receiving, error: receivingError } = await supabase
      .from("receivings")
      .insert({
        tenant_id,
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
      tenant_id,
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
    const { error: erroTrilha } = await supabase.from("audit_log").insert({
      tenant_id,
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
    if (erroTrilha) console.error("[receiving-create] trilha de auditoria nao gravada", erroTrilha);

    return new Response(
      JSON.stringify({ success: true, receiving, receiving_number: receiptNumber }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    return erroInterno(req, mensagemDeErro(error), "receiving-create");
  }
});
