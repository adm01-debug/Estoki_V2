import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Reconcilia as divergências do ciclo: gera um `ajustes_estoque` por contagem
 * divergente. Aprovar de fato (auto quando dentro do limite) exige UPDATE
 * pendente→aprovado porque o trigger `aplicar_ajuste_estoque` só dispara na
 * transição — INSERT já aprovado não mexe no saldo.
 */
const Schema = z.object({
  cycleId: z.string().uuid().optional(),
  autoApprove: z.boolean().optional(),
  threshold: z.number().nonnegative().max(1e6).optional(),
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
    const { cycleId, autoApprove, threshold } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);
    if (!autor) return erro(req, 403, CODIGOS.FORBIDDEN, "Reconciliação exige usuário autenticado.");

    let cicloId = cycleId ?? null;
    if (!cicloId) {
      const { data, error } = await supabase
        .from("inventario_ciclos")
        .select("id")
        .in("status", ["em_andamento", "agendado"])
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      if (!data) return erro(req, 404, CODIGOS.NOT_FOUND, "Nenhum ciclo aberto para reconciliar.");
      cicloId = data.id as string;
    }

    const { data: config } = await supabase
      .from("inventario_config")
      .select("threshold_divergencia")
      .limit(1)
      .maybeSingle();
    const limite = threshold ?? (Number(config?.threshold_divergencia ?? 5) || 5);

    const { data: contagens, error: erroCont } = await supabase
      .from("inventario_contagens")
      .select("id, posicao_id, produto_id, lote_id, quantidade_sistema, quantidade_contada, status, ajuste_realizado")
      .eq("ciclo_id", cicloId)
      .eq("status", "divergencia")
      .eq("ajuste_realizado", false)
      .limit(20_000);
    if (erroCont) throw erroCont;

    const pendentes = (contagens ?? []) as Array<{
      id: string;
      posicao_id: string;
      produto_id: string | null;
      lote_id: string | null;
      quantidade_sistema: number;
      quantidade_contada: number | null;
    }>;
    if (!pendentes.length) {
      return new Response(JSON.stringify({ success: true, ciclo_id: cicloId, divergencias: 0, ajustes_criados: 0 }), { headers });
    }

    const criados: Array<{ contagem_id: string; ajuste_id: string; aprovado: boolean }> = [];
    const agora = new Date().toISOString();

    for (const c of pendentes) {
      if (!c.produto_id || c.quantidade_contada === null) continue;
      const sistema = Number(c.quantidade_sistema ?? 0);
      const contado = Number(c.quantidade_contada);
      const percentual = sistema ? (Math.abs(contado - sistema) / sistema) * 100 : 100;
      const dentroDoLimite = percentual <= limite;
      const aprovar = Boolean(autoApprove) && dentroDoLimite;

      const { data: ajuste, error: erroAjuste } = await supabase
        .from("ajustes_estoque")
        .insert({
          produto_id: c.produto_id,
          lote_id: c.lote_id,
          posicao_id: c.posicao_id,
          quantidade_anterior: sistema,
          quantidade_nova: contado,
          motivo: "inventario",
          status: "pendente",
          operador_id: autor,
          observacoes: `Reconciliação do ciclo ${cicloId} (contagem ${c.id})`,
        })
        .select("id")
        .single();
      if (erroAjuste) throw erroAjuste;

      if (aprovar) {
        const { error: erroAprova } = await supabase
          .from("ajustes_estoque")
          .update({ status: "aprovado", aprovado_por: autor, data_aprovacao: agora, updated_at: agora })
          .eq("id", ajuste.id);
        if (erroAprova) throw erroAprova;
      }

      const { error: erroContagem } = await supabase
        .from("inventario_contagens")
        .update({
          ajuste_realizado: true,
          justificativa_ajuste: `Ajuste ${aprovar ? "aprovado" : "pendente"} via inventory-reconcile (divergência ${percentual.toFixed(1)}%)`,
          ajustado_por: autor,
          data_ajuste: agora,
          updated_at: agora,
        })
        .eq("id", c.id);
      if (erroContagem) throw erroContagem;

      criados.push({ contagem_id: c.id, ajuste_id: ajuste.id as string, aprovado: aprovar });
    }

    return new Response(
      JSON.stringify({
        success: true,
        ciclo_id: cicloId,
        limite_divergencia_percentual: limite,
        divergencias: pendentes.length,
        ajustes_criados: criados.length,
        aprovados: criados.filter((c) => c.aprovado).length,
        pendentes: criados.filter((c) => !c.aprovado).length,
        ajustes: criados,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "inventory-reconcile");
  }
});
