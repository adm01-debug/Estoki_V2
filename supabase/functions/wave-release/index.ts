// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirPapel, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { WaveReleaseSchema } from "../_shared/schemas.ts";

/**
 * Libera a onda para execução: coloca as tarefas vinculadas em `pendente`
 * (prontas para `picking-assign`) e marca a onda como `em_andamento`.
 *
 * Antes procurava `picking_waves`, `pick_lists` e `pick_list_items` — nenhuma
 * existe — então respondia 404 "Wave not found" para toda onda real e nunca
 * liberava nada.
 */
type Cliente = any;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // service_role nao passa por RLS: sem conferir o papel, qualquer conta com login gravava aqui.
  const autorizacao = await exigirPapel(req, ["admin", "supervisor", "operador"]);
  if (autorizacao instanceof Response) return autorizacao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, WaveReleaseSchema);
    if (!parsed.ok) return parsed.resposta;
    const { wave_id, released_by } = parsed.data as { wave_id: string; released_by?: string };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = (await usuarioDaSessao(req)) ?? released_by ?? null;

    const { data: onda, error: erroOnda } = await supabase
      .from("ondas_separacao")
      .select("id, codigo, status, total_tarefas, tarefas_concluidas")
      .eq("id", wave_id)
      .maybeSingle();
    if (erroOnda) throw erroOnda;
    if (!onda) return erro(req, 404, CODIGOS.NOT_FOUND, `Onda ${wave_id} não encontrada.`);
    if (onda.status === "concluida" || onda.status === "cancelada") {
      return erro(
        req,
        422,
        CODIGOS.VALIDATION_ERROR,
        `Onda ${onda.codigo} já está ${onda.status}.`,
      );
    }

    const { data: tarefas, error: erroTarefas } = await supabase
      .from("tarefas")
      .select("id, status")
      .eq("onda_id", wave_id);
    if (erroTarefas) throw erroTarefas;

    const liberaveis = (tarefas ?? []).filter((t: Cliente) =>
      t.status !== "concluida" && t.status !== "cancelada"
    );
    if (!liberaveis.length) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Onda sem tarefas para liberar.", {
        total_tarefas: (tarefas ?? []).length,
      });
    }

    const { error: erroUpdate } = await supabase
      .from("tarefas")
      .update({ status: "pendente", updated_at: new Date().toISOString() })
      .in(
        "id",
        liberaveis.map((t: Cliente) => t.id),
      )
      .neq("status", "em_andamento");
    if (erroUpdate) throw erroUpdate;

    const { error: erroOndaStatus } = await supabase
      .from("ondas_separacao")
      .update({
        status: "em_andamento",
        data_inicio: new Date().toISOString(),
        responsavel_id: autor,
        total_tarefas: (tarefas ?? []).length,
        updated_at: new Date().toISOString(),
      })
      .eq("id", wave_id);
    if (erroOndaStatus) throw erroOndaStatus;

    return new Response(
      JSON.stringify({
        success: true,
        onda: { id: onda.id, codigo: onda.codigo, status: "em_andamento" },
        tarefas_liberadas: liberaveis.length,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "wave-release");
  }
});
