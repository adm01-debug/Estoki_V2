/**
 * Regra da quantidade de uma ocorrencia de perda.
 *
 * Fica fora da tela porque e regra de negocio: o saldo do fornecedor espera enquanto ha ocorrencia aberta, e
 * quantidade errada aqui vira divergencia de estoque depois. Vazio nunca pode virar zero — zero e um numero
 * legitimo ("nenhuma peca") e esconderia "ninguem sabe ainda".
 */

/** Texto do campo, e nao numero: vazio nao pode virar zero. */
export interface QuantidadeInformada {
  quantidade: string;
  desconhecida: boolean;
  motivo: string;
}

export const QUANTIDADE_VAZIA: QuantidadeInformada = {
  quantidade: "",
  desconhecida: false,
  motivo: "",
};

/** Motivo em branco demais nao serve: quem le precisa saber por que o numero falta. */
const MOTIVO_MINIMO = 3;

/** O que vai para o banco, ou `null` quando ainda falta preencher. */
export function lerQuantidade(valor: QuantidadeInformada) {
  if (valor.desconhecida) {
    const motivo = valor.motivo.trim();
    return motivo.length >= MOTIVO_MINIMO
      ? { quantidade: null, quantidade_desconhecida_motivo: motivo }
      : null;
  }
  const quantidade = Number(valor.quantidade);
  return Number.isInteger(quantidade) && quantidade > 0
    ? { quantidade, quantidade_desconhecida_motivo: null }
    : null;
}

/**
 * Pecas devolvidas ao fornecedor: nao pode passar do que foi ocorrido.
 * `null` = campo vazio, que e diferente de zero devolvido.
 */
export function lerDevolvida(texto: string, quantidadeLida: number | null | undefined): number | null | undefined {
  const limpo = texto.trim();
  if (limpo === "") return null;
  const pecas = Number(limpo);
  const validas =
    Number.isInteger(pecas) &&
    pecas >= 0 &&
    pecas <= (quantidadeLida ?? pecas);
  return validas ? pecas : undefined;
}
