import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const Schema = z.object({
  produto_id: z.string().uuid(),
  quantidade: z.number().positive(),
  pedido_id: z.string().uuid().optional(),
  posicao_id: z.string().uuid().optional(),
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
    const { produto_id, quantidade, pedido_id, posicao_id } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);

    let consulta = supabase
      .from("estoque_posicao")
      .select("posicao_id, quantidade, data_entrada")
      .eq("produto_id", produto_id)
      .gt("quantidade", 0)
      .order("data_entrada", { ascending: true })
      .limit(20_000);
    if (posicao_id) consulta = consulta.eq("posicao_id", posicao_id);

    const { data: saldos, error: erroSaldos } = await consulta;
    if (erroSaldos) throw erroSaldos;

    const porPosicao = new Map<string, number>();
    for (const s of (saldos ?? []) as Array<{ posicao_id: string; quantidade: number | null }>) {
      porPosicao.set(s.posicao_id, (porPosicao.get(s.posicao_id) ?? 0) + Number(s.quantidade ?? 0));
    }
    const disponivel = [...porPosicao.values()].reduce((a, b) => a + b, 0);
    if (disponivel < quantidade) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Saldo insuficiente para reservar.", {
        disponivel,
        solicitado: quantidade,
      });
    }

    const reservadoPor = pedido_id ?? autor;
    if (!reservadoPor) return erro(req, 403, CODIGOS.FORBIDDEN, "Reserva exige pedido ou usuário.");

    const alocacao: Array<{ posicao_id: string; quantidade: number }> = [];
    let falta = quantidade;
    for (const [pos, saldo] of porPosicao) {
      if (falta <= 0) break;
      const quantidadeAlocada = Math.min(falta, saldo);
      alocacao.push({ posicao_id: pos, quantidade: quantidadeAlocada });
      falta -= quantidadeAlocada;
    }

    const agora = new Date().toISOString();
    for (const a of alocacao) {
      const { error } = await supabase
        .from("posicoes_estoque")
        .update({ reservado_por: reservadoPor, reservado_em: agora, updated_at: agora })
        .eq("id", a.posicao_id);
      if (error) throw error;
    }

    return new Response(
      JSON.stringify({
        success: true,
        produto_id,
        pedido_id: pedido_id ?? null,
        quantidade,
        reservado_por: reservadoPor,
        alocacao,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "reserve-stock");
  }
});
