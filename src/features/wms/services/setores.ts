/**
 * Ligacao entre o setor de `setores_tempos` (R160: recebimento, triagem, expedicao, parado) e a tela
 * do sistema onde o volume daquele setor e trabalhado. O nome da tela e o que o operador ve.
 */
export const SETOR_PARA_ROTA: Record<string, { rota: string; tela: string }> = {
  recebimento: { rota: "/recebimento", tela: "Recebimento e Conferência" },
  triagem: { rota: "/picking", tela: "Picking" },
  expedicao: { rota: "/romaneios", tela: "Romaneios de saída" },
  parado: { rota: "/tempos-setor", tela: "Tempos por setor" },
};

export function rotaDoSetor(setor: string): { rota: string; tela: string } {
  return SETOR_PARA_ROTA[setor] ?? { rota: "/tempos-setor", tela: setor };
}
