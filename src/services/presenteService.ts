import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";

/**
 * E665 — presente do comprador.
 *
 * O presente e escolhido pela faixa de valor do pedido, nunca se repete para o mesmo comprador e
 * o saldo so cai quando a saida e confirmada com foto. Toda a regra vive no banco
 * (`20270122000000_E665_presente_do_comprador.sql`); este servico so chama as funcoes, para que a
 * tela e qualquer outro consumidor obedeçam a mesma regra.
 */
export type StatusPresente = "reservado" | "separado" | "enviado" | "cancelado";

export interface PresenteDoPedido {
  id: string;
  order_id: string;
  cliente_id: string | null;
  presente_id: string;
  produto_id: string;
  valor_pedido_centavos: number;
  status: StatusPresente;
  posicao_id: string | null;
  lote_id: string | null;
  foto_saida_url: string | null;
  etiqueta_impressa_em: string | null;
  saida_confirmada_em: string | null;
  created_at: string;
  /** Nome do produto do presente, quando a tela pede o join. */
  presente_nome?: string;
}

export interface PresenteDoHistorico {
  pedido_presente_id: string;
  order_id: string;
  order_codigo: string | null;
  presente_nome: string;
  produto_id: string;
  status: StatusPresente;
  valor_pedido_centavos: number;
  foto_saida_url: string | null;
  saida_confirmada_em: string | null;
  created_at: string;
}

/** Preco unitario do produto, para somar o valor do pedido antes de escolher a faixa. */
const valorDoPedidoCentavos = (itens: { quantidade: number; preco?: number | null }[]) =>
  Math.round(itens.reduce((total, item) => total + (item.preco ?? 0) * item.quantidade, 0) * 100);

export const presenteService = {
  valorDoPedidoCentavos,

  /**
   * Presente vivo (nao cancelado) de um pedido, se houver. Le pela funcao do banco, nao pela
   * tabela: a tabela so passa a existir quando a migracao for aplicada.
   */
  async getDoPedido(orderId: string): Promise<PresenteDoPedido | null> {
    try {
      const { data, error } = await supabase.rpc(
        "presente_do_pedido" as never,
        {
          p_order_id: orderId,
        } as never
      );
      if (error) throw error;
      return (data as unknown as PresenteDoPedido) ?? null;
    } catch (erro) {
      logger.error("presenteService.getDoPedido", erro, { orderId });
      throw erro;
    }
  },

  /** Reserva o presente da faixa. Repetir a chamada devolve a mesma reserva. */
  async reservar(orderId: string, valorCentavos: number): Promise<PresenteDoPedido> {
    try {
      const { data, error } = await supabase.rpc(
        "reservar_presente_do_pedido" as never,
        {
          p_order_id: orderId,
          p_valor_centavos: Math.round(valorCentavos),
        } as never
      );
      if (error) throw error;
      return data as unknown as PresenteDoPedido;
    } catch (erro) {
      logger.error("presenteService.reservar", erro, { orderId, valorCentavos });
      throw erro;
    }
  },

  /** Marca o presente como separado no CD e registra a etiqueta impressa. */
  async separar(
    pedidoPresenteId: string,
    opcoes: { posicaoId?: string; loteId?: string; etiquetaImpressa?: boolean } = {}
  ): Promise<PresenteDoPedido> {
    try {
      const { data, error } = await supabase.rpc(
        "separar_presente" as never,
        {
          p_pedido_presente_id: pedidoPresenteId,
          p_posicao_id: opcoes.posicaoId ?? null,
          p_lote_id: opcoes.loteId ?? null,
          p_etiqueta_impressa: opcoes.etiquetaImpressa ?? true,
        } as never
      );
      if (error) throw error;
      return data as unknown as PresenteDoPedido;
    } catch (erro) {
      logger.error("presenteService.separar", erro, { pedidoPresenteId });
      throw erro;
    }
  },

  /** Confirma a saida com foto e baixa o saldo uma vez so. */
  async confirmarSaida(pedidoPresenteId: string, fotoUrl: string): Promise<PresenteDoPedido> {
    try {
      const { data, error } = await supabase.rpc(
        "confirmar_saida_presente" as never,
        {
          p_pedido_presente_id: pedidoPresenteId,
          p_foto_url: fotoUrl,
        } as never
      );
      if (error) throw error;
      return data as unknown as PresenteDoPedido;
    } catch (erro) {
      logger.error("presenteService.confirmarSaida", erro, { pedidoPresenteId });
      throw erro;
    }
  },

  async cancelar(pedidoPresenteId: string, motivo: string): Promise<PresenteDoPedido> {
    try {
      const { data, error } = await supabase.rpc(
        "cancelar_reserva_de_presente" as never,
        {
          p_pedido_presente_id: pedidoPresenteId,
          p_motivo: motivo,
        } as never
      );
      if (error) throw error;
      return data as unknown as PresenteDoPedido;
    } catch (erro) {
      logger.error("presenteService.cancelar", erro, { pedidoPresenteId });
      throw erro;
    }
  },

  /** Historico que acompanha o cliente. */
  async historicoDoCliente(clienteId: string): Promise<PresenteDoHistorico[]> {
    try {
      const { data, error } = await supabase.rpc(
        "historico_presentes_do_cliente" as never,
        {
          p_cliente_id: clienteId,
        } as never
      );
      if (error) throw error;
      return (data as unknown as PresenteDoHistorico[]) ?? [];
    } catch (erro) {
      logger.error("presenteService.historicoDoCliente", erro, { clienteId });
      throw erro;
    }
  },
};
