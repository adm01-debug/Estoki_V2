import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao, usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
/**
 * Reprova item (ou o recebimento inteiro) na conferencia de compra.
 *
 * Marca `receiving_items.quality_status = 'rejected'` e coloca o recebimento em
 * `divergencia`: o comprador precisa decidir devolucao/troca. Guarda de estado:
 * nao reprova recebimento ja `conferido` (o estoque ja entrou) nem `cancelado`.
 */
const RejectSchema = z.object({
  receiving_id: z.string().uuid(),
  item_id: z.string().uuid().optional(),
  motivo: z.string().max(500).optional(),
});

Deno.serve(async (req) => {
  const cabecalhos = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cabecalhos });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, RejectSchema);
    if (!parsed.ok) return parsed.resposta;
    const { receiving_id, item_id } = parsed.data;

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: rec, error: erroRec } = await supabase
      .from("receivings")
      .select("id, receiving_number, status")
      .eq("id", receiving_id)
      .maybeSingle();
    if (erroRec) throw erroRec;
    if (!rec) return erro(req, 404, CODIGOS.NOT_FOUND, "recebimento nao encontrado");
    if (rec.status === "conferido" || rec.status === "cancelado") {
      return erro(req, 409, CODIGOS.CONFLICT, `recebimento ${rec.receiving_number} esta '${rec.status}'`);
    }

    let itens = supabase
      .from("receiving_items")
      .update({
        quality_status: "rejected",
        status: "rejected",
        ...(parsed.data.motivo ? { notes: parsed.data.motivo } : {}),
      })
      .eq("receiving_id", receiving_id);
    if (item_id) itens = itens.eq("id", item_id);

    const { data: atualizados, error: erroItens } = await itens.select("id, product_id, expected_quantity, received_quantity");
    if (erroItens) throw erroItens;
    if (!atualizados || atualizados.length === 0) {
      return erro(req, 404, CODIGOS.NOT_FOUND, "nenhum item encontrado para reprovar");
    }

    const { error: erroRec2 } = await supabase
      .from("receivings")
      .update({ status: "divergencia", updated_at: new Date().toISOString() })
      .eq("id", receiving_id);
    if (erroRec2) throw erroRec2;

    return new Response(
      JSON.stringify({
        success: true,
        function: "receiving-reject",
        recebimento_id: receiving_id,
        itens_reprovados: atualizados.length,
        itens: atualizados,
        status_recebimento: "divergencia",
      }),
      { headers: cabecalhos },
    );
  } catch (error) {
    return erroInterno(req, error, "receiving-reject");
  }
});
