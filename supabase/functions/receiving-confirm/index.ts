// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao, usuarioDaSessao, veioDoCron, veioDoInterno } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { entregaCompleta, type ItemRecebido } from "../_shared/entrega-compra.ts";
import { corpoValidado, erroInterno, semSessao } from "../_shared/envelope.ts";

/**
 * O corpo chegava por `await req.json()` com asserção de tipo: `received_quantity` aceitava
 * negativo e `item_id` aceitava qualquer string. `GenericPayloadSchema`/`validateInput`
 * estavam importados e nunca eram chamados — validação que existia só na aparência.
 */
const ConfirmReceivingSchema = z.object({
  receiving_id: z.string().uuid(),
  items: z
    .array(
      z.object({
        item_id: z.string().uuid(),
        received_quantity: z.number().nonnegative(),
        lot_number: z.string().max(80).optional(),
        expiration_date: z.string().max(40).optional(),
        quality_status: z.enum(["approved", "rejected", "pending_inspection"]).optional(),
        notes: z.string().max(2000).optional(),
      }),
    )
    .min(1),
});

/**
 * Marca a ordem de compra como `received` quando tudo dela chegou. O recebimento já está gravado
 * neste ponto: falha aqui vai para o log e para a resposta, sem desfazer a conferência.
 */
async function fecharCompra(
  // deno-lint-ignore no-explicit-any
  supabase: SupabaseClient<any, any, any>,
  compraId: string | null,
  tenantId: string,
): Promise<boolean> {
  if (!compraId) return false;
  try {
    const { data: compra, error: erroCompra } = await supabase
      .from("purchase_orders")
      .select("items")
      .eq("id", compraId)
      .eq("tenant_id", tenantId)
      .in("status", ["sent", "pending"])
      .maybeSingle();
    if (erroCompra) throw erroCompra;
    if (!compra) return false;

    const { data: recebidos, error: erroRecebidos } = await supabase
      .from("receiving_items")
      .select("product_id, received_quantity, produtos(sku), receivings!inner(purchase_order_id)")
      .eq("receivings.purchase_order_id", compraId)
      .eq("status", "received")
      .returns<ItemRecebido[]>();
    if (erroRecebidos) throw erroRecebidos;
    if (!entregaCompleta(compra.items, recebidos ?? [])) return false;

    const { data: fechadas, error: erroFechar } = await supabase
      .from("purchase_orders")
      .update({ status: "received", updated_at: new Date().toISOString() })
      .eq("id", compraId)
      .eq("tenant_id", tenantId)
      .in("status", ["sent", "pending"])
      .select("id");
    if (erroFechar) throw erroFechar;
    return (fechadas ?? []).length > 0;
  } catch (e) {
    const motivo = e instanceof Error ? e.message : JSON.stringify(e);
    console.error(`[receiving-confirm] compra ${compraId} nao foi fechada: ${motivo}`);
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const parsed = await corpoValidado(req, ConfirmReceivingSchema);
    if (!parsed.ok) return parsed.resposta;
    const { receiving_id, items } = parsed.data;

    // `confirmed_by` vinha do corpo: quem confirmava podia assinar a conferência e a
    // trilha de auditoria com o id de outra pessoa. Agora sai da sessão.
    const interno = veioDoInterno(req) || veioDoCron(req);
    const confirmed_by = interno ? null : await usuarioDaSessao(req);
    if (!interno && !confirmed_by) return semSessao(req);

    // Verificar se recebimento existe
    const { data: receiving, error: recError } = await supabase
      .from("receivings")
      .select("*")
      .eq("id", receiving_id)
      .single();

    if (recError || !receiving) {
      return new Response(JSON.stringify({ error: "Receiving not found" }), {
        status: 404,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    // Atualizar cada item
    const updatePromises = items.map(async (item) => {
      const { data: atualizados, error } = await supabase
        .from("receiving_items")
        .update({
          received_quantity: item.received_quantity,
          lot_number: item.lot_number,
          expiration_date: item.expiration_date,
          quality_status: item.quality_status || "approved",
          notes: item.notes,
          status: "received",
          received_at: new Date().toISOString(),
        })
        .eq("id", item.item_id)
        // F336: o recebimento e validado nas linhas acima mas nao filtrava a
        // escrita, entao um item_id de OUTRA carga era aceito e marcado como
        // recebido, misturando duas conferencias sem erro nenhum.
        .eq("receiving_id", receiving_id)
        .select("id");

      if (error) throw error;
      // Sem isso, um item_id de outro recebimento (ou inexistente) fazia o
      // update casar zero linhas e ainda assim responder 200 "success".
      if (!atualizados?.length) {
        throw new Error(`item ${item.item_id} nao pertence ao recebimento ${receiving_id}`);
      }
      return item;
    });

    await Promise.all(updatePromises);

    // Verificar se todos os itens foram recebidos.
    // O `error` era descartado: leitura falha deixava `allItems` undefined, o
    // recebimento era marcado "partial" por engano e a resposta vinha 200.
    const { data: allItems, error: erroItens } = await supabase
      .from("receiving_items")
      .select("status")
      .eq("receiving_id", receiving_id);

    if (erroItens) {
      return new Response(
        JSON.stringify({
          error: "Falha ao reler os itens do recebimento",
          detalhe: erroItens.message,
        }),
        { status: 500, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
      );
    }

    const allReceived = allItems?.every((i) => i.status === "received");
    const newStatus = allReceived ? "completed" : "partial";

    // Atualizar status do recebimento
    const { error: erroStatus } = await supabase
      .from("receivings")
      .update({
        status: newStatus,
        confirmed_by,
        confirmed_at: new Date().toISOString(),
      })
      .eq("id", receiving_id);

    if (erroStatus) {
      return new Response(
        JSON.stringify({
          error: "Falha ao gravar o status do recebimento",
          detalhe: erroStatus.message,
        }),
        { status: 500, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
      );
    }

    const compraFechada = await fecharCompra(
      supabase,
      receiving.purchase_order_id,
      receiving.tenant_id,
    );

    // Log de auditoria. `details` NAO e coluna de public.audit_log (as colunas
    // sao old_values/new_values/metadata, ver src/integrations/supabase/types.ts:581-598):
    // o insert falhava sempre e o erro era descartado, entao nenhuma confirmacao
    // de recebimento ficou auditada. Aqui o insert nao derruba a resposta — as
    // escritas acima ja aconteceram e nao ha transacao que as desfaca — mas a
    // falha aparece no log e no corpo, em vez de sumir.
    const { error: erroAuditoria } = await supabase.from("audit_log").insert({
      action: "receiving_confirmed",
      entity_type: "receiving",
      entity_id: receiving_id,
      user_id: confirmed_by,
      metadata: {
        items_confirmed: items.length,
        new_status: newStatus,
        compra_fechada: compraFechada,
      },
    });

    if (erroAuditoria) {
      console.error(`[receiving-confirm] auditoria nao gravada: ${erroAuditoria.message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        status: newStatus,
        items_confirmed: items.length,
        compra_fechada: compraFechada,
        auditoria_registrada: !erroAuditoria,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "receiving-confirm");
  }
});
