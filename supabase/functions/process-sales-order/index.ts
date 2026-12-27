import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Processa um pedido de venda já registrado: confere itens, saldo e trava o
 * pedido em `em_separacao`, gerando uma tarefa de separação por item sem
 * tarefa aberta. Não cria pedido (isso é do create-sales-order).
 */
const Schema = z.object({
  order_id: z.string().uuid().optional(),
  pedido_id: z.string().uuid().optional(),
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
    const pedidoId = parsed.data.order_id ?? parsed.data.pedido_id;
    if (!pedidoId) return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Informe order_id.");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);

    const { data: pedido, error: erroPedido } = await supabase
      .from("orders")
      .select("id, codigo, status, prioridade, cliente_nome")
      .eq("id", pedidoId)
      .maybeSingle();
    if (erroPedido) throw erroPedido;
    if (!pedido) return erro(req, 404, CODIGOS.NOT_FOUND, `Pedido ${pedidoId} não encontrado.`);
    if (pedido.status === "cancelado") {
      return erro(req, 409, CODIGOS.CONFLICT, `Pedido ${pedido.codigo} está cancelado.`);
    }
    if (pedido.status !== "pendente" && pedido.status !== "em_separacao") {
      return erro(req, 409, CODIGOS.CONFLICT, `Pedido ${pedido.codigo} está ${pedido.status}; não há o que processar.`);
    }

    const { data: itens, error: erroItens } = await supabase
      .from("order_items")
      .select("id, produto_id, quantidade")
      .eq("order_id", pedidoId)
      .limit(20_000);
    if (erroItens) throw erroItens;
    if (!itens?.length) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, `Pedido ${pedido.codigo} não tem itens.`);
    }

    const produtoIds = [...new Set((itens as Array<{ produto_id: string | null }>).map((i) => i.produto_id).filter(Boolean))] as string[];
    const { data: saldos, error: erroSaldos } = await supabase
      .from("estoque_posicao")
      .select("produto_id, quantidade")
      .in("produto_id", produtoIds);
    if (erroSaldos) throw erroSaldos;
    const saldoPorProduto = new Map<string, number>();
    for (const s of (saldos ?? []) as Array<{ produto_id: string; quantidade: number | null }>) {
      saldoPorProduto.set(s.produto_id, (saldoPorProduto.get(s.produto_id) ?? 0) + Number(s.quantidade ?? 0));
    }

    const faltantes: Array<{ produto_id: string; solicitado: number; disponivel: number }> = [];
    for (const item of itens as Array<{ produto_id: string | null; quantidade: number }>) {
      if (!item.produto_id) continue;
      const disponivel = saldoPorProduto.get(item.produto_id) ?? 0;
      if (disponivel < Number(item.quantidade ?? 0)) {
        faltantes.push({ produto_id: item.produto_id, solicitado: Number(item.quantidade ?? 0), disponivel });
      }
    }
    if (faltantes.length) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Sem saldo para todos os itens do pedido.", { faltantes });
    }

    const { data: tarefasExistentes, error: erroTarefas } = await supabase
      .from("tarefas")
      .select("id, produto_id")
      .eq("tipo", "separacao")
      .in("status", ["pendente", "atribuida", "em_andamento"])
      .ilike("instrucoes", `%${pedido.codigo ?? pedidoId}%`);
    if (erroTarefas) throw erroTarefas;
    const jaComTarefa = new Set((tarefasExistentes ?? []).map((t: { produto_id: string | null }) => t.produto_id).filter(Boolean));

    const novas: Record<string, unknown>[] = [];
    const prioridade = pedido.prioridade === "urgente" || pedido.prioridade === "alta" ? pedido.prioridade : "media";
    for (const item of itens as Array<{ produto_id: string | null; quantidade: number }>) {
      if (!item.produto_id || jaComTarefa.has(item.produto_id)) continue;
      novas.push({
        tipo: "separacao",
        status: "pendente",
        prioridade,
        produto_id: item.produto_id,
        quantidade: Number(item.quantidade ?? 0),
        instrucoes: `Pedido ${pedido.codigo ?? pedidoId}`,
      });
    }

    let criadas: unknown[] = [];
    if (novas.length) {
      const { data, error } = await supabase.from("tarefas").insert(novas).select("id, produto_id, status");
      if (error) throw error;
      criadas = data ?? [];
    }

    if (pedido.status !== "em_separacao") {
      const { error: erroUpdate } = await supabase
        .from("orders")
        .update({ status: "em_separacao", updated_at: new Date().toISOString() })
        .eq("id", pedidoId);
      if (erroUpdate) throw erroUpdate;
    }

    await supabase.from("audit_log").insert({
      action: "sales_order_processed",
      entity_type: "order",
      entity_id: pedidoId,
      entity_label: pedido.codigo,
      user_id: autor,
      new_values: { status: "em_separacao", tarefas_criadas: criadas.length },
    });

    return new Response(
      JSON.stringify({
        success: true,
        pedido: { id: pedido.id, codigo: pedido.codigo, status: "em_separacao" },
        itens: (itens ?? []).length,
        tarefas_criadas: criadas.length,
        tarefas_ja_existentes: jaComTarefa.size,
        tarefas: criadas,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "process-sales-order");
  }
});
