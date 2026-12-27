import { dataLocalISO } from "@/lib/dataLocal";
import type { RecebimentoItem } from "../types";

/** Colunas da 20270105100000 e da 20270105200000 que o tipo gerado do banco ainda não conhece. */
export type LoteDeChegada = Pick<
  RecebimentoItem,
  | "id"
  | "numero_lote"
  | "status"
  | "nf_entrada"
  | "previsao_chegada"
  | "quantidade_pedida"
  | "quantidade_inicial"
  | "fornecedor"
> & {
  recebido_em?: string | null;
  quantidade_conferida?: number | null;
  quantidade_lancada?: number | null;
  observacoes_conferencia?: string | null;
  /** Peças que saíram do lote importado porque chegaram pela compra. */
  nota_abatida?: number | null;
};

/** Material que ainda não chegou: só estes pedem registro de chegada. */
export const esperandoChegada = (lote: Pick<LoteDeChegada, "status">): boolean =>
  lote.status === "aguardando" || lote.status === "em_transito";

/** Declarado "não vem mais": se chegar depois, a chegada ainda pode ser registrada. */
export const dadoComoNaoEntregue = (lote: LoteDeChegada): boolean =>
  lote.status === "divergencia" && lote.quantidade_conferida === 0 && lote.recebido_em === null;

/** `recebido_em` só existe no banco que já tem a função da chegada: sem ela o botão daria erro. */
export const podeRegistrarChegada = (lote: LoteDeChegada): boolean =>
  lote.recebido_em !== undefined && (esperandoChegada(lote) || dadoComoNaoEntregue(lote));

export const quantidadeEsperada = (lote: LoteDeChegada): number =>
  lote.quantidade_pedida || lote.quantidade_inicial || 0;

/** `previsao_chegada` é data pura: compara texto com o dia local, sem passar por fuso. */
export const chegadaAtrasada = (lote: LoteDeChegada): boolean =>
  esperandoChegada(lote) && !!lote.previsao_chegada && lote.previsao_chegada < dataLocalISO();

/** Só quem passou pelo registro de chegada: lote antigo sem nota não vira pendência. */
export const notaPendente = (lote: LoteDeChegada): boolean =>
  !!lote.recebido_em && !lote.nf_entrada && !esperandoChegada(lote);

/**
 * A contagem foi salva e o estoque não recebeu: a conexão caiu entre os dois passos da conferência.
 * O lote já saiu da fila de conferência, então sem isto não havia como completar pela tela.
 */
export const contagemNaoLancada = (lote: LoteDeChegada): boolean =>
  (lote.status === "conferido" || lote.status === "divergencia") &&
  !!lote.quantidade_conferida &&
  lote.quantidade_lancada === null;

/** Lote importado que perdeu peças para a compra e ainda não foi conferido: dá para desfazer. */
export const podeReabrirNota = (lote: LoteDeChegada): boolean =>
  !!lote.nota_abatida &&
  (lote.quantidade_conferida ?? null) === null &&
  (lote.status === "recebido" || lote.status === "cancelado");

/** Posição que o conferente leu: a conferência a guarda na observação do lote. */
export const posicaoLida = (lote: LoteDeChegada): string =>
  /Scan posicao: ([^|]+)/.exec(lote.observacoes_conferencia ?? "")?.[1].trim() ?? "";
