import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * KPIs do período a partir de `metricas_operacionais` (diária) + metas de
 * `metas_kpi`. Substitui o payload genérico que só devolvia o que recebeu.
 * Sem `tenant_id` gravado a linha do dia fica invisível pela RLS — por isso
 * leitura explícita e filtro por data quando o período é pedido.
 */
const Schema = z.object({
  data_inicio: z.string().max(40).optional(),
  data_fim: z.string().max(40).optional(),
  granularidade: z.enum(["dia", "total"]).optional(),
});

const COLUNAS = [
  "data",
  "itens_triados",
  "itens_aprovados",
  "itens_reprovados",
  "taxa_aprovacao",
  "pedidos_separados",
  "itens_separados",
  "erros_picking",
  "acuracidade_picking",
  "posicoes_totais",
  "posicoes_ocupadas",
  "taxa_ocupacao",
  "volumes_recebidos",
  "nfs_processadas",
  "movimentacoes_realizadas",
  "tempo_medio_triagem_minutos",
  "tempo_total_picking_minutos",
  "tempo_medio_recebimento_minutos",
] as const;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST" && req.method !== "GET") return metodoNaoPermitido(req, ["POST", "GET", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    let corpo: unknown = {};
    if (req.method === "POST") {
      const parsed = await corpoValidado(req, Schema);
      if (!parsed.ok) return parsed.resposta;
      corpo = parsed.data;
    } else {
      const url = new URL(req.url);
      corpo = {
        data_inicio: url.searchParams.get("data_inicio") ?? undefined,
        data_fim: url.searchParams.get("data_fim") ?? undefined,
        granularidade: (url.searchParams.get("granularidade") as "dia" | "total" | null) ?? undefined,
      };
    }
    const { data_inicio, data_fim, granularidade } = corpo as z.infer<typeof Schema>;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const inicio = data_inicio ?? new Date(Date.now() - 29 * 86_400_000).toISOString().slice(0, 10);
    const fim = data_fim ?? new Date().toISOString().slice(0, 10);

    const { data: linhas, error: erroMetricas } = await supabase
      .from("metricas_operacionais")
      .select(COLUNAS.join(", "))
      .gte("data", inicio)
      .lte("data", fim)
      .order("data", { ascending: true })
      // Teto explicito: o intervalo e o filtro, mas sem limite a edge tentaria devolver
      // tudo que existir na janela. 366 dias de metricas diarias cabem com folga.
      .limit(20_000);
    if (erroMetricas) throw erroMetricas;

    const { data: metas, error: erroMetas } = await supabase
      .from("metas_kpi")
      .select("nome, metrica, valor_meta, unidade, tipo")
      .eq("ativo", true)
      .limit(1_000);
    if (erroMetas) throw erroMetas;

    const serie = (linhas ?? []) as unknown as Record<string, number | string | null>[];
    const soma = (campo: string) => serie.reduce((acc, l) => acc + Number(l[campo] ?? 0), 0);
    const media = (campo: string) => {
      const comValor = serie.filter((l) => l[campo] !== null && l[campo] !== undefined);
      return comValor.length ? soma(campo) / comValor.length : 0;
    };

    const totais = {
      dias: serie.length,
      itens_triados: soma("itens_triados"),
      itens_aprovados: soma("itens_aprovados"),
      itens_reprovados: soma("itens_reprovados"),
      taxa_aprovacao: Number(media("taxa_aprovacao").toFixed(2)),
      pedidos_separados: soma("pedidos_separados"),
      itens_separados: soma("itens_separados"),
      erros_picking: soma("erros_picking"),
      acuracidade_picking: Number(media("acuracidade_picking").toFixed(2)),
      volumes_recebidos: soma("volumes_recebidos"),
      nfs_processadas: soma("nfs_processadas"),
      movimentacoes_realizadas: soma("movimentacoes_realizadas"),
      taxa_ocupacao: Number(
        (serie.length ? soma("posicoes_ocupadas") / Math.max(1, soma("posicoes_totais")) * 100 : 0).toFixed(2),
      ),
    } as Record<string, number>;

    const metasAvaliadas = ((metas ?? []) as Array<{ nome: string; metrica: string; valor_meta: number; unidade: string }>).map((m) => {
      const valor = totais[m.metrica];
      if (valor === undefined) return { ...m, valor_atual: null, atingida: null };
      return {
        ...m,
        valor_atual: valor,
        atingida: m.unidade === "%" ? valor >= Number(m.valor_meta) : valor >= Number(m.valor_meta),
      };
    });

    return new Response(
      JSON.stringify({
        success: true,
        periodo: { inicio, fim },
        granularidade: granularidade ?? "total",
        totais,
        metas: metasAvaliadas,
        metas_atingidas: metasAvaliadas.filter((m) => m.atingida === true).length,
        serie: granularidade === "dia" ? serie : undefined,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "kpi-calculator");
  }
});
