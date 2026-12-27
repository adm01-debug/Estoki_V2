import { dataLocalISO } from "@/lib/dataLocal";
import { esperandoChegada, quantidadeEsperada, type LoteDeChegada } from "./chegada";

export type LotePrevisto = LoteDeChegada & {
  pedido_compra?: string | null;
  supply_pedido_compra_id?: string | null;
  produto?: { nome: string; sku: string };
};

export const GRUPOS_PREVISTOS = [
  "atrasadas",
  "hoje",
  "estaSemana",
  "depois",
  "semPrevisao",
] as const;
export type GrupoPrevisto = (typeof GRUPOS_PREVISTOS)[number];

export interface ChegadasPrevistas {
  grupos: { grupo: GrupoPrevisto; lotes: LotePrevisto[]; pecas: number }[];
  /** Lotes que esperam sem ordem de compra: ficam à parte, sem cobrar atraso. */
  semCompra: LotePrevisto[];
  total: number;
}

const ligadoACompra = (lote: LotePrevisto): boolean =>
  !!lote.supply_pedido_compra_id || !!lote.pedido_compra?.trim();

/** A semana vai até sábado, como no calendário. Datas puras: compara texto com o dia local. */
export function grupoDaPrevisao(previsao: string | null | undefined, agora: Date): GrupoPrevisto {
  if (!previsao) return "semPrevisao";
  const hoje = dataLocalISO(agora);
  if (previsao < hoje) return "atrasadas";
  if (previsao === hoje) return "hoje";
  const sabado = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  sabado.setDate(sabado.getDate() + 6 - sabado.getDay());
  return previsao <= dataLocalISO(sabado) ? "estaSemana" : "depois";
}

export function chegadasPrevistas(
  lotes: LotePrevisto[],
  agora: Date = new Date()
): ChegadasPrevistas {
  const porGrupo = new Map<GrupoPrevisto, LotePrevisto[]>(GRUPOS_PREVISTOS.map((g) => [g, []]));
  const semCompra: LotePrevisto[] = [];
  for (const lote of lotes.filter(esperandoChegada)) {
    if (ligadoACompra(lote))
      porGrupo.get(grupoDaPrevisao(lote.previsao_chegada, agora))?.push(lote);
    else semCompra.push(lote);
  }
  const ordem = (a: LotePrevisto, b: LotePrevisto) =>
    (a.previsao_chegada ?? "").localeCompare(b.previsao_chegada ?? "") ||
    a.numero_lote.localeCompare(b.numero_lote, "pt-BR", { numeric: true });
  const grupos = GRUPOS_PREVISTOS.map((grupo) => {
    const doGrupo = (porGrupo.get(grupo) ?? []).sort(ordem);
    return {
      grupo,
      lotes: doGrupo,
      pecas: doGrupo.reduce((soma, lote) => soma + quantidadeEsperada(lote), 0),
    };
  }).filter((g) => g.lotes.length > 0);
  return {
    grupos,
    semCompra: semCompra.sort(ordem),
    total: grupos.reduce((soma, g) => soma + g.lotes.length, 0),
  };
}
