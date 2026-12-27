import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";

/**
 * Junta duas ondas de separacao em uma.
 *
 * Todas as tarefas da onda `secundaria` passam para a `principal` e a secundaria
 * e cancelada (nao apagada: o historico de `ondas_separacao` fica rastreavel).
 *
 * Só onda `pendente` ou `em_andamento` aceita merge; `concluida` e `cancelada`
 * sao estado final. As duas ondas precisam ser do mesmo tenant — o filtro roda
 * sobre `tenant_id` do service role, que ignora RLS, entao a checagem e aqui.
 */
const WaveMergeSchema = z.object({
  onda_principal_id: z.string().uuid(),
  onda_secundaria_id: z.string().uuid(),
});

type Cliente = ReturnType<typeof createClient>;

const ABERTAS = new Set(["pendente", "em_andamento"]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;

  try {
    const parsed = await corpoValidado(req, WaveMergeSchema);
    if (!parsed.ok) return parsed.resposta;
    const { onda_principal_id, onda_secundaria_id } = parsed.data;

    if (onda_principal_id === onda_secundaria_id) {
      return erro(req, 400, "VALIDATION_ERROR", "principal e secundaria sao a mesma onda");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: ondas, error } = await supabase
      .from("ondas_separacao")
      .select("id, codigo, status, tenant_id")
      .in("id", [onda_principal_id, onda_secundaria_id]);
    if (error) throw error;

    const principal = ondas?.find((o) => o.id === onda_principal_id);
    const secundaria = ondas?.find((o) => o.id === onda_secundaria_id);
    if (!principal) return erro(req, 404, "NOT_FOUND", "onda principal nao encontrada");
    if (!secundaria) return erro(req, 404, "NOT_FOUND", "onda secundaria nao encontrada");
    if (!aut.interno && principal.tenant_id !== aut.tenantId) {
      return erro(req, 404, "NOT_FOUND", "onda principal nao encontrada");
    }
    if (!aut.interno && secundaria.tenant_id !== aut.tenantId) {
      return erro(req, 404, "NOT_FOUND", "onda secundaria nao encontrada");
    }
    if (principal.tenant_id !== secundaria.tenant_id) {
      return erro(req, 403, "FORBIDDEN", "ondas de tenants diferentes");
    }
    for (const onda of [principal, secundaria]) {
      if (!ABERTAS.has(onda.status)) {
        return erro(req, 409, "CONFLICT", `onda ${onda.codigo} esta '${onda.status}'`);
      }
    }

    const { data: movidas, error: erroMover } = await supabase
      .from("tarefas")
      .update({ onda_id: onda_principal_id, updated_at: new Date().toISOString() })
      .eq("onda_id", onda_secundaria_id)
      .select("id");
    if (erroMover) throw erroMover;

    const { count: totalPrincipal, error: erroContagem } = await supabase
      .from("tarefas")
      .select("id", { count: "exact", head: true })
      .eq("onda_id", onda_principal_id);
    if (erroContagem) throw erroContagem;

    const agora = new Date().toISOString();
    const { error: erroFechar } = await supabase
      .from("ondas_separacao")
      .update({
        status: "cancelada",
        data_conclusao: agora,
        total_tarefas: 0,
        updated_at: agora,
      })
      .eq("id", onda_secundaria_id);
    if (erroFechar) throw erroFechar;

    await supabase
      .from("ondas_separacao")
      .update({ total_tarefas: totalPrincipal ?? 0, updated_at: agora })
      .eq("id", onda_principal_id);

    return new Response(
      JSON.stringify({
        success: true,
        function: "wave-merge",
        principal: { id: principal.id, codigo: principal.codigo, tarefas: totalPrincipal ?? 0 },
        secundaria: { id: secundaria.id, codigo: secundaria.codigo, status: "cancelada" },
        tarefas_movidas: movidas?.length ?? 0,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "wave-merge");
  }
});
