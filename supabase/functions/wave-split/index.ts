import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";

/**
 * Divide uma onda de separacao em duas.
 *
 * Regra: as tarefas da onda de origem sao redistribuidas entre a origem e uma
 * nova onda, uma por vez (round-robin) — a divisao equilibra a carga em vez de
 * depender da ordem de criacao. Tarefas com `quantidade_executada > 0` ficam na
 * onda de origem: o operador ja comecou por elas e mover o trabalho pela metade
 * perderia o `quantidade_executada`.
 *
 * So onda `pendente` pode ser dividida. Onda `em_andamento` ja tem operador com
 * tarefa iniciada; `concluida`/`cancelada` sao estado final.
 *
 * Nomes: `_shared` e `functions/` sao planos (sem aninhamento de rota), por isso
 * o split vive aqui e o merge em `wave-merge`.
 */
const WaveSplitSchema = z.object({
  onda_id: z.string().uuid(),
  codigo_nova: z.string().min(1).max(60),
  descricao: z.string().max(500).optional(),
  zona_alvo: z.string().max(100).optional(),
});

// O `SupabaseClient` generico do esm.sh nao bate com a inferencia local de createClient.
type Cliente = { from: ReturnType<typeof createClient>["from"] };

async function contarTarefas(supabase: Cliente, ondaId: string) {
  const { count, error } = await supabase
    .from("tarefas")
    .select("id", { count: "exact", head: true })
    .eq("onda_id", ondaId);
  if (error) throw error;
  return count ?? 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;

  try {
    const parsed = await corpoValidado(req, WaveSplitSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: onda, error: erroOnda } = await supabase
      .from("ondas_separacao")
      .select("id, codigo, status, zona_alvo, rota, descricao, tenant_id")
      .eq("id", dados.onda_id)
      .maybeSingle();
    if (erroOnda) throw erroOnda;
    if (!onda || (!aut.interno && onda.tenant_id !== aut.tenantId)) {
      return erro(req, 404, "NOT_FOUND", "onda nao encontrada");
    }
    if (onda.status !== "pendente") {
      return erro(req, 409, "CONFLICT", `onda ${onda.codigo} esta '${onda.status}'; so onda pendente pode ser dividida`);
    }

    const { data: tarefas, error: erroTarefas } = await supabase
      .from("tarefas")
      .select("id, quantidade_executada")
      .eq("onda_id", dados.onda_id)
      .order("created_at")
      .limit(20_000);
    if (erroTarefas) throw erroTarefas;
    if (!tarefas || tarefas.length < 2) {
      return erro(
        req,
        409,
        "CONFLICT",
        "onda precisa de ao menos 2 tarefas nao iniciadas para ser dividida",
      );
    }

    const { data: nova, error: erroNova } = await supabase
      .from("ondas_separacao")
      .insert({
        codigo: dados.codigo_nova,
        descricao: dados.descricao ?? onda.descricao,
        zona_alvo: dados.zona_alvo ?? onda.zona_alvo,
        rota: onda.rota,
        tenant_id: onda.tenant_id,
        status: "pendente",
      })
      .select("id, codigo")
      .single();
    if (erroNova) {
      if ((erroNova as { code?: string }).code === "23505") {
        return erro(req, 409, "CONFLICT", `codigo '${dados.codigo_nova}' ja existe`);
      }
      throw erroNova;
    }

    const moveis = tarefas.filter((t) => (t.quantidade_executada ?? 0) === 0);
    const mover: string[] = [];
    moveis.forEach((tarefa, indice) => {
      if (indice % 2 === 1) mover.push(tarefa.id);
    });
    if (mover.length === 0) {
      await supabase.from("ondas_separacao").delete().eq("id", nova.id);
      return erro(req, 409, "CONFLICT", "nenhuma tarefa pode ser movida sem perder trabalho iniciado");
    }

    const { error: erroMover } = await supabase
      .from("tarefas")
      .update({ onda_id: nova.id, updated_at: new Date().toISOString() })
      .in("id", mover);
    if (erroMover) {
      await supabase.from("ondas_separacao").delete().eq("id", nova.id);
      throw erroMover;
    }

    const [restantes, movidas] = await Promise.all([
      contarTarefas(supabase, dados.onda_id),
      contarTarefas(supabase, nova.id),
    ]);
    await supabase
      .from("ondas_separacao")
      .update({ total_tarefas: restantes, updated_at: new Date().toISOString() })
      .eq("id", dados.onda_id);
    await supabase
      .from("ondas_separacao")
      .update({ total_tarefas: movidas, updated_at: new Date().toISOString() })
      .eq("id", nova.id);

    return new Response(
      JSON.stringify({
        success: true,
        function: "wave-split",
        origem: { id: onda.id, codigo: onda.codigo, tarefas: restantes },
        nova: { id: nova.id, codigo: nova.codigo, tarefas: movidas },
        mantidas_por_ja_iniciadas: tarefas.length - moveis.length,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "wave-split");
  }
});
