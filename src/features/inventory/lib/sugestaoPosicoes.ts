import type { PosicaoEstoque } from "@/types/inventory";

/**
 * Posições livres para receber, ordenadas por código (determinístico).
 *
 * A tela de mapa tinha um botão "Sugestão IA" que devolvia sempre a primeira rua da tela no
 * nível 1, sem olhar nenhuma posição — parecia inteligência mas era texto fixo. Aqui a sugestão
 * é o que o dado permite afirmar: quais posições do filtro atual estão de fato `livre`.
 */
export function selecionarPosicoesLivres(
  posicoes: readonly PosicaoEstoque[],
  limite = 3
): PosicaoEstoque[] {
  return posicoes
    .filter((p) => p.status === "livre")
    .slice()
    .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
    .slice(0, Math.max(0, limite));
}
