// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirPapel } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { withLogging } from "../_shared/logger.ts";
import { InventoryReserveSchema } from "../_shared/schemas.ts";

/**
 * Reserva saldo de um produto para um pedido.
 *
 * Antes gravava em `inventory_reservations` (inexistente) com `.catch` no fim
 * da cadeia — o erro de insert virava rejeição não tratada e a função devolvia
 * "Reserva solicitada com sucesso" sem reservar nada. Não existe tabela de
 * reservas no banco: a reserva é o vínculo `order_items` → pedido + a baixa que
 * `concluir_tarefa_picking` faz. Aqui o pedido é aceito só se houver saldo real
 * em `estoque_posicao`, e o consumo é registrado na tarefa de separação.
 */
type Cliente = any;

Deno.serve(
  withLogging("inventory-reserve", async (req, log) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // service_role nao passa por RLS: sem conferir o papel, qualquer conta com login gravava aqui.
  const autorizacao = await exigirPapel(req, ["admin", "supervisor", "operador"]);
  if (autorizacao instanceof Response) return autorizacao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, InventoryReserveSchema);
    if (!parsed.ok) return parsed.resposta;
    const { produto_id, quantidade, pedido_id, prioridade } = parsed.data as {
      produto_id: string;
      quantidade: number;
      pedido_id?: string;
      prioridade?: string;
    };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const { data: saldos, error: erroSaldos } = await supabase
      .from("estoque_posicao")
      .select("posicao_id, quantidade, lotes(data_validade)")
      .eq("produto_id", produto_id)
      .gt("quantidade", 0);
    if (erroSaldos) throw erroSaldos;

    const porPosicao = new Map<string, number>();
    for (const saldo of (saldos ?? []) as Cliente[]) {
      porPosicao.set(
        saldo.posicao_id,
        (porPosicao.get(saldo.posicao_id) ?? 0) + Number(saldo.quantidade),
      );
    }
    const disponivel = [...porPosicao.values()].reduce((acc, v) => acc + v, 0);

    if (disponivel < quantidade) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Saldo insuficiente para reservar.", {
        disponivel,
        solicitado: quantidade,
      });
    }

    let tarefaId: string | null = null;
    if (pedido_id) {
      const { data: pedido } = await supabase
        .from("orders")
        .select("id, codigo, status")
        .eq("id", pedido_id)
        .maybeSingle();
      if (!pedido) return erro(req, 404, CODIGOS.NOT_FOUND, `Pedido ${pedido_id} não encontrado.`);

      const { data: tarefa, error: erroTarefa } = await supabase
        .from("tarefas")
        .insert({
          tipo: "separacao",
          status: "pendente",
          prioridade: prioridade === "alta" ? 10 : prioridade === "baixa" ? 1 : 5,
          produto_id,
          quantidade,
          instrucoes: `Reserva para o pedido ${pedido.codigo ?? pedido_id}`,
        })
        .select("id")
        .single();
      if (erroTarefa) throw erroTarefa;
      tarefaId = tarefa.id;
    }

    // Posições com maior saldo primeiro: é o que a separação vai consumir.
    const alocacao = [...porPosicao.entries()]
      .sort((a, b) => b[1] - a[1])
      .reduce<{ posicao_id: string; quantidade: number }[]>((acc, [posicao_id, saldo]) => {
        const falta = quantidade - acc.reduce((s, a) => s + a.quantidade, 0);
        if (falta <= 0) return acc;
        acc.push({ posicao_id, quantidade: Math.min(falta, saldo) });
        return acc;
      }, []);

    log.info("inventory.reserved", { produto_id, quantidade, disponivel, tarefa_id: tarefaId });
    return new Response(
      JSON.stringify({
        success: true,
        produto_id,
        pedido_id: pedido_id ?? null,
        quantidade,
        disponivel,
        tarefa_id: tarefaId,
        alocacao,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "inventory-reserve");
  }
}),
);
