import { dataLocalISO } from "@/lib/dataLocal";
import type { RecebimentoItem } from "../types";

/** Colunas da 20270105200000 que o tipo gerado do banco ainda não conhece. */
export type LoteDeChegada = Pick<
  RecebimentoItem,
  | "id"
  | "numero_lote"
  | "status"
  | "nf_entrada"
  | "previsao_chegada"
  | "quantidade_pedida"
  | "quantidade_inicial"
> & { recebido_em?: string | null };

/** Material que ainda não chegou: só estes pedem registro de chegada. */
export const esperandoChegada = (lote: Pick<LoteDeChegada, "status">): boolean =>
  lote.status === "aguardando" || lote.status === "em_transito";

export const quantidadeEsperada = (lote: LoteDeChegada): number =>
  lote.quantidade_pedida || lote.quantidade_inicial || 0;

/** `previsao_chegada` é data pura: compara texto com o dia local, sem passar por fuso. */
export const chegadaAtrasada = (lote: LoteDeChegada): boolean =>
  esperandoChegada(lote) && !!lote.previsao_chegada && lote.previsao_chegada < dataLocalISO();

/** Só quem passou pelo registro de chegada: lote antigo sem nota não vira pendência. */
export const notaPendente = (lote: LoteDeChegada): boolean =>
  !!lote.recebido_em && !lote.nf_entrada && !esperandoChegada(lote);
