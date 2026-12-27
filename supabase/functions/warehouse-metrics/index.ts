import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Métricas do armazém calculadas na hora, sem depender do RPC
 * `get_dashboard_metrics` (que é do dashboard). Cobre ocupação por zona,
 * tarefas por status, recebimento em aberto e giro de estoque.
 */
const Schema = z.object({
  zona: z.string().max(60).optional(),
});

const STATUS_TAREFA_ABERTA = ["pendente", "atribuida", "em_andamento", "bloqueada", "atrasada"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST" && req.method !== "GET") return metodoNaoPermitido(req, ["POST", "GET", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    let corpo: { zona?: string } = {};
    if (req.method === "POST") {
      const parsed = await corpoValidado(req, Schema);
      if (!parsed.ok) return parsed.resposta;
      corpo = parsed.data;
    } else {
      corpo = { zona: new URL(req.url).searchParams.get("zona") ?? undefined };
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    let consultaPosicoes = supabase.from("posicoes_estoque").select("id, zona, status").limit(20_000);
    if (corpo.zona) consultaPosicoes = consultaPosicoes.eq("zona", corpo.zona);
    const { data: posicoes, error: erroPosicoes } = await consultaPosicoes;
    if (erroPosicoes) throw erroPosicoes;

    const porZona = new Map<string, { total: number; ocupadas: number; bloqueadas: number }>();
    for (const p of (posicoes ?? []) as Array<{ zona: string | null; status: string | null }>) {
      const chave = p.zona ?? "(sem zona)";
      const atual = porZona.get(chave) ?? { total: 0, ocupadas: 0, bloqueadas: 0 };
      atual.total += 1;
      if (p.status === "ocupado") atual.ocupadas += 1;
      if (p.status === "bloqueado") atual.bloqueadas += 1;
      porZona.set(chave, atual);
    }

    const { data: tarefas, error: erroTarefas } = await supabase
      .from("tarefas")
      .select("status, tipo")
      .limit(20_000);
    if (erroTarefas) throw erroTarefas;

    const porStatus = new Map<string, number>();
    const porTipo = new Map<string, number>();
    for (const t of (tarefas ?? []) as Array<{ status: string; tipo: string }>) {
      porStatus.set(t.status, (porStatus.get(t.status) ?? 0) + 1);
      porTipo.set(t.tipo, (porTipo.get(t.tipo) ?? 0) + 1);
    }

    const { count: recebimentosAbertos } = await supabase
      .from("receivings")
      .select("id", { count: "exact", head: true })
      .in("status", ["aguardando", "em_transito", "em_conferencia", "divergencia", "pending"]);

    const total = (posicoes ?? []).length;
    const ocupadas = [...porZona.values()].reduce((a, z) => a + z.ocupadas, 0);

    return new Response(
      JSON.stringify({
        success: true,
        zona: corpo.zona ?? null,
        posicoes: {
          total,
          ocupadas,
          livres: total - ocupadas,
          taxa_ocupacao: total ? Number(((ocupadas / total) * 100).toFixed(2)) : 0,
          por_zona: [...porZona.entries()]
            .map(([zona, z]) => ({
              zona,
              total: z.total,
              ocupadas: z.ocupadas,
              bloqueadas: z.bloqueadas,
              ocupacao: z.total ? Number(((z.ocupadas / z.total) * 100).toFixed(2)) : 0,
            }))
            .sort((a, b) => b.ocupacao - a.ocupacao),
        },
        tarefas: {
          abertas: STATUS_TAREFA_ABERTA.reduce((a, s) => a + (porStatus.get(s) ?? 0), 0),
          por_status: Object.fromEntries(porStatus),
          por_tipo: Object.fromEntries(porTipo),
        },
        recebimentos_abertos: recebimentosAbertos ?? 0,
        calculado_em: new Date().toISOString(),
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "warehouse-metrics");
  }
});
