import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const Schema = z.object({
  pedido_id: z.string().uuid().optional(),
  posicao_id: z.string().uuid().optional(),
  produto_id: z.string().uuid().optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const { pedido_id, posicao_id, produto_id } = parsed.data;
    if (!pedido_id && !posicao_id && !produto_id) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Informe pedido_id, posicao_id ou produto_id.");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    let consulta = supabase
      .from("posicoes_estoque")
      .select("id")
      .not("reservado_por", "is", null)
      .limit(20_000);
    if (pedido_id) consulta = consulta.eq("reservado_por", pedido_id);
    if (posicao_id) consulta = consulta.eq("id", posicao_id);
    if (produto_id) {
      const { data: saldos, error } = await supabase
        .from("estoque_posicao")
        .select("posicao_id")
        .eq("produto_id", produto_id)
        .limit(20_000);
      if (error) throw error;
      const ids = [...new Set((saldos ?? []).map((s: { posicao_id: string }) => s.posicao_id))];
      if (!ids.length) {
        return new Response(JSON.stringify({ success: true, liberadas: 0, posicao_ids: [] }), { headers });
      }
      consulta = consulta.in("id", ids);
    }

    const { data: reservadas, error: erroRes } = await consulta;
    if (erroRes) throw erroRes;
    const ids = (reservadas ?? []).map((r: { id: string }) => r.id);
    if (!ids.length) {
      return erro(req, 404, CODIGOS.NOT_FOUND, "Nenhuma posição reservada encontrada com esses filtros.");
    }

    const agora = new Date().toISOString();
    const { error: erroUpdate } = await supabase
      .from("posicoes_estoque")
      .update({ reservado_por: null, reservado_em: null, updated_at: agora })
      .in("id", ids);
    if (erroUpdate) throw erroUpdate;

    return new Response(
      JSON.stringify({ success: true, liberadas: ids.length, posicao_ids: ids }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "release-stock");
  }
});
