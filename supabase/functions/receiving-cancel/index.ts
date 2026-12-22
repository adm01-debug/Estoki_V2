import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao, usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
/**
 * Cancela um recebimento ainda nao conferido.
 *
 * Estado final: uma vez `conferido`, o estoque ja entrou; cancelar aqui
 * deixaria saldo orfao. `cancelado` tambem e final (idempotente: devolve 200
 * com `ja_cancelado` em vez de erro, para o coletor nao travar em retry).
 */
const STATUS_QUE_CANCELAM = new Set(["aguardando", "em_transito", "recebido", "em_conferencia", "divergencia", "pending"]);
const STATUS_FINAIS = new Set(["conferido", "cancelado"]);

const CancelSchema = z.object({
  receiving_id: z.string().uuid(),
  motivo: z.string().max(500).optional(),
});

Deno.serve(async (req) => {
  const cabecalhos = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cabecalhos });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, CancelSchema);
    if (!parsed.ok) return parsed.resposta;

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: rec, error: erroRec } = await supabase
      .from("receivings")
      .select("id, receiving_number, status")
      .eq("id", parsed.data.receiving_id)
      .maybeSingle();
    if (erroRec) throw erroRec;
    if (!rec) return erro(req, 404, CODIGOS.NOT_FOUND, "recebimento nao encontrado");

    if (rec.status === "cancelado") {
      return new Response(
        JSON.stringify({ success: true, function: "receiving-cancel", recebimento: rec, ja_cancelado: true }),
        { headers: cabecalhos },
      );
    }
    if (STATUS_FINAIS.has(rec.status) || !STATUS_QUE_CANCELAM.has(rec.status)) {
      return erro(
        req,
        409,
        CODIGOS.CONFLICT,
        `recebimento ${rec.receiving_number} esta '${rec.status}' e nao pode ser cancelado`,
      );
    }

    const agora = new Date().toISOString();
    const { data, error } = await supabase
      .from("receivings")
      .update({ status: "cancelado", updated_at: agora })
      .eq("id", rec.id)
      .select("id, receiving_number, status, updated_at")
      .single();
    if (error) throw error;

    return new Response(
      JSON.stringify({
        success: true,
        function: "receiving-cancel",
        recebimento: data,
        status_anterior: rec.status,
        motivo: parsed.data.motivo ?? null,
      }),
      { headers: cabecalhos },
    );
  } catch (error) {
    return erroInterno(req, error, "receiving-cancel");
  }
});
