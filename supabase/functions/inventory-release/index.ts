import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const Schema = z
  .object({
    reservationId: z.string().uuid().optional(),
    orderId: z.string().uuid().optional(),
    productId: z.string().uuid().optional(),
    quantity: z.number().positive().max(1e9).optional(),
  })
  .refine((v) => Boolean(v.reservationId || v.orderId), {
    message: "Informe reservationId ou orderId",
  });

/**
 * Libera o saldo retido por uma separação. Não existe tabela de reservas:
 * a retenção é a tarefa de separação aberta, então liberar = cancelar as
 * tarefas pendentes/atribuídas do pedido (ou de uma tarefa, via reservationId).
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const { reservationId, orderId, quantity } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    let codigoPedido: string | null = null;
    if (orderId) {
      const { data: pedido, error: erroPedido } = await supabase
        .from("orders")
        .select("id, codigo, status")
        .eq("id", orderId)
        .maybeSingle();
      if (erroPedido) throw erroPedido;
      if (!pedido) return erro(req, 404, CODIGOS.NOT_FOUND, `Pedido ${orderId} não encontrado.`);
      codigoPedido = pedido.codigo;
    }

    let consulta = supabase
      .from("tarefas")
      .select("id, produto_id, quantidade, status")
      .eq("tipo", "separacao")
      .in("status", ["pendente", "atribuida"]);
    if (reservationId) consulta = consulta.eq("id", reservationId);
    else if (codigoPedido) consulta = consulta.ilike("instrucoes", `%${codigoPedido}%`);
    else consulta = consulta.eq("id", "00000000-0000-0000-0000-000000000000");

    const { data: abertas, error: erroTarefas } = await consulta;
    if (erroTarefas) throw erroTarefas;

    const alvos = (abertas ?? []).filter((t: { quantidade: number | null }) =>
      quantity ? Number(t.quantidade ?? 0) <= quantity : true
    );
    if (!alvos.length) {
      return erro(req, 404, CODIGOS.NOT_FOUND, "Nenhuma reserva aberta para liberar.", {
        order_id: orderId ?? null,
        reservation_id: reservationId ?? null,
      });
    }

    const ids = alvos.map((t: { id: string }) => t.id);
    const { error: erroUpdate } = await supabase
      .from("tarefas")
      .update({ status: "cancelada", updated_at: new Date().toISOString() })
      .in("id", ids);
    if (erroUpdate) throw erroUpdate;

    return new Response(
      JSON.stringify({
        success: true,
        liberadas: ids.length,
        tarefa_ids: ids,
        quantidade_liberada: alvos.reduce(
          (acc: number, t: { quantidade: number | null }) => acc + Number(t.quantidade ?? 0),
          0,
        ),
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "inventory-release");
  }
});
