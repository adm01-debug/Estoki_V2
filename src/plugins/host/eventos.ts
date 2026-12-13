import { pluginRegistry } from "../registry";
import type { EstokiEvent } from "../sdk";

/**
 * Entrega um evento de dominio aos plugins ativos (`on.<tipo>`).
 *
 * Deliberadamente nao lanca: uma integracao de plugin quebrada nao pode
 * derrubar o fluxo de negocio que emitiu o evento. O registry ja isola cada
 * handler em try/catch e registra a falha via `ctx.log`.
 */
export function emitirEventoPlugin(evento: EstokiEvent): void {
  void pluginRegistry.dispatch(evento).catch((err: unknown) => {
    console.warn(`[plugin] dispatch ${evento.type} falhou`, err);
  });
}

/** Atalhos usados pelos fluxos de dominio. */
export const eventosPlugin = {
  loteRecebido: (loteId: string, produtoId: string) =>
    emitirEventoPlugin({ type: "lote.recebido", payload: { loteId, produtoId } }),
  pickingConfirmado: (pickingId: string, operadorId: string) =>
    emitirEventoPlugin({ type: "picking.confirmado", payload: { pickingId, operadorId } }),
  estoqueAjustado: (produtoId: string, delta: number) =>
    emitirEventoPlugin({ type: "estoque.ajustado", payload: { produtoId, delta } }),
  xpGanho: (userId: string, xp: number, tipo: string) =>
    emitirEventoPlugin({ type: "xp.ganho", payload: { userId, xp, tipo } }),
};
