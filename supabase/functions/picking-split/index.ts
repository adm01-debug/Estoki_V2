import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
/**
 * Divide uma tarefa de separacao em duas, por quantidade.
 *
 * A tarefa original fica com `quantidade - quantidade_dividida` e nasce uma
 * nova com `quantidade_dividida`, herdando onda, produto, posicoes, zona, rota
 * e instrucoes. Regra: tarefa ja iniciada (`quantidade_executada > 0`) NAO
 * pode ser dividida — a parte ja separada nao e rastreavel de volta.
 *
 * `quantidade_dividida` precisa ser >= 1 e menor que o saldo restante.
 */
const SplitSchema = z.object({
  tarefa_id: z.string().uuid(),
  quantidade_dividida: z.number().int().min(1),
  operador_id: z.string().uuid().optional(),
  prioridade: z.enum(["baixa", "media", "alta", "urgente"]).optional(),
});

Deno.serve(async (req) => {
  const cabecalhos = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cabecalhos });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, SplitSchema);
    if (!parsed.ok) return parsed.resposta;
    const { tarefa_id, quantidade_dividida } = parsed.data;

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: tarefa, error: erroTarefa } = await supabase
      .from("tarefas")
      .select("id, onda_id, tipo, status, quantidade, quantidade_executada, produto_id, posicao_origem_id, posicao_destino_id, zona, rota, instrucoes, prioridade, warehouse_id")
      .eq("id", tarefa_id)
      .maybeSingle();
    if (erroTarefa) throw erroTarefa;
    if (!tarefa) return erro(req, 404, CODIGOS.NOT_FOUND, "tarefa nao encontrada");

    const statusFinais = new Set(["concluida", "cancelada"]);
    if (statusFinais.has(tarefa.status)) {
      return erro(req, 409, CODIGOS.CONFLICT, `tarefa esta '${tarefa.status}' e nao pode ser dividida`);
    }
    const executada = tarefa.quantidade_executada ?? 0;
    if (executada > 0) {
      return erro(req, 409, CODIGOS.CONFLICT, `tarefa ja iniciada (${executada} separados); nao pode ser dividida`);
    }
    const saldo = tarefa.quantidade - executada;
    if (quantidade_dividida >= saldo) {
      return erro(
        req,
        422,
        CODIGOS.VALIDATION_ERROR,
        `quantidade_dividida (${quantidade_dividida}) deve ser menor que o total da tarefa (${saldo})`,
      );
    }

    const { data: nova, error: erroNova } = await supabase
      .from("tarefas")
      .insert({
        onda_id: tarefa.onda_id,
        tipo: tarefa.tipo,
        status: "pendente",
        prioridade: parsed.data.prioridade ?? tarefa.prioridade,
        produto_id: tarefa.produto_id,
        posicao_origem_id: tarefa.posicao_origem_id,
        posicao_destino_id: tarefa.posicao_destino_id,
        quantidade: quantidade_dividida,
        zona: tarefa.zona,
        rota: tarefa.rota,
        instrucoes: tarefa.instrucoes,
        operador_id: parsed.data.operador_id ?? null,
        warehouse_id: tarefa.warehouse_id,
      })
      .select("id, quantidade, status")
      .single();
    if (erroNova) throw erroNova;

    const { error: erroAtualizar } = await supabase
      .from("tarefas")
      .update({ quantidade: saldo - quantidade_dividida, updated_at: new Date().toISOString() })
      .eq("id", tarefa_id);
    if (erroAtualizar) {
      await supabase.from("tarefas").delete().eq("id", nova.id);
      throw erroAtualizar;
    }

    return new Response(
      JSON.stringify({
        success: true,
        function: "picking-split",
        original: { id: tarefa.id, quantidade: saldo - quantidade_dividida },
        nova: { id: nova.id, quantidade: quantidade_dividida },
      }),
      { status: 201, headers: cabecalhos },
    );
  } catch (error) {
    return erroInterno(req, error, "picking-split");
  }
});
