import { z } from "zod";
import { invokeFn } from "@/lib/edge/invoke";

/** `dados_contexto.fonte` gravado pela edge `alert-pending-orders` em `alertas_historico`. */
export const FONTE_PEDIDO_PARADO = "alert-pending-orders";

export const HORAS_MIN = 1;
export const HORAS_MAX = 720;
export const HORAS_PADRAO = 24;

const RespostaSchema = z.object({
  success: z.literal(true),
  horas_limite: z.number(),
  pedidos_parados: z.number(),
  alertas_criados: z.number(),
  ja_alertados: z.number(),
});

export type ResultadoPedidosParados = z.infer<typeof RespostaSchema>;

export function horasValidas(horas: number): boolean {
  return Number.isInteger(horas) && horas >= HORAS_MIN && horas <= HORAS_MAX;
}

/** Dispara a varredura de pedidos parados e devolve a contagem que a edge calculou. */
export async function verificarPedidosParados(
  horas: number = HORAS_PADRAO
): Promise<ResultadoPedidosParados> {
  const bruto = await invokeFn("alert-pending-orders", { hours_threshold: horas });
  return RespostaSchema.parse(bruto);
}

/** Id do pedido quando o alerta foi gerado pela regra de pedido parado; senão `null`. */
export function pedidoIdDoAlerta(contexto: Record<string, unknown> | undefined): string | null {
  if (contexto?.fonte !== FONTE_PEDIDO_PARADO) return null;
  return typeof contexto.pedido_id === "string" ? contexto.pedido_id : null;
}
