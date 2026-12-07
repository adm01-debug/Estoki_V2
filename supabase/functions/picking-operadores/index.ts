import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, metodoNaoPermitido } from "../_shared/envelope.ts";
import {
  cargaAtual,
  operadoresDisponiveis,
  responsaveisDasTarefas,
} from "../_shared/distribuicaoTarefas.ts";
import { PickingOperadoresSchema } from "../_shared/schemas.ts";
import { withLogging } from "../_shared/logger.ts";

/**
 * Lista os operadores do tenant com a carga atual (tarefas pendente/atribuída/em andamento),
 * para a tela de distribuição de tarefas (`/tarefas`). Só leitura. Corpo opcional:
 * `{ warehouse_id }` restringe operadores e tarefas à filial atual.
 *
 * `operadores` = elegíveis ao rodízio (papel operador). `responsaveis` = id → nome de TODO
 * `operador_id` que aparece nas tarefas (inclui admin/supervisor), para a tela nunca mostrar UUID.
 *
 * Existe porque o cliente não consegue listar `user_roles`: a policy de SELECT só mostra a
 * linha do próprio usuário (ou tudo, para admin), e o supervisor, que também distribui,
 * enxergaria uma lista vazia. Guarda de PAPEL (admin/supervisor) e escopo por tenant.
 */
serve(withLogging("picking-operadores", async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);
  if (!aut.tenantId) {
    return erro(req, 403, CODIGOS.FORBIDDEN, "Sessão sem tenant resolvido.");
  }

  const parsed = await corpoValidado(req, PickingOperadoresSchema);
  if (!parsed.ok) return parsed.resposta;
  const warehouseId = parsed.data.warehouse_id ?? null;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
  const operadores = await operadoresDisponiveis(supabase, aut.tenantId, warehouseId);
  const carga = await cargaAtual(supabase, aut.tenantId, warehouseId);
  const responsaveis = await responsaveisDasTarefas(supabase, aut.tenantId, warehouseId);
  const lista = operadores
    .map((o) => ({ id: o.id, nome: o.nome, carga: carga.get(o.id) ?? 0 }))
    .sort((a, b) => (a.nome ?? "").localeCompare(b.nome ?? "", "pt-BR"));

  return new Response(JSON.stringify({ success: true, operadores: lista, responsaveis }), {
    headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
  });
}));
