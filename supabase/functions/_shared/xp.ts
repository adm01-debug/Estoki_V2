/**
 * Bônus de XP por ação concluída no sistema.
 *
 * A quantidade é decidida aqui, no servidor: `adicionar_xp` é SECURITY DEFINER
 * e teve o EXECUTE revogado de `anon`/`authenticated` no hardening de segurança
 * (migrations 20260619145956, 20260712232041, 20261126170000). Por isso o único
 * caminho para creditar XP a partir da UI é uma edge function com service role,
 * e ela nunca aceita a quantidade vinda do cliente.
 */
export const BONUS_XP = {
  triagem_aprovada: { quantidade: 50, descricao: "Triagem aprovada" },
} as const;

export type TipoBonusXp = keyof typeof BONUS_XP;

export function bonusPorTipo(tipo: TipoBonusXp): { quantidade: number; descricao: string } {
  return BONUS_XP[tipo];
}