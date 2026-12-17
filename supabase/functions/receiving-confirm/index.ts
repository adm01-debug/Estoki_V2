// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";

interface ConfirmItemRequest {
  item_id: string;
  received_quantity: number;
  lot_number?: string;
  expiration_date?: string;
  quality_status?: "approved" | "rejected" | "pending_inspection";
  notes?: string;
}

interface ConfirmReceivingRequest {
  receiving_id: string;
  items: ConfirmItemRequest[];
  confirmed_by: string;
}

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

    const { receiving_id, items, confirmed_by }: ConfirmReceivingRequest = await req.json();

    if (!receiving_id || !items?.length) {
      return semValidacao(req, {}, "receiving_id and items are required");
    }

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
      metadata: { items_confirmed: items.length, new_status: newStatus },
    });

    if (erroAuditoria) {
      console.error(`[receiving-confirm] auditoria nao gravada: ${erroAuditoria.message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        status: newStatus,
        items_confirmed: items.length,
        auditoria_registrada: !erroAuditoria,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "receiving-confirm");
  }
});
