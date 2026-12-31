export interface PesoGuardado {
  quantidade: number | null;
  pesoUnitario?: number | null;
}

export interface OcupacaoEndereco {
  percentual: number;
  kg: number;
  /** Itens com peça e sem peso no cadastro: o percentual real é maior que o mostrado. */
  semPeso: number;
}

/** Peso guardado sobre a capacidade do endereço. `null` quando não há como calcular. */
export function ocupacaoPorPeso(
  itens: PesoGuardado[],
  capacidadeKg?: number | null
): OcupacaoEndereco | null {
  if (!capacidadeKg || capacidadeKg <= 0) return null;
  const comPeca = itens.filter((i) => (i.quantidade ?? 0) > 0);
  const comPeso = comPeca.filter((i) => (i.pesoUnitario ?? 0) > 0);
  if (comPeca.length > 0 && comPeso.length === 0) return null;
  const kg = comPeso.reduce((soma, i) => soma + (i.quantidade ?? 0) * (i.pesoUnitario ?? 0), 0);
  return {
    kg: Math.round(kg * 10) / 10,
    percentual: Math.round((kg / capacidadeKg) * 100),
    semPeso: comPeca.length - comPeso.length,
  };
}

export const corDaOcupacao = (percentual: number) =>
  percentual >= 90 ? "bg-destructive" : percentual >= 70 ? "bg-warning" : "bg-success";
