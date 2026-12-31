export interface CompraRecebida {
  supplier_id: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface PrazoReal {
  /** Média de dias entre o pedido e o recebimento. */
  mediaDias: number;
  /** Desvio padrão, em dias: quanto a entrega costuma fugir da média. */
  variacaoDias: number;
  compras: number;
}

const MS_POR_DIA = 86_400_000;

/**
 * Prazo medido por fornecedor. `received` é o fim do fluxo da compra, então a última
 * atualização de uma compra recebida é a data em que ela chegou.
 */
export function prazoRealPorFornecedor(compras: CompraRecebida[]): Map<string, PrazoReal> {
  const diasPorFornecedor = new Map<string, number[]>();
  for (const { supplier_id, created_at, updated_at } of compras) {
    if (!supplier_id || !created_at || !updated_at) continue;
    const dias = (Date.parse(updated_at) - Date.parse(created_at)) / MS_POR_DIA;
    if (!Number.isFinite(dias) || dias < 0) continue;
    diasPorFornecedor.set(supplier_id, [...(diasPorFornecedor.get(supplier_id) ?? []), dias]);
  }

  return new Map(
    [...diasPorFornecedor].map(([fornecedor, dias]) => {
      const media = dias.reduce((soma, d) => soma + d, 0) / dias.length;
      const variancia = dias.reduce((soma, d) => soma + (d - media) ** 2, 0) / dias.length;
      return [
        fornecedor,
        {
          mediaDias: Math.round(media),
          variacaoDias: Math.round(Math.sqrt(variancia)),
          compras: dias.length,
        },
      ];
    })
  );
}
