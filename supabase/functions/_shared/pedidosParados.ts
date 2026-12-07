/**
 * Regra pura do alerta de pedidos parados (`alert-pending-orders`).
 *
 * Fica fora do `index.ts` para ser testada sem rede nem banco. Sem imports de URL:
 * o Vitest do front (`src/lib/__tests__/pedidosParados.test.ts`) importa este arquivo.
 */

/** Valor de `dados_contexto.fonte` que identifica alerta gerado por esta regra. */
export const FONTE_PEDIDO_PARADO = "alert-pending-orders";

/** Acima disto o pedido parado vira `critico`; até lá é `aviso`. */
export const HORAS_CRITICO = 48;

export interface PedidoParado {
  id: string;
  codigo: string | null;
  cliente_nome: string | null;
  status: string;
  created_at: string;
  data_prometida: string | null;
  tenant_id: string | null;
}

export interface AlertaPedidoParado {
  tipo: "sistema";
  severidade: "aviso" | "critico";
  status: "ativo";
  titulo: string;
  mensagem: string;
  tenant_id: string | null;
  dados_contexto: Record<string, unknown>;
}

/**
 * Lê o corpo opcional do POST: vazio (cron) vale `{}`; JSON malformado NÃO vira default
 * silencioso — `ok: false` para o chamador responder 422.
 */
export function lerCorpoOpcional(texto: string): { ok: true; valor: unknown } | { ok: false } {
  if (texto.trim() === "") return { ok: true, valor: {} };
  try {
    return { ok: true, valor: JSON.parse(texto) };
  } catch {
    return { ok: false };
  }
}

export function horasParado(criadoEm: string, agora: number = Date.now()): number {
  return Math.floor((agora - new Date(criadoEm).getTime()) / 3_600_000);
}

export function severidadeDoPedido(horas: number): "aviso" | "critico" {
  return horas > HORAS_CRITICO ? "critico" : "aviso";
}

/**
 * Monta um alerta por pedido parado, pulando os que já têm alerta aberto
 * (`ativo`/`reconhecido`) em `alertas_historico`: sem isso cada clique/cron
 * repetia o mesmo aviso.
 */
export function montarAlertasPedidosParados(
  pedidos: readonly PedidoParado[],
  pedidosJaAlertados: ReadonlySet<string>,
  agora: number = Date.now()
): { alertas: AlertaPedidoParado[]; jaAlertados: number } {
  const alertas: AlertaPedidoParado[] = [];
  let jaAlertados = 0;
  for (const pedido of pedidos) {
    if (pedidosJaAlertados.has(pedido.id)) {
      jaAlertados++;
      continue;
    }
    const horas = horasParado(pedido.created_at, agora);
    const codigo = pedido.codigo ?? pedido.id.slice(0, 8);
    const cliente = pedido.cliente_nome ?? "cliente não identificado";
    alertas.push({
      tipo: "sistema",
      severidade: severidadeDoPedido(horas),
      status: "ativo",
      titulo: `Pedido parado: ${codigo}`,
      mensagem: `Pedido ${codigo} de ${cliente} aguarda há ${horas}h (status ${pedido.status})`,
      tenant_id: pedido.tenant_id,
      dados_contexto: {
        fonte: FONTE_PEDIDO_PARADO,
        pedido_id: pedido.id,
        codigo: pedido.codigo,
        cliente_nome: pedido.cliente_nome,
        status_pedido: pedido.status,
        horas_parado: horas,
        data_prometida: pedido.data_prometida,
      },
    });
  }
  return { alertas, jaAlertados };
}
